// Instruments rendered sample by sample into buffers: plucked strings, felt piano, bells, wood, water, a small hall.
// Plain arithmetic and a seeded noise source, so the same note always sounds the same. Buffers are cached per context.
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function noise(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; };
}

const toBuffer = (ctx: BaseAudioContext, chans: Float32Array[]) => {
  const b = ctx.createBuffer(chans.length, chans[0].length, ctx.sampleRate);
  chans.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i)); return b;
};
const level = (x: Float32Array, peak: number) => {
  let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v));
  const k = peak / m; for (let i = 0; i < x.length; i++) x[i] *= k; return x;
};
const fadeEnd = (x: Float32Array, n: number) => { for (let i = 0; i < n && i < x.length; i++) x[x.length - 1 - i] *= i / n; return x; };

/** Karplus-Strong string with fractional tuning. bright 0..1 is how hard it is plucked, t60 the ring in seconds. */
export function pluckData(sr: number, f: number, o: { bright: number; t60: number; len: number; pos?: number; seed?: number; body?: number }) {
  const n = Math.floor(sr * o.len), out = new Float32Array(n), period = sr / f, rnd = noise(o.seed ?? Math.round(f * 10));
  const damp = 0.5 - 0.42 * o.bright;                 // loop low-pass mix: more is duller
  const delay = period - damp, N = Math.floor(delay - 0.3), frac = delay - N;
  const ap = (1 - frac) / (1 + frac), g = 10 ** (-3 * period / (sr * o.t60));
  const ex = new Float32Array(N); let lp = 0;
  const a = 0.25 + 0.7 * o.bright; for (let i = 0; i < N; i++) { lp += a * (rnd() - lp); ex[i] = lp; }
  const p = Math.max(1, Math.floor(N * (o.pos ?? 0.2))), line = new Float32Array(N);
  for (let i = 0; i < N; i++) line[i] = ex[i] - 0.9 * ex[(i + N - p) % N];  // comb from the plucking point
  let mean = 0; for (const v of line) mean += v; for (let i = 0; i < N; i++) line[i] -= mean / N;
  let k = 0, prev = 0, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    const v = line[k]; out[i] = v;
    const s = (1 - damp) * v + damp * prev; prev = v;
    const y = ap * s + x1 - ap * y1; x1 = s; y1 = y;
    line[k] = y * g; if (++k === N) k = 0;
  }
  if (o.body) { // two gentle wood resonances under the string
    for (const [bf, q, amt] of [[210, 5, o.body], [430, 7, o.body * 0.6]] as const) {
      const w = 2 * Math.PI * bf / sr, al = Math.sin(w) / (2 * q), c = Math.cos(w), A0 = 1 + al; let a1 = 0, a2 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < n; i++) { const x = out[i], y = (al * x - al * a2 + 2 * c * b1 - (1 - al) * b2) / A0; a2 = a1; a1 = x; b2 = b1; b1 = y; out[i] = x + amt * y * 2; }
    }
  }
  const at = Math.floor(sr * 0.0015); for (let i = 0; i < at; i++) out[i] *= i / at;
  return fadeEnd(out, Math.floor(sr * 0.06));
}

/** Sum of decaying partials: [ratio, level, seconds to fall 60 dB]. Bells, felt piano, chimes, wood bars. */
export function partialsData(sr: number, f: number, len: number, parts: readonly (readonly [number, number, number])[], attack = 0.002, thump = 0, seed = 7) {
  const n = Math.floor(sr * len), out = new Float32Array(n);
  for (const [r, l, t] of parts) {
    const w = 2 * Math.PI * f * r / sr; if (w > Math.PI * 0.9) continue;
    const c = 2 * Math.cos(w), d = 10 ** (-3 / (sr * t)); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), e = l;
    for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; out[i] += y * e; e *= d; if (e < 1e-6) break; }
  }
  if (thump) { const r = noise(seed); let lp = 0; for (let i = 0; i < sr * 0.05 && i < n; i++) { lp += 0.06 * (r() - lp); out[i] += lp * thump * 6 * Math.exp(-i / (sr * 0.008)); } }
  const a = Math.max(1, Math.floor(sr * attack)); for (let i = 0; i < a && i < n; i++) out[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
  return fadeEnd(out, Math.floor(sr * 0.04));
}

/** Filtered noise with a moving band: brushes, paper, breath, water. from and to are centre frequencies. */
export function breezeData(sr: number, len: number, from: number, to: number, q: number, attack: number, seed = 3, grain = 0) {
  const n = Math.floor(sr * len), out = new Float32Array(n), r = noise(seed); let lo = 0, bp = 0, gr = 1;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = from * (to / from) ** t, k = 2 * Math.sin(Math.PI * Math.min(f, sr / 7) / sr);
    lo += k * bp; const hi = r() - lo - bp / q; bp += k * hi;
    if (grain && i % 97 === 0) gr += 0.35 * ((1 - grain) + grain * Math.abs(r()) * 1.6 - gr);
    const env = Math.min(1, t / attack) * (1 - Math.max(0, (t - attack) / (1 - attack))) ** 1.8;
    out[i] = bp * env * gr;
  }
  return fadeEnd(out, Math.floor(sr * 0.01));
}

/** A droplet: a sine whose pitch springs upward, as air bubbles do. */
export function dropData(sr: number, f: number, len: number, bend = 1.6) {
  const n = Math.floor(sr * len), out = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * Math.PI * f * (1 + (bend - 1) * (1 - Math.exp(-t * 22))) / sr; out[i] = Math.sin(ph) * Math.exp(-t * 5.5 / len) * Math.min(1, t / 0.003); }
  return fadeEnd(out, Math.floor(sr * 0.01));
}

/** Mallet or felt hammer timbres used by both music and effects. */
export const PIANO = [[1, 1, 2.6], [2.001, 0.34, 1.7], [3.004, 0.13, 1.1], [4.01, 0.06, 0.7], [5.02, 0.025, 0.45]] as const;
export const BELL = [[1, 1, 2.4], [2, 0.42, 1.5], [2.99, 0.2, 1.1], [4.2, 0.12, 0.6], [5.43, 0.05, 0.35]] as const;
export const WOOD = [[1, 1, 0.34], [3.9, 0.26, 0.11], [9.2, 0.07, 0.04]] as const;
export const JADE = [[1, 1, 1.3], [2.76, 0.3, 0.6], [5.4, 0.1, 0.25]] as const;

const caches = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
function cached(ctx: BaseAudioContext, key: string, make: () => Float32Array[]) {
  let m = caches.get(ctx); if (!m) caches.set(ctx, (m = new Map()));
  let b = m.get(key); if (!b) m.set(key, (b = toBuffer(ctx, make()))); return b;
}

export type Inst = 'zheng' | 'pipa' | 'piano' | 'bell' | 'wood' | 'jade' | 'bass' | 'drum' | 'shaker';
const STEP = 3; // one rendered note serves its neighbours through a small change of speed
function render(sr: number, inst: Inst, midi: number): Float32Array {
  const f = hz(midi);
  switch (inst) {
    case 'zheng': return level(pluckData(sr, f, { bright: 0.62, t60: 3.2 * (220 / f) ** 0.35, len: 2.6, pos: 0.13, body: 0.35 }), 0.8);
    case 'pipa': return level(pluckData(sr, f, { bright: 0.78, t60: 1.1 * (300 / f) ** 0.3, len: 1.3, pos: 0.09, body: 0.25 }), 0.8);
    case 'bass': return level(pluckData(sr, f, { bright: 0.2, t60: 2.4, len: 2.2, pos: 0.3, body: 0.5 }), 0.85);
    case 'piano': return level(partialsData(sr, f, 2.4, PIANO.map(([r, l, t]) => [r, l, t * (260 / f) ** 0.4] as const), 0.006, 0.5), 0.8);
    case 'bell': return level(partialsData(sr, f, 2.2, BELL), 0.8);
    case 'wood': return level(partialsData(sr, f, 0.5, WOOD, 0.001, 0.4), 0.85);
    case 'jade': return level(partialsData(sr, f, 1.3, JADE, 0.001), 0.8);
    case 'drum': { // big skin drum: falling fundamental, upper skin modes so small phone speakers still tell it, and the stick
      const n = Math.floor(sr * 0.7), x = new Float32Array(n), r = noise(11); let ph = 0, lp = 0, slap = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * Math.PI * f * (1 + 0.5 * Math.exp(-t * 28)) / sr; lp += 0.05 * (r() - lp); slap += 0.16 * (r() - slap);
        x[i] = (Math.sin(ph) * Math.exp(-t * 7) + 0.5 * Math.sin(1.594 * ph) * Math.exp(-t * 13) + 0.42 * Math.sin(2.653 * ph) * Math.exp(-t * 18) + 0.3 * Math.sin(4.06 * ph) * Math.exp(-t * 26) + lp * 2 * Math.exp(-t * 60) + slap * 1.1 * Math.exp(-t * 75)) * Math.min(1, t / 0.0025);
      }
      return level(fadeEnd(x, 400), 0.85);
    }
    case 'shaker': return level(breezeData(sr, 0.09, 5200, 6400, 1.2, 0.3, 5), 0.5);
  }
}
export function note(ctx: BaseAudioContext, inst: Inst, midi: number): { buffer: AudioBuffer; rate: number } {
  const base = inst === 'shaker' ? 60 : Math.round(midi / STEP) * STEP;
  return { buffer: cached(ctx, `${inst}${base}`, () => [render(ctx.sampleRate, inst, base)]), rate: inst === 'shaker' ? 1 : 2 ** ((midi - base) / 12) };
}
export const custom = (ctx: BaseAudioContext, key: string, peak: number, make: (sr: number) => Float32Array) =>
  cached(ctx, key, () => [level(make(ctx.sampleRate), peak)]);

/** Warm, dark, short hall: decaying noise that loses its top as it fades, with a few early wooden reflections. */
export function impulse(ctx: BaseAudioContext, seconds: number) {
  return cached(ctx, `room${seconds}`, () => [1, 2].map((ch) => {
    const sr = ctx.sampleRate, n = Math.floor(sr * seconds), x = new Float32Array(n), r = noise(ch * 91); let lp = 0, e = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, a = 0.42 * (1 - t) ** 2 + 0.03; lp += a * (r() - lp);
      x[i] = i < sr * 0.012 ? 0 : lp * Math.exp(-5.2 * t) * (1 - t);
    }
    for (const [ms, g] of [[13, 0.5], [19, 0.35], [29, 0.3], [41, 0.2]]) { const i = Math.floor(sr * (ms + ch * 1.7) / 1000); x[i] += g * 0.5; }
    for (const v of x) e += v * v; const k = 0.5 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= k; return x;
  }));
}

/** Start a buffer at a time. Returns the source so callers can stop it. */
export function play(ctx: BaseAudioContext, buffer: AudioBuffer, to: AudioNode, when: number, gain: number, o: { rate?: number; pan?: number; room?: AudioNode; send?: number; lp?: number } = {}) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.playbackRate.value = o.rate ?? 1; g.gain.value = gain; s.connect(g);
  let end: AudioNode = g;
  if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; end.connect(f); end = f; }
  if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; end.connect(p); end = p; }
  end.connect(to);
  if (o.room && o.send) { const r = ctx.createGain(); r.gain.value = o.send; end.connect(r); r.connect(o.room); }
  s.start(when); return s;
}
