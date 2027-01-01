// The one AudioContext and its mixer. Everything here tolerates a browser with no audio at all.
import { effect, signal } from '@preact/signals';
import { impulse } from './synth';

export const audioSettings = signal({ sfx: 0.7, music: 0.35, voice: 1, muted: false });

export interface Mixer {
  ctx: BaseAudioContext;
  sfx: GainNode; music: GainNode; voice: GainNode; duck: GainNode; master: GainNode;
  /** Shared room. Anything connected here gets the same small wooden hall. */
  room: AudioNode;
}

/** Fixed trims, so that equal slider positions sit well together. Measured by tools/audio/mix-check.mjs. */
export const TRIM = { sfx: 0.9, music: 1.15, voice: 1 };
const DUCK = 0.32;

/** Builds the mixer on any context, so the same graph can be rendered offline and measured. */
export function buildMixer(ctx: BaseAudioContext): Mixer {
  const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const master = g(), sfx = g(), music = g(), voice = g(), duck = g();
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -6; limit.knee.value = 4; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.12;
  // The compressor adds make-up gain by specification; this brings a loud peak back under full scale.
  const out = g(0.7);
  const roomIn = g(0.9), conv = ctx.createConvolver();
  conv.normalize = false; conv.buffer = impulse(ctx, 1.5);
  const roomOut = g(1);
  roomIn.connect(conv); conv.connect(roomOut); roomOut.connect(duck);
  sfx.connect(master); music.connect(duck); duck.connect(master); voice.connect(master);
  master.connect(limit); limit.connect(out); out.connect(ctx.destination);
  return { ctx, sfx, music, voice, duck, master, room: roomIn };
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
    effect(() => {
      const s = audioSettings.value; if (!live) return;
      const set = (n: GainNode, v: number) => { try { n.gain.setTargetAtTime(v, live!.ctx.currentTime, 0.03); } catch { n.gain.value = v; } };
      const k = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
      set(live.master, s.muted ? 0 : 1); set(live.sfx, k(s.sfx) * TRIM.sfx); set(live.music, k(s.music) * TRIM.music); set(live.voice, k(s.voice) * TRIM.voice);
    });
  } catch { failed = true; live = null; }
  return live;
}
/** The mixer only if it already exists. Used by paths that must not create a context before a gesture. */
export const liveMixer = () => live;

export function duckMusic(on: boolean) {
  try { live?.duck.gain.setTargetAtTime(on ? DUCK : 1, live.ctx.currentTime, on ? 0.06 : 0.35); } catch { /* no audio */ }
}

let bound = false, blessed = false;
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
