// Synthetic handwriting for tests and for the browser harness. Seeded, so every run draws the same strokes.
import { hookStart, pathLength, resample, turnsOf, type Frame, type Pt } from '../strokes/grader';

export type Rng = () => number;
export const rng = (seed: number): Rng => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

export interface Hand { offset: number; scale: number; turn: number; wobble: number; tremor: number; pointsMin: number; pointsMax: number; ends: number }
/** An adult writing on a phone with a finger. Units are 1/1024 of the writing square. */
export const FINGER: Hand = { offset: 28, scale: 0.09, turn: 0.07, wobble: 12, tremor: 4, pointsMin: 8, pointsMax: 60, ends: 0.06 };
/** A child, or someone on a bus. */
export const WOBBLY: Hand = { offset: 42, scale: 0.13, turn: 0.1, wobble: 22, tremor: 7, pointsMin: 6, pointsMax: 80, ends: 0.1 };

/** Draws a median the way a hand would: drift, size, slant, slow wobble, tremor, uneven speed, ends over- or undershot. */
export function draw(median: readonly Pt[], h: Hand, r: Rng): Pt[] {
  const len = pathLength(median), n = Math.round(h.pointsMin + r() * (h.pointsMax - h.pointsMin));
  const base = resample(median, 80);
  const a = Math.round(Math.abs(clamp(gauss(r) * h.ends, h.ends * 2)) * 79), b = 79 - Math.round(Math.abs(clamp(gauss(r) * h.ends, h.ends * 2)) * 79);
  const cx = base.reduce((s, p) => s + p[0], 0) / 80, cy = base.reduce((s, p) => s + p[1], 0) / 80;
  const sx = 1 + clamp(gauss(r) * h.scale, h.scale * 2.2), sy = 1 + clamp(gauss(r) * h.scale, h.scale * 2.2), t = clamp(gauss(r) * h.turn, h.turn * 2.2);
  const ox = clamp(gauss(r) * h.offset, h.offset * 2.2), oy = clamp(gauss(r) * h.offset, h.offset * 2.2);
  const w = h.wobble * Math.min(1, len / 400), f1 = 1 + r() * 1.5, f2 = 1 + r() * 1.5, p1 = r() * 6.28, p2 = r() * 6.28, pow = 0.75 + r() * 0.6;
  return Array.from({ length: n }, (_, i) => {
    const u = (i / (n - 1)) ** pow, pos = a + u * (b - a), k = Math.min(78, Math.floor(pos)), q = pos - k;
    const x = base[k][0] + (base[k + 1][0] - base[k][0]) * q - cx, y = base[k][1] + (base[k + 1][1] - base[k][1]) * q - cy;
    const X = x * sx, Y = y * sy;
    return [cx + X * Math.cos(t) - Y * Math.sin(t) + ox + w * Math.sin(f1 * 6.28 * u + p1) + gauss(r) * h.tremor,
      cy + X * Math.sin(t) + Y * Math.cos(t) + oy + w * Math.sin(f2 * 6.28 * u + p2) + gauss(r) * h.tremor] as const;
  });
}

export const withoutHook = (m: readonly Pt[]): readonly Pt[] | undefined => { const h = hookStart(m); return h > 0 ? m.slice(0, h + 1) : undefined; };
export const reversed = (m: readonly Pt[]): Pt[] => [...m].reverse();

/** An inner horizontal of a box, written from side to side. `over` is how far it runs past the far side, `from` where it starts: 0 at the near side, 1 where the model does. */
export const sideToSide = (m: readonly Pt[], f: Frame, over = 0, from = 0): Pt[] => {
  const a = m[0][0], b = m[m.length - 1][0], s = f.left + (a - f.left) * from, e = f.right + over;
  return m.map((p) => [s + ((p[0] - a) * (e - s)) / (b - a), p[1]] as const);
};

/** The stroke with its corners cut: 1 is a straight slash from end to end of each pair of legs, 0 the stroke itself. */
export const shortCut = (m: readonly Pt[], by = 1): Pt[] => {
  const n = 96, p = resample(m, n), out = [...p];
  for (const t of turnsOf(m)) { const a = Math.round(t.from * (n - 1)), b = Math.round(t.to * (n - 1)); for (let i = a; i <= b; i++) { const k = (i - a) / (b - a || 1); out[i] = [p[i][0] * (1 - by) + (p[a][0] + (p[b][0] - p[a][0]) * k) * by, p[i][1] * (1 - by) + (p[a][1] + (p[b][1] - p[a][1]) * k) * by]; } }
  return out;
};
/** One straight line from where the stroke starts to where it ends. `hookless` ends where the hook would begin. */
export const slash = (m: readonly Pt[], hookless = false): Pt[] => { const h = hookless ? hookStart(m) : -1; return [m[0], h > 0 ? m[h] : m[m.length - 1]]; };
/** The corners rounded off, the way a quick hand does. */
export const rounded = (m: readonly Pt[]): Pt[] => {
  let p = resample(m, 60); const r = 9;
  p = p.map((_, i) => { const k = Math.min(r, i, 59 - i); let x = 0, y = 0; for (let j = i - k; j <= i + k; j++) { x += p[j][0]; y += p[j][1]; } return [x / (2 * k + 1), y / (2 * k + 1)] as const; });
  return p;
};

/** Things that must never pass. */
export const junk: Record<string, (m: readonly Pt[], r: Rng) => Pt[]> = {
  tap: (m, r) => Array.from({ length: 4 }, () => [m[0][0] + gauss(r) * 5, m[0][1] + gauss(r) * 5] as const),
  walk: (_m, r) => { let x = 200 + r() * 600, y = 200 + r() * 600; return Array.from({ length: 50 }, () => { x = Math.min(980, Math.max(40, x + gauss(r) * 90)); y = Math.min(980, Math.max(40, y + gauss(r) * 90)); return [x, y] as const; }); },
  // A scrub back and forth right on top of the stroke.
  zigzag: (m, r) => { const p = resample(m, 40); return p.map((q, i) => [q[0] + (i % 2 ? 1 : -1) * (60 + r() * 50), q[1] + (i % 2 ? -1 : 1) * (60 + r() * 50)] as const); },
  circle: (m, r) => { const p = resample(m, 3)[1], R = Math.max(70, pathLength(m) * (0.25 + r() * 0.3)), s = r() * 6.28; return Array.from({ length: 40 }, (_, i) => [p[0] + R * Math.cos(s + i / 6.2), p[1] + R * Math.sin(s + i / 6.2)] as const); },
  // The stroke turned by a quarter.
  across: (m, r) => { const p = resample(m, 3)[1]; const d = r() < 0.5 ? 1 : -1; return m.map((q) => [p[0] - d * (q[1] - p[1]), p[1] + d * (q[0] - p[0])] as const); },
  half: (m) => resample(m, 20).slice(0, 7),
  backAndForth: (m) => [...resample(m, 20), ...resample(m, 20).reverse()],
};
