// The one AudioContext and its mixer. Everything here tolerates a browser with no audio at all.
import { effect, signal } from '@preact/signals';
import { impulse } from './synth';

export const audioSettings = signal({ sfx: 0.7, music: 0.35, voice: 1, muted: false });

export interface Mixer {
  ctx: BaseAudioContext;
  sfx: GainNode; music: GainNode; voice: GainNode; master: GainNode;
  /** Sends into one shared hall. They follow the same sliders as their dry sound. */
  sfxRoom: GainNode; musicRoom: GainNode;
  /** Gains that dip while the voice speaks. */
  ducks: GainNode[];
}

/** Fixed trims, so that equal slider positions sit well together. Measured by tools/audio/mix-check.mjs. */
export const TRIM = { sfx: 0.9, music: 0.9, voice: 1 };
const DUCK = 0.32;

/** Builds the mixer on any context, so the same graph can be rendered offline and measured. */
export function buildMixer(ctx: BaseAudioContext): Mixer {
  const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const master = g(), sfx = g(), music = g(), voice = g(), sfxRoom = g(), musicRoom = g(), ducks = [g(), g()];
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -6; limit.knee.value = 4; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.12;
  // The compressor adds make-up gain by specification; this brings a loud peak back under full scale.
  const out = g(0.7), conv = ctx.createConvolver();
  conv.normalize = false; conv.buffer = impulse(ctx, 1.5);
  sfxRoom.connect(conv); musicRoom.connect(ducks[1]); ducks[1].connect(conv); conv.connect(master);
  sfx.connect(master); music.connect(ducks[0]); ducks[0].connect(master); voice.connect(master);
  master.connect(limit); limit.connect(out); out.connect(ctx.destination);
  return { ctx, sfx, music, voice, master, sfxRoom, musicRoom, ducks };
}

export function applyLevels(m: Mixer, s: typeof audioSettings.value) {
  const k = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
  const set = (n: GainNode, v: number) => { try { n.gain.setTargetAtTime(v, m.ctx.currentTime, 0.03); } catch { n.gain.value = v; } };
  set(m.master, s.muted ? 0 : 1); set(m.voice, k(s.voice) * TRIM.voice);
  for (const n of [m.sfx, m.sfxRoom]) set(n, k(s.sfx) * TRIM.sfx);
  for (const n of [m.music, m.musicRoom]) set(n, k(s.music) * TRIM.music);
}

let live: (Mixer & { ctx: AudioContext }) | null = null;
let failed = false;

type Ctor = typeof AudioContext;
/** The live mixer, made on first use. Null when the browser cannot play audio. */
export function mixer(): (Mixer & { ctx: AudioContext }) | null {
  if (live || failed) return live;
  try {
    const C: Ctor | undefined = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
    if (!C) { failed = true; return null; }
    const ctx = new C({ latencyHint: 'interactive' });
    live = buildMixer(ctx) as Mixer & { ctx: AudioContext };
    effect(() => { const s = audioSettings.value; if (live) applyLevels(live, s); });
  } catch { failed = true; live = null; }
  return live;
}
/** The mixer only if it already exists. Used by paths that must not create a context before a gesture. */
export const liveMixer = () => live;

export function duckMusic(on: boolean) {
  try { if (live) for (const d of live.ducks) d.gain.setTargetAtTime(on ? DUCK : 1, live.ctx.currentTime, on ? 0.06 : 0.35); } catch { /* no audio */ }
}

let bound = false, blessed = false, tapped = 0;
/** True just after a gesture, while the system is still opening the output. A sound asked for now plays a moment later. */
export const waking = () => Date.now() - tapped < 600;
const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';

/** Resume whenever the system has stopped us: first gesture, phone call, Siri, other app, tab return. */
export async function resume(): Promise<boolean> {
  const m = mixer(); if (!m) return false;
  // Safari uses a non-standard "interrupted" state, so test for "not running" rather than "suspended".
  if (m.ctx.state !== 'running' && !hidden()) {
    try { await Promise.race([m.ctx.resume(), new Promise((r) => setTimeout(r, 400))]); } catch { /* needs a gesture */ }
  }
  return (m.ctx.state as string) === 'running';
}

const hooks: ((visible: boolean) => void)[] = [];
export const onVisibility = (f: (visible: boolean) => void) => { hooks.push(f); };

export function unlock() {
  try {
    const m = mixer(); if (!m) return;
    // Speech should be heard with the ringer switch off, as in other listening apps (Safari 16.4 and later).
    try { const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (s && s.type !== 'playback') s.type = 'playback'; } catch { /* not supported */ }
    if (!blessed) { // older iOS opens the output only when a buffer starts inside the gesture
      const b = m.ctx.createBufferSource(); b.buffer = m.ctx.createBuffer(1, 1, 22050); b.connect(m.ctx.destination); b.start(0); blessed = true;
    }
    if (m.ctx.state !== 'running') tapped = Date.now();
    void resume();
    if (bound) return; bound = true;
    const again = () => { if (m.ctx.state !== 'running') void resume(); };
    for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, again, { passive: true, capture: true });
    m.ctx.addEventListener('statechange', () => { if ((m.ctx.state as string) === 'interrupted') setTimeout(again, 300); });
    document.addEventListener('visibilitychange', () => {
      const v = !hidden(); for (const h of hooks) { try { h(v); } catch { /* keep going */ } }
      if (v) void resume(); else m.ctx.suspend().catch(() => {});
    });
  } catch { /* the game plays on in silence */ }
}
