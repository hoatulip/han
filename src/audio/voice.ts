// Spoken Mandarin. Plays measured clips from the manifest; falls back to the device voice; always resolves.
import { sentences } from '@/content';
import { audioSettings, duckMusic, mixer, onVisibility, resume } from './context';
import { stretchData } from './stretch';
import manifest from './voice/manifest.json';

/** f: higher voice, m: lower voice. Each is a file name in src/audio/voice without the ending. */
interface Entry { f?: string; m?: string }
/** How much longer a slow reading lasts. */
const SLOW = 1.35;
const entries = manifest.clips as Record<string, Entry>;

// Separate files in the normal build, so a page loads only what it says; data URIs in the one-file build.
declare const __SINGLE__: boolean;
const urls: Promise<Record<string, string>> = (__SINGLE__ ? import('./clips-inline') : import('./clips-url')).then((m) => m.default, () => ({}));

const buffers = new Map<string, Promise<AudioBuffer | null>>();

async function bytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) { // no fetch: the one-file build may run where requests are blocked
    const bin = atob(url.slice(url.indexOf(',') + 1)), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out.buffer;
  }
  const r = await fetch(url); if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer();
}
function load(name: string): Promise<AudioBuffer | null> {
  let p = buffers.get(name);
  if (!p) {
    const m = mixer(); if (!m) return Promise.resolve(null);
    p = urls.then((u) => bytes(u[`./voice/${name}.mp3`]!)).then((b) => m.ctx.decodeAudioData(b)).catch(() => { buffers.delete(name); return null; });
    buffers.set(name, p);
    if (buffers.size > 220) buffers.delete(buffers.keys().next().value!); // keep memory flat in long sessions
  }
  return p;
}

const turn = new Map<string, number>();
/** Higher voice first, then the two take turns, so learners hear the tone and not one person's voice. */
function pick(id: string, slow: boolean): { name: string; stretch: number } | null {
  const e = Object.hasOwn(entries, id) ? entries[id] : undefined; if (!e) return null;
  const both = [e.f, e.m].filter((x): x is string => !!x); if (!both.length) return null;
  const n = turn.get(id) ?? 0; if (!slow) turn.set(id, n + 1);
  return { name: both[(slow ? Math.max(0, n - 1) : n) % both.length], stretch: slow ? SLOW : 1 };
}
export const hasClip = (id: string) => Object.hasOwn(entries, id);

/** Fetch and decode ahead of time, so the first listen has no delay. Safe to call with any ids. */
export function preload(ids: string[]) {
  for (const id of ids) { const e = Object.hasOwn(entries, id) ? entries[id] : undefined; for (const n of [e?.f, e?.m]) if (n) void load(n); }
}

let stopCurrent: (() => void) | null = null, token = 0;
export function stopVoice() { token++; const f = stopCurrent; stopCurrent = null; try { f?.(); } catch { /* already over */ } duckMusic(false); }
onVisibility((visible) => { if (!visible) stopVoice(); });

const textOf = (id: string) => { const s = sentences.find((x) => x.id === id); return s ? s.tokens.join('') + s.end : id; };

export async function speak(id: string, slow: boolean): Promise<void> {
  stopVoice(); const me = token, s = audioSettings.value;
  if (s.muted || !(s.voice > 0) || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return;
  duckMusic(true);
  try {
    const p = pick(id, slow);
    if (p) {
      if (!(await resume()) || me !== token) return; // before the first tap nothing may sound, and the learner can press again
      const buf = await Promise.race([load(p.name), new Promise<null>((r) => setTimeout(() => r(null), 4000))]);
      if (me !== token) return;
      if (buf) return await playClip(buf, p.stretch);
    }
    if (me === token) await device(textOf(id), slow);
  } catch { /* silence is acceptable, a broken lesson is not */ } finally { if (me === token) { duckMusic(false); stopCurrent = null; } }
}

function playClip(buf: AudioBuffer, by: number): Promise<void> {
  const m = mixer()!, { ctx } = m; let b = buf;
  if (by !== 1) { const d = stretchData(buf.getChannelData(0), buf.sampleRate, by); b = ctx.createBuffer(1, d.length, buf.sampleRate); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); }
  return new Promise((done) => {
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.connect(g); g.connect(m.voice);
    let over = false; const end = () => { if (over) return; over = true; clearTimeout(guard); done(); };
    const guard = setTimeout(end, b.duration * 1000 + 700); // if the system stops the clock, the lesson still goes on
    src.onended = end;
    stopCurrent = () => { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.012); src.stop(ctx.currentTime + 0.06); } catch { /* not started */ } end(); };
    src.start();
  });
}

/** Last resort: the device's own Mandarin voice, if it has one. */
function device(text: string, slow: boolean): Promise<void> {
  const synth = globalThis.speechSynthesis; if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return Promise.resolve();
  const voices = synth.getVoices(), zh = voices.find((v) => /^(zh|cmn)[-_]?(CN|Hans)/i.test(v.lang));
  if (voices.length && !zh) return Promise.resolve(); // another language's voice would teach the wrong sound
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; if (zh) u.voice = zh; u.rate = slow ? 0.6 : 0.9; u.volume = Math.min(1, audioSettings.value.voice);
    const guard = setTimeout(() => end(), 2500 + text.length * 500); const end = () => { clearTimeout(guard); done(); };
    u.onend = end; u.onerror = end; stopCurrent = () => { synth.cancel(); end(); };
    synth.cancel(); synth.speak(u);
  });
}
