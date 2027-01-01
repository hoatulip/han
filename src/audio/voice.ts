// Spoken Mandarin. Plays measured clips from the manifest; falls back to the device voice; always resolves.
import { sentences } from '@/content';
import { audioSettings, duckMusic, mixer, onVisibility, resume } from './context';
import manifest from './voice/manifest.json';

/** f: higher voice, m: lower voice, s: slow reading. Each is a file name in src/audio/voice without the ending. */
interface Entry { f?: string; m?: string; s?: string }
const entries = manifest.clips as Record<string, Entry>;

// Separate files in the normal build, so a page loads only what it says; data URIs in the one-file build.
declare const __SINGLE__: boolean;
const urls: Record<string, string> = typeof __SINGLE__ !== 'undefined' && __SINGLE__
  ? import.meta.glob<string>('./voice/*.mp3', { eager: true, query: '?inline', import: 'default' })
  : import.meta.glob<string>('./voice/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' });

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
    const m = mixer(), url = urls[`./voice/${name}.mp3`];
    p = !m || !url ? Promise.resolve(null) : bytes(url).then((b) => m.ctx.decodeAudioData(b)).catch(() => { buffers.delete(name); return null; });
    buffers.set(name, p);
    if (buffers.size > 220) buffers.delete(buffers.keys().next().value!); // keep memory flat in long sessions
  }
  return p;
}

const turn = new Map<string, number>();
/** Higher voice first, then the two take turns, so learners hear the tone and not one person's voice. */
function pick(id: string, slow: boolean): { name: string; stretch: number } | null {
  const e = Object.hasOwn(entries, id) ? entries[id] : undefined; if (!e) return null;
  if (slow && e.s) return { name: e.s, stretch: 1 };
  const both = [e.f, e.m].filter((x): x is string => !!x); if (!both.length) return null;
  const n = turn.get(id) ?? 0; if (!slow) turn.set(id, n + 1);
  return { name: both[(slow ? Math.max(0, n - 1) : n) % both.length], stretch: slow ? 1.5 : 1 };
}
export const hasClip = (id: string) => Object.hasOwn(entries, id);

/** Fetch and decode ahead of time, so the first listen has no delay. Safe to call with any ids. */
export function preload(ids: string[]) {
  for (const id of ids) { const e = Object.hasOwn(entries, id) ? entries[id] : undefined; for (const n of [e?.f, e?.m]) if (n) void load(n); }
}

/** Slower without lowering the pitch: overlapping windows, each moved to where it best matches the last (WSOLA). */
export function stretchData(x: Float32Array, sr: number, by: number): Float32Array {
  const W = Math.round(sr * 0.03) & ~1, H = W / 2, S = Math.round(sr * 0.008), n = Math.round(x.length * by), out = new Float32Array(n + W);
  const win = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W)); let prev = 0;
  for (let o = 0; o < n; o += H) {
    const want = Math.round(o / by); let best = want, score = -Infinity;
    if (o > 0) for (let d = -S; d <= S; d += 2) {
      const a = want + d, b = prev + H; if (a < 0 || a + W > x.length || b + H > x.length) continue;
      let c = 0, e = 1e-9; for (let i = 0; i < H; i += 3) { c += x[a + i] * x[b + i]; e += x[a + i] * x[a + i]; }
      c /= Math.sqrt(e); if (c > score) { score = c; best = a; }
    }
    for (let i = 0; i < W; i++) out[o + i] += (x[best + i] ?? 0) * (o === 0 && i < H ? 1 : win[i]);
    prev = best;
  }
  return out.subarray(0, n);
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
    if (p && (await resume()) && me === token) {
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
