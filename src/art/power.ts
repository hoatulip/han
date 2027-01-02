// What a cast looks like: the character the player has just written stands over the board, and its own strokes become the thing it names.
// The long stroke of 水 runs down the column and its side strokes roll out as waves; the legs of 火 catch fire; the uprights of 山 heave up.
// Pure drawing: paintPower(context, blast, t) paints the moment t (0 to 1) in units of one cell. No state, so any frame can be drawn alone.
import { castStrokes } from './generated/casts';
import { rng } from './kit';

export interface Blast { id: string; big?: boolean; cells: [x: number, y: number][] }
type P2 = [number, number];
/** One brush stroke: where its middle runs and half its width at every point. All strokes have N points, so that one can turn into another. */
type Way = { p: P2[]; w: number[] };
/** Four matte paints, dark to light. */
type Ink = readonly [string, string, string, string];
type G = CanvasRenderingContext2D;
/** How far paint may spill past the cells: left, top, right, bottom. */
export const REACH = [1.1, 1.9, 1.1, .7] as const;
const N = 9;
const INK = {
  water: ['#1b4a68', '#2c7391', '#5fa9b8', '#e6f2ea'], deep: ['#173c5c', '#1f5b7c', '#3f8ba3', '#b9dcd8'], foam: ['#a9d3d3', '#cfe6df', '#eef6ec', '#fbfcf3'],
  fire: ['#8f2f22', '#d2502b', '#f0933a', '#ffdf8c'], blaze: ['#c9482a', '#ee8636', '#ffc65e', '#fff3c4'],
  peak: ['#22414a', '#3f6a68', '#7d9f88', '#e4dfb4'], far: ['#55798a', '#7b9da6', '#a6bfbd', '#e9e6cb'], earth: ['#3a3a3c', '#6a6252', '#9a8d6c', '#dccfa0'],
  cloud: ['#37406a', '#56618c', '#8690b0', '#cfd3dc'], drop: ['#2b4f7c', '#3f7397', '#84b4c4', '#e2eeea'], snow: ['#9fb4cf', '#cddbe8', '#eef3f5', '#ffffff'],
  moon: ['#8a86ae', '#bdb7cc', '#e6dcd0', '#fffaf0'], shaft: ['#eeb450', '#fbd070', '#ffe9a4', '#fffbe6'], broth: ['#b8542c', '#dd8a3c', '#f4bd66', '#ffe9b4'], clay: ['#7c2f2c', '#b3422f', '#d4694a', '#f0c8a0'], wind: ['#6f8fa0', '#a3bdbf', '#d3e0d6', '#f6f7ec'],
  light: ['#c9822a', '#edb04a', '#ffdc86', '#fffae0'],
} satisfies Record<string, Ink>;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progress of one part of the movement that runs from a to b. */
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (t: number) => 1 - (1 - t) ** 3, soft = (t: number) => t * t * (3 - 2 * t), into = (t: number) => t * t, back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const mixP = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const atW = (w: number[], t: number) => { const u = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(u)), v = u - i, z = v * v * (3 - 2 * v); return w[i]! * (1 - z) + w[i + 1]! * z; };

function sample(p: P2[], n: number): P2[] {
  const at = (i: number) => p[clamp(i, 0, p.length - 1)]!;
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1) * (p.length - 1), a = Math.min(p.length - 2, Math.floor(t)), u = t - a, [A, B, C, D] = [at(a - 1), at(a), at(a + 1), at(a + 2)];
    const f = (k: 0 | 1) => .5 * (2 * B[k] + (C[k] - A[k]) * u + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * u * u + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * u ** 3);
    return [f(0), f(1)];
  });
}
/** A stroke from a few points and a few half widths. */
const way = (p: P2[], w: number[]): Way => ({ p: sample(p, N), w: Array.from({ length: N }, (_, i) => atW(w, i / (N - 1))) });
/** The strokes of a character, s cells high, around a middle. */
const glyph = (id: string, [cx, cy]: P2, s: number): Way[] => (castStrokes[id] ?? []).map((q) => ({ p: q.map(([x, y]): P2 => [cx + (x - .5) * s, cy + (y - .5) * s]), w: q.map((v) => v[2] * s * 1.15 + .02) }));
/** One stroke on its way to being another. The far end goes first and pulls the rest along. lag < 0: the near end goes first. */
const turn = (a: Way, b: Way, k: number, lag = .5): Way => {
  const f = (i: number) => { const d = i / (N - 1); return soft(clamp(k * (1 + Math.abs(lag)) - (lag < 0 ? d : 1 - d) * Math.abs(lag))); };
  return { p: a.p.map((v, i) => mixP(v, b.p[i]!, f(i))), w: a.w.map((v, i) => v + (b.w[i]! - v) * f(i)) };
};

interface Lay { head?: number; tail?: number; seed?: number; /** how much of the stroke is full of paint, the rest is dry hairs */ wet?: number; hairs?: number; /** the side the light falls on: -1 left of the way, 1 right of it */ side?: number; /** share of light hairs */ pale?: number; /** how raggedly it starts */ rag?: number; /** 0: a steady hand */ calm?: number }
/** The brush: a ragged wet body, then hair by hair in broken tones, each hair running dry in its own place. */
function brush(g: G, s: Way, c: Ink, o: Lay = {}): void {
  const { head = 1, tail = 0, seed = 1, wet = .6, side = -1, pale = .2 } = o, n = 40, wide = Math.max(...s.w);
  if (head <= .02 || tail >= head - .02 || wide <= 0) return;
  const mid = sample(s.p, n), r = rng(seed), hairs = o.hairs ?? Math.round(clamp(12 + wide * 16, 12, 34));
  const nor = mid.map((_, i): P2 => { const a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const strand = (u: number, t0: number, t1: number, fat: number, col: string) => {
    const a = Math.max(t0, tail > 0 ? tail + .24 * r() * (1 - tail) : 0, o.rag ? o.rag * r() : 0), b = Math.min(t1, head < 1 ? head - .1 * u * u - .08 * r() : 1), i0 = Math.round(Math.max(0, a) * (n - 1)), i1 = Math.round(b * (n - 1)), ph = r() * 9, wob = .03 + .04 * r();
    if (i1 - i0 < 2) return;
    const L: P2[] = [], R: P2[] = [];
    for (let i = i0; i <= i1; i++) {
      const t = i / (n - 1), q = (i - i0) / (i1 - i0), h = atW(s.w, t), body = Math.min(1, q * 5 + (a > 0 ? .05 : .55)) * Math.min(1, (1 - q) * 4 + .04) ** .75;
      const half = h * fat * body * (1 + .3 * (o.calm ?? 1) * Math.sin(t * 23 + ph)), m = u * h * (1 + (o.calm ?? 1) * wob * Math.sin(t * 19 + ph)), [x, y] = mid[i]!, [nx, ny] = nor[i]!;
      L.push([x + nx * (m + half), y + ny * (m + half)]); R.push([x + nx * (m - half), y + ny * (m - half)]);
    }
    g.fillStyle = col; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]!); g.closePath(); g.fill();
  };
  // The wet body is three laps, none as wide as the stroke, so that the edge is made of hairs and not of a cut line.
  strand(-side * .24, 0, wet + .12, .7, c[0]); strand(0, 0, wet + .04, .74, c[1]); strand(side * .3, .03, wet * .95, .46, c[2]);
  for (let i = 0; i < hairs; i++) {
    const u = (-1 + 2 * (i + r()) / hairs) * 1.02, v = u * side, e = 1 - .42 * r() * (1.1 - wet) - .16 * Math.abs(u) * r(), q = r(), a = r() < .5 && q > pale ? 0 : .8 * r();
    const col = q < pale * (v > 0 ? 1.5 : .5) ? c[3] : v + (r() - .5) * .9 > .32 ? c[2] : v + (r() - .5) * .9 < -.34 ? c[0] : c[1];
    strand(u, a, a > 0 ? Math.min(e, a + .14 + .34 * r()) : e, (.6 + r() * r() * 1.9) / hairs, col);
  }
}
/** Drops flicked off the brush: they fly, slow down and thin out. aim: direction; spread: width of the fan. */
function flick(g: G, from: P2, aim: number, spread: number, n: number, far: number, c: Ink, k: number, seed: number, fall = .5): void {
  if (k <= 0 || k >= 1) return;
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = aim + (r() - .5) * spread, d = far * (.35 + .65 * r()) * out(k), z = (.04 + .1 * r() * r()) * (1 - k ** 3), tilt = Math.atan2(Math.sin(a) * (1 - k) + fall * k, Math.cos(a) * (1 - k) + .01), q = r();
    g.save(); g.translate(from[0] + Math.cos(a) * d, from[1] + Math.sin(a) * d + fall * k * k); g.rotate(tilt); g.scale(z, z); g.fillStyle = c[q < .3 ? 3 : q < .65 ? 2 : 1];
    g.beginPath(); g.moveTo(-2.4 - 2 * r(), .1); g.lineTo(-.6, -.55); g.lineTo(.5, -.7); g.lineTo(1.1, -.1); g.lineTo(.7, .6); g.lineTo(-.5, .5); g.closePath(); g.fill(); g.restore();
  }
}
/** Warm air, smoke or mist: soft, flat, gone with the last frame. */
function breath(g: G, x: number, y: number, rx: number, ry: number, rgb: string, a: number): void {
  if (a <= 0) return;
  g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.55, `rgba(${rgb},${a * .5})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
}

/** The tooth of the paper, in steps from "a few bare specks" to "all gone". Made once, in the browser only, in an idle moment before the first cast. */
const TEETH = 7;
let teeth: HTMLCanvasElement[] | null = null;
export function tooth(): HTMLCanvasElement[] {
  if (teeth) return teeth;
  teeth = [];
  if (typeof document === 'undefined' || typeof ImageData === 'undefined') return teeth;
  const S = 128, f = new Float32Array(S * S), r = rng(77);
  for (const [cx, cy, a] of [[8, 3, .3], [21, 8, .3], [64, 21, .4]] as const) {
    const q = Array.from({ length: cx * cy }, r), at = (i: number, j: number) => q[(j % cy) * cx + i % cx]!;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * cx, v = y / S * cy, i = Math.floor(u), j = Math.floor(v), s = soft(u - i), z = soft(v - j); f[y * S + x]! += a * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - z) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * z); }
  }
  for (let k = 0; k < TEETH; k++) {
    const el = document.createElement('canvas'), g = (el.width = el.height = S, el.getContext?.('2d')); if (!g?.putImageData) return teeth = [];
    const im = new ImageData(S, S), cut = .7 - .56 * k / (TEETH - 1);
    for (let i = 0; i < S * S; i++) im.data[i * 4 + 3] = 255 * clamp((f[i]! - cut) / .07);
    g.putImageData(im, 0, 0); teeth.push(el);
  }
  return teeth;
}
/** Lets the paper show through the paint. k 0: a few specks; 1: nothing left. The grain runs along `angle`. */
function grain(g: G, b: readonly [number, number, number, number], k: number, angle: number): void {
  const set = tooth(), el = set[Math.round(clamp(k) * (TEETH - 1))]; if (!el) return;
  const ink = g.createPattern(el, 'repeat'); if (!ink) return;
  const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 2.4, z = 1 / 56;
  g.save(); g.translate(mx, my); g.rotate(angle); g.scale(z, z); g.globalCompositeOperation = 'destination-out'; g.fillStyle = ink; g.fillRect(-R / z, -R / z, 2 * R / z, 2 * R / z);
  if (k > .9) { g.globalAlpha = (k - .9) * 10; g.fillStyle = '#000'; g.fillRect(-R / z, -R / z, 2 * R / z, 2 * R / z); }
  g.restore();
}

export function boxOf(cells: P2[]): [x0: number, y0: number, x1: number, y1: number] {
  const X = cells.map((c) => c[0]), Y = cells.map((c) => c[1]);
  return [Math.min(...X), Math.min(...Y), Math.max(...X) + 1, Math.max(...Y) + 1];
}
/** Length in milliseconds. A big cast has more to say. The board clears its tiles at 310. */
export const lasts = (b: Blast): number => b.big ? 700 : 680;

type Act = (g: G, b: Blast, box: [number, number, number, number], t: number) => void;
/** Middle of the column with the most cells. */
const spine = (cells: P2[]): number => { const n = new Map<number, number>(); for (const [x] of cells) n.set(x, (n.get(x) ?? 0) + 1); const top = Math.max(...n.values()), xs = [...n].filter(([, v]) => v === top).map(([x]) => x); return (Math.min(...xs) + Math.max(...xs)) / 2 + .5; };

/** 水: the hook is the fall, the three sweeps roll out along the ground and curl over. */
const water: Act = (g, b, [x0, y0, x1, y1], t) => {
  const big = b.big ? 1 : 0, cx = spine(b.cells), s = big ? 5.2 : 4.2, top = y0 - .7, foot = y1 - .25, z = big ? 1.75 : 1, k = part(t, .12, .46), go = part(t, .3, .6), a = glyph('水', [cx, Math.max(y0 + s * .42, Math.min((y0 + y1) / 2, y0 + s * .5))], s);
  const L = x0 - .7, R = x1 + .7, H = foot - top, gone = .8 * part(t, .62, 1), tail = part(t, .5, .88);
  // It pours over a lip at the top, so that it starts as a curl and not as a point.
  const fall = way([[cx + .95 * z, top + .5 * z], [cx + .62 * z, top + .08 * z], [cx + .12, top + .2 * z], [cx - .02, top + H * .42], [cx + .04, foot - .6], [cx - .3, foot], [cx - 1.15 * z, foot - .25], [cx - 1.6 * z, foot - 1.1 * z], [cx - 1.05 * z, foot - 1.75 * z], [cx - .7 * z, foot - 1.35 * z]], [.06, .26, .44, .46, .52, .62, .56, .4, .2, .02].map((v) => v * z));
  const left = way([[cx - .1, foot - .9 * z], [cx - .8, foot - .1], [(cx + L) / 2, foot + .16], [L + .7, foot + .06], [L - .1, foot - .12], [L + .05, foot - .5]], [.1, .34, .36, .26, .14, .01].map((v) => v * (.7 + .3 * z)));
  const crest = way([[cx + .1, foot - .4 * z], [cx + .55 * z, foot - .35], [cx + 1 * z, foot - .6 * z], [cx + 1.1 * z, foot - 1.05 * z], [cx + .75 * z, foot - 1.15 * z]], [.1, .34, .28, .15, .02].map((v) => v * z));
  const right = way([[cx, foot - .8 * z], [cx + .7, foot - .05], [(cx + R) / 2 + .1, foot + .1], [R - .7, foot - .12], [R + .05, foot - .7 * z], [R - .2 * z, foot - 1.3 * z], [R - .7 * z, foot - 1.1 * z]], [.1, .38, .46, .42, .3, .14, .01].map((v) => v * (.7 + .3 * z)));
  if (!a.length) return;
  brush(g, turn(a[1]!, left, k, .15), INK.deep, { seed: 21, tail: gone, pale: .12, side: 1 }); brush(g, turn(a[3]!, right, k, -.6), INK.deep, { seed: 24, tail: gone, pale: .12 });
  brush(g, turn(a[2]!, crest, k, .5), INK.water, { seed: 23, tail: gone * 1.05, side: -1, pale: .3 });
  brush(g, turn(a[0]!, fall, k, .7), INK.water, { seed: 20, tail: tail * 1.02, wet: .74, pale: .26, rag: .12 * k });
  // Foam where the fall lands: pale dry paint, thrown both ways.
  const f = part(t, .36, .56);
  if (f > 0) { for (const d of [-1, 1]) brush(g, way([[cx - d * .3, foot + .1], [cx + d * .7 * z, foot + .2], [cx + d * 1.5 * z, foot + .08], [cx + d * (1.9 + .2 * d) * z, foot - .2 * z]], [.08, .16, .12, .02].map((v) => v * z)), INK.foam, { seed: 30 + d, head: out(f), tail: part(t, .56, .8), wet: .2, hairs: 9, side: d }); }
  flick(g, [cx - .6 * z, foot - .5], -2.3, 1, big ? 12 : 8, 2.3 * z, INK.water, go, 41, 1.5); flick(g, [cx + .8 * z, foot - .6], -.9, 1, big ? 12 : 8, 2.3 * z, INK.water, go, 42, 1.5);
};

/** A tongue of flame: one stroke that stands on (x, y), licks up h cells and leans with the draught. */
const tongue = (x: number, y: number, h: number, w: number, lean: number, sway: number): Way =>
  way([[x - lean * .2, y], [x - lean * .3 - .12 * h * sway, y - h * .28], [x + lean * .15 + .1 * h * sway, y - h * .6], [x + lean * .75 - .05 * h, y - h * .84], [x + lean, y - h]], [w * .5, w, w * .66, w * .26, .01]);
/** 火: the two legs run out along the row and burn; the two dots and new tongues leap up from them. */
const fire: Act = (g, b, [x0, y0, x1, y1], t) => {
  const big = b.big ? 1 : 0, cx = (x0 + x1) / 2, yc = y1 - (big ? .6 : .32), z = big ? 1.5 : 1, s = big ? 5 : 3.9, a = glyph('火', [cx, yc - s * .3], s), k = part(t, .12, .42), gone = .8 * part(t, .6, .96), r = rng(big ? 9 : 8);
  if (!a.length) return;
  breath(g, cx, yc - .5 * z, (x1 - x0) * .62, 1.5 * z, '255,170,70', .34 * part(t, .1, .4) * (1 - part(t, .6, .9)));
  const leg = (d: -1 | 1, end: number): Way => way([[cx - d * .5, yc - .5 * z], [cx - d * .1, yc - .12 * z], [cx + d * .6, yc + .06], [cx + d * 1.4, yc + .1], [(cx + end) / 2 + d * .8, yc + .02], [end - d * .6, yc + .08], [end, yc], [end + d * .35, yc - .3 * z]], [.02, .13, .2, .24, .25, .18, .1, .01].map((v) => v * z));
  const sway = Math.sin(t * 11), rise = (at: number) => back(part(t, at, at + .2)) * (1 - .35 * part(t, .62, .95));
  // Behind: tongues that catch as the leg runs under them.
  const n = Math.round((x1 - x0) * (big ? 1.9 : 1.9)), lick = (i: number) => {
    const x = x0 + (i + .2 + .6 * r()) * (x1 - x0) / n, far = Math.abs(x - cx) / (x1 - x0) * 2, h = (.8 + 1.3 * r() ** 1.5) * z * (1.15 - .4 * far), w = (.17 + .14 * r()) * z, q = rise(.15 + .17 * far), l = (.25 + .3 * r()) * z * (x < cx ? -1 : 1) * (.3 + far);
    if (q > .05) brush(g, tongue(x, yc + .15, h * q, w, l, sway * (i % 2 ? 1 : -1)), i % 3 ? INK.fire : INK.blaze, { seed: 60 + i, tail: gone, side: i % 2 ? 1 : -1, pale: .16, hairs: 13 });
  };
  for (let i = 0; i < n; i++) lick(i);
  for (const d of [-1, 1] as const) {
    const q = Math.max(.4, rise(.14)), to = tongue(cx + d * 1.15 * z, yc, 2.5 * z * q, .44 * z, d * .55 * z, sway * d);
    // The dots are written downwards, so the flame is read from its tip.
    brush(g, turn(a[d < 0 ? 0 : 1]!, { p: [...to.p].reverse(), w: [...to.w].reverse() }, k, 0), INK.blaze, { seed: 55 + d, tail: gone, side: d, pale: .26, wet: 1 });
  }
  brush(g, turn(a[2]!, leg(-1, x0 - .35), k, .25), INK.fire, { seed: 51, tail: gone, side: -1, pale: .3, wet: .7 });
  brush(g, turn(a[3]!, leg(1, x1 + .35), k, .25), INK.fire, { seed: 52, tail: gone, side: 1, pale: .3, wet: .7 });
  const up = part(t, .32, .8); for (const [i, x] of [x0 + .8, cx - .6, cx + 1, x1 - .8].entries()) flick(g, [x, yc - 1.1 * z], -1.5 + .2 * (i - 1.5), .7, big ? 6 : 4, 1.7 * z, INK.blaze, up, 70 + i, -.5);
};

/** One peak from one stroke: the brush is set down at the top and opens towards the foot, so that its own hairs are the gullies. */
const peak = (x: number, top: number, foot: number, w: number, lean = 0): Way => { const h = foot - top; return way([[x + lean, top], [x + lean * .7, top + h * .14], [x + lean * .3, top + h * .42], [x, top + h * .72], [x - lean * .2, foot]], [.04, .17, .42, .78, 1.2].map((v) => v * w)); };
/** 山: its three uprights heave up out of the ground and its base runs out as the land. */
const mountain: Act = (g, b, [x0, y0, x1, y1], t) => {
  const big = b.big ? 1 : 0, cx = spine(b.cells), W = x1 - x0, foot = y1 + .05, H = y1 - y0, s = big ? 4.8 : 3.9, a = glyph('山', [cx, foot - s * .44], s), k = part(t, .12, .3), up = back(part(t, .2, .48)), gone = .7 * part(t, .68, 1);
  if (!a.length) return;
  const grow = (w: Way): Way => ({ p: w.p.map(([x, y]): P2 => [x, foot - (foot - y) * (.42 + .58 * up)]), w: w.w.map((v) => v * (.55 + .45 * up)) });
  // The second stroke turns a corner: down is the left peak, along is the land.
  const q = a[1]!, down: Way = way(q.p.slice(0, 5), q.w.slice(0, 5)), along: Way = way(q.p.slice(4), q.w.slice(4));
  breath(g, cx, foot - .2, W * .6, .9, '240,236,214', .5 * part(t, .25, .5) * (1 - part(t, .7, 1)));
  if (big) for (const [d, h, w] of [[-1, .8, 1.1], [1, .72, 1.2]] as const) { const e = back(part(t, .3, .56)); if (e > 0) brush(g, peak(cx + d * W * .36, foot - H * h * e, foot, w * (.5 + .5 * e), -d * .12), INK.far, { seed: 86 + d, tail: gone, side: 1, wet: .8, pale: .16, calm: .3 }); }
  brush(g, turn(down, grow(peak(cx - W * .24, foot - H * (big ? .56 : .6), foot, W * .2, .1)), k, 0), INK.far, { seed: 81, tail: gone, side: 1, wet: .85, pale: .18, calm: .3 });
  brush(g, turn(a[2]!, grow(peak(cx + W * .27, foot - H * (big ? .5 : .5), foot, W * .2, -.12)), k, 0), INK.far, { seed: 82, tail: gone, side: 1, wet: .85, pale: .18, calm: .3 });
  brush(g, turn(a[0]!, grow(peak(cx + .05, foot - H - .35, foot, W * .25, .12)), k, 0), INK.peak, { seed: 80, tail: gone, side: 1, wet: .9, pale: .2, hairs: 34, calm: .3 });
  // Its shoulder: a second, drier lap down the sunny side.
  const sh = back(part(t, .3, .54)); if (sh > 0) brush(g, peak(cx - W * .1, foot - H * .58 * sh, foot + .02, W * .13, .22), INK.peak, { seed: 84, tail: gone, side: 1, wet: .5, pale: .34, calm: .3 });
  brush(g, turn(along, way([[x0 - .5, foot + .02], [x0 + W * .3, foot - .1], [x0 + W * .6, foot + .1], [x1 - .4, foot - .02], [x1 + .6, foot + .05]], [.05, .2, .26, .2, .02]), part(t, .12, .4), -.3), INK.peak, { seed: 83, tail: gone, side: -1, wet: .6, pale: .24 });
  const dust = part(t, .28, .7); flick(g, [x0 + W * .2, foot - .1], -2.2, .9, big ? 9 : 6, 1.3, INK.earth, dust, 90, 1.3); flick(g, [x1 - W * .2, foot - .1], -.9, .9, big ? 9 : 6, 1.3, INK.earth, dust, 91, 1.3);
  for (const [i, d] of [-.3, .05, .36].entries()) breath(g, cx + W * d, foot - .12 - .1 * i, W * .24, .3, '246,242,226', .7 * part(t, .4, .6) * (1 - part(t, .72, 1)));
};

/** Part of a circle as a stroke, from angle a to e. */
const arc = ([x, y]: P2, R: number, a: number, e: number, w: number[], flat = 1): Way => way(Array.from({ length: 7 }, (_, i): P2 => { const o = a + (e - a) * i / 6; return [x + Math.cos(o) * R, y + Math.sin(o) * R * flat]; }), w);
/** 明: 日 winds itself into a sun and 月 into a moon, side by side as in the character, and a broad shaft of light goes out to every cell. */
const light: Act = (g, b, [x0, y0, x1, y1], t) => {
  const z = b.big ? 1.25 : 1, s = 4 * z, c: P2 = [(x0 + x1) / 2, (y0 + y1) / 2], a = glyph(castStrokes[b.id] ? b.id : '明', c, s), k = part(t, .1, .36), gone = .85 * part(t, .6, .96), half = Math.floor(a.length / 2), on = part(t, .3, .46) * (1 - part(t, .62, .95)), sun: P2 = [c[0] - 1.02 * z, c[1] - .1], moon: P2 = [c[0] + 1.12 * z, c[1]];
  breath(g, c[0], c[1], s * (.7 + .7 * on), s * (.6 + .6 * on), '255,224,140', .25 + .5 * on);
  b.cells.forEach((cell, i) => {
    const to: P2 = [cell[0] + .5, cell[1] + .5], from = Math.hypot(to[0] - sun[0], to[1] - sun[1]) < Math.hypot(to[0] - moon[0], to[1] - moon[1]) ? sun : moon, dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy) || 1, at = .3 + .06 * (i % 3), e: P2 = [to[0] + dx / l * .55, to[1] + dy / l * .55];
    brush(g, way([mixP(from, to, Math.min(.5, .6 * z / l)), mixP(from, to, .6), to, e], [.1, .24, .46, .3]), INK.shaft, { seed: 100 + i, head: out(part(t, at, at + .16)), tail: part(t, .58, .92), side: i % 2 ? 1 : -1, pale: .5, wet: .5, hairs: 18 });
    const h = part(t, at + .1, at + .2) * (1 - part(t, .66, .96)); breath(g, to[0], to[1], 1.05, 1.05, '255,236,160', .85 * h);
    flick(g, to, -1.57, 6.3, 6, .95, INK.light, part(t, at + .1, .9), 120 + i, -.1);
  });
  a.forEach((q, i) => {
    const sunny = i < half, n = sunny ? i : i - half, m = sunny ? half : a.length - half, v = n / Math.max(1, m - 1);
    // The sun is wound from the outside in; the moon is three strokes that share their two tips.
    const to = sunny ? arc(sun, (.74 - .56 * v) * z, 2.2 + n * 1.3, 2.2 + n * 1.3 + 5.4, [.1, .2, .22, .2, .06].map((w) => w * z)) : arc([moon[0] - .05 * n * z, moon[1]], (.86 - .1 * n) * z, -1.95 + .16 * n, 1.95 - .16 * n, [.01, .12, .24 - .02 * n, .12, .01].map((w) => w * z));
    brush(g, turn(q, to, k, .3), sunny ? INK.light : INK.moon, { seed: 140 + i, tail: gone, side: sunny ? -1 : 1, pale: .34 });
  });
};

/** A drop on its way down: one short flick of the brush, thin above and full below. */
const fall = (x: number, y: number, l: number, w: number): Way => way([[x + l * .3, y - l], [x + l * .14, y - l * .5], [x + l * .03, y - l * .12], [x, y]], [.005, w * .5, w, w * .5]);
/** 雨: the roof of the character spreads into cloud, its four drops and its middle stroke fall, and many more with them. */
const rain: Act = (g, b, [x0, y0, x1, y1], t) => {
  const big = b.big ? 1 : 0, cx = (x0 + x1) / 2, W = Math.max(5, x1 - x0), s = big ? 4.8 : 4.1, a = glyph('雨', [cx, y0 + s * .36], s), k = part(t, .1, .36), gone = .85 * part(t, .56, .92), L = cx - W * .55, R = cx + W * .55, sky = y0 - .75;
  if (!a.length) return;
  const n = Math.round(W * (big ? 6 : 4.6)), r = rng(31), ends: [number, number][] = [...b.cells.map(([x, y]): P2 => [x + .5, y + .7]), ...Array.from({ length: n }, (_, i): P2 => [L + .3 + (i + r()) * (R - L - .6) / n, y0 + .8 + (y1 - y0 - .8) * r()])];
  ends.forEach(([x, y], i) => {
    const d = .14 + .38 * ((i * .618) % 1), q = part(t, d, d + .17), l = (.8 + .9 * r()) * (1 + .25 * big), w = .045 + .05 * r(), from = a[3 + i % 5]!, y00 = sky + .6, yy = y00 + (y - y00) * into(q);
    const now = fall(x + (y - yy) * .3, yy, l, w * (i < b.cells.length ? 1.5 : 1));
    if (q < 1 && (q > 0 || i < 5)) brush(g, i < 5 ? turn(from, now, part(t, .08, d + .08), 0) : now, INK.drop, { seed: 170 + i, hairs: 7, wet: 1, pale: .2 });
    // Where it lands: a broken ring of two dry strokes and a few drops thrown up.
    const h = part(t, d + .16, d + .42); if (h <= 0 || h >= 1) return;
    const ring = (.16 + .34 * out(h)) * (i < b.cells.length ? 1.35 : 1), arc = (f: number, e: number) => way([0, .25, .5, .75, 1].map((v): P2 => { const o = f + (e - f) * v; return [x + Math.cos(o) * ring, y + Math.sin(o) * ring * .42]; }), [.005, .035 * (1 - h) + .012, .03 * (1 - h) + .012, .004]);
    brush(g, arc(.3, 2.9), INK.drop, { seed: 200 + i, hairs: 5, wet: .5, tail: h * .5, pale: .3 }); brush(g, arc(3.5, 5.7), INK.drop, { seed: 230 + i, hairs: 4, wet: .4, tail: h * .6, pale: .4 });
    flick(g, [x, y - .05], -1.57, 1.7, i < b.cells.length ? 5 : 2, .5, INK.drop, h, 260 + i, .5);
  });
  // Bellies of wet ink: wide strokes that swell and thin, laid over each other.
  const lobe = (p: P2[], w: number[]) => way(p, w.map((v) => v * (1 + .25 * big)));
  brush(g, turn(a[2]!, lobe([[cx - .6, sky + .05], [cx + W * .2, sky - .2], [cx + W * .38, sky + .12], [R + .3, sky + .05]], [.2, .66, .4, .6, .12]), k, 0), INK.cloud, { seed: 161, tail: gone, side: -1, wet: .95, pale: .12, hairs: 26 });
  brush(g, turn(a[1]!, lobe([[cx + .5, sky], [cx - W * .2, sky - .14], [cx - W * .36, sky + .14], [L - .3, sky + .02]], [.2, .6, .44, .58, .1]), k, 0), INK.cloud, { seed: 162, tail: gone, side: 1, wet: .95, pale: .12, hairs: 26 });
  brush(g, turn(a[0]!, lobe([[L + .5, sky + .34], [cx - W * .2, sky + .42], [cx, sky + .25], [cx + W * .24, sky + .46], [R - .3, sky + .3]], [.06, .36, .28, .4, .04]), k, 0), INK.cloud, { seed: 160, tail: gone, side: -1, wet: .8, pale: .06 });
};

/** 雪: the strokes sink, flatten and settle as a drift on the lowest rows, while flakes come down. */
const snow: Act = (g, b, [x0, y0, x1, y1], t) => {
  const s = b.big ? 4.8 : 4.1, cx = (x0 + x1) / 2, W = x1 - x0, a = glyph('雪', [cx, y1 - s * .7], s), gone = .8 * part(t, .66, 1), r = rng(17);
  breath(g, cx, (y0 + y1) / 2, W * .6, (y1 - y0) * .8, '236,242,248', .5 * part(t, .2, .5) * (1 - part(t, .7, 1)));
  a.forEach((q, i) => {
    const row = i % 4, y = y1 - .1 - row * (y1 - y0) / 4, w = W * (.26 + .2 * r()), x = x0 + w * .8 + (W - 1.6 * w) * ((i * .618 + .1) % 1), k = part(t, .1 + .02 * i, .36 + .02 * i);
    brush(g, turn(q, way([[x - w, y + .1], [x - w * .4, y - .14], [x + w * .2, y - .05], [x + w, y + .12]], [.03, .3, .34, .02].map((v) => v * (1.1 - .1 * row))), k, 0), i % 3 ? INK.snow : INK.far, { seed: 300 + i, tail: gone, side: -1, pale: .5, wet: .8 });
  });
  for (let i = 0; i < 26; i++) { const x = x0 - .4 + (W + .8) * r(), y = y0 - 1.5 + (y1 - y0 + 1.4) * ((r() + t * .9) % 1), z = .05 + .07 * r(); g.save(); g.globalAlpha = part(t, .1, .3) * (1 - part(t, .7, .95)); g.fillStyle = INK.snow[3]; g.translate(x + .2 * Math.sin(t * 7 + i), y); g.rotate(i); g.beginPath(); g.moveTo(-z, 0); g.lineTo(-z * .2, -z * .8); g.lineTo(z * .9, -z * .3); g.lineTo(z * .5, z * .8); g.closePath(); g.fill(); g.restore(); }
};

/** 喝 and 吃: the mouth 口 in the character rounds into a bowl, and the other strokes are streams that run from every tile into it. */
const drink: Act = (g, b, [x0, y0, x1, y1], t) => {
  const tea = b.id !== '吃', c: P2 = [(x0 + x1) / 2, (y0 + y1) / 2 + .3], a = glyph(tea ? '喝' : '吃', [c[0], c[1] - .3], 4.2), k = part(t, .1, .34), gone = .85 * part(t, .68, 1), rest = a.slice(3), n = Math.max(rest.length, b.cells.length * 2), r = rng(7), lip: P2 = [c[0], c[1] - .12];
  const full = part(t, .36, .66);
  breath(g, lip[0], lip[1] - .4, 1.7, 1.2, tea ? '190,226,226' : '255,214,150', .5 * full * (1 - part(t, .74, 1)));
  for (let i = 0; i < n; i++) {
    const cell = b.cells[i % b.cells.length]!, lap = Math.floor(i / b.cells.length), from: P2 = [cell[0] + .5, cell[1] + .5], dx = lip[0] - from[0];
    if (lap > 1) continue;
    // It gathers at the tile, leaps in an arc and goes down into the bowl. What is left behind dries first.
    const d = Math.sign(dx || 1), to = way([[from[0] + .2 * d, from[1] + .3], [from[0] - .42 * d, from[1] + .34], [from[0] - .5 * d, from[1] - .18 - .1 * lap], [from[0] + dx * .2, Math.min(from[1], lip[1] - .3) - .42 - .2 * lap], [lip[0] - dx * .2, Math.min(from[1] * .5 + lip[1] * .5, lip[1]) - .75 - .2 * lap], [lip[0] - .2 * d * lap, lip[1] - .25], [lip[0], lip[1] + .12]], [.01, .2, .3, .26, .2, .17, .15].map((v) => v * (lap ? .6 : 1)));
    const q = rest[i]; brush(g, q ? turn(q, to, k, -.3) : to, tea ? INK.water : INK.broth, { seed: 340 + i, head: q ? 1 : part(t, .24, .4), tail: part(t, .46 + .08 * r(), .74), side: dx > 0 ? -1 : 1, pale: .28, hairs: 16 });
  }
  const bowl = [arc([lip[0], lip[1] + .02], .98, Math.PI + .1, .1 + Math.PI * 2, [.03, .09, .1, .09, .03], .16), way([[lip[0] - 1, lip[1]], [lip[0] - .86, lip[1] + .5], [lip[0] - .3, lip[1] + .84], [lip[0] + .3, lip[1] + .84], [lip[0] + .86, lip[1] + .5], [lip[0] + 1, lip[1]]], [.05, .2, .3, .3, .22, .05]), way([[lip[0] - .9, lip[1] + .2], [lip[0], lip[1] + .42], [lip[0] + .9, lip[1] + .2]], [.08, .34, .08])];
  // The drink rises inside, then the near side of the bowl is laid over it.
  if (full > 0) brush(g, way([[lip[0] - .84, lip[1] + .1], [lip[0], lip[1] + .18 - .16 * full], [lip[0] + .84, lip[1] + .08]], [.03, .17 * full, .03]), tea ? INK.water : INK.broth, { seed: 330, tail: gone, pale: .4 });
  [0, 2, 1].forEach((i) => brush(g, turn(a[i]!, bowl[i]!, k, 0), INK.clay, { seed: 320 + i, tail: gone, side: -1, pale: .2, wet: .85 }));
  flick(g, lip, -1.57, 1.5, 9, 1.3, tea ? INK.water : INK.broth, part(t, .42, .86), 380, 1);
};
/** 去: off they go. The strokes lie down into a wind that takes every tile with it, out to the right. */
const leave: Act = (g, b, [x0, y0, x1, y1], t) => {
  const c: P2 = [(x0 + x1) / 2, (y0 + y1) / 2], a = glyph(castStrokes[b.id] ? b.id : '去', c, 4), n = Math.max(a.length, b.cells.length * 2), k = part(t, .1, .4);
  for (let i = 0; i < n; i++) {
    const cell = b.cells[i % b.cells.length]!, lap = Math.floor(i / b.cells.length), x = cell[0] + .5, y = cell[1] + .5 + (lap % 3 - .5) * .36, l = 3.3 + .6 * (i % 3); if (lap > 2) continue;
    const to = way([[x - .8, y + .2], [x, y + .08], [x + l * .45, y - .1], [x + l * .8, y - .42], [x + l, y - .95], [x + l - .4, y - 1.2], [x + l - .62, y - .85]], [.02, .16, .2, .15, .1, .05, .01]), q = a[i];
    brush(g, q ? turn(q, to, k, .4) : to, i % 2 ? INK.wind : INK.far, { seed: 350 + i, head: q ? 1 : out(part(t, .2, .44)), tail: part(t, .48 + .02 * (i % 4), .92), side: -1, pale: .4, hairs: 17, wet: .34, rag: .16 });
  }
  b.cells.forEach((q, i) => flick(g, [q[0] + .5, q[1] + .5], -.3, .8, 5, 2.4, INK.wind, part(t, .32, .9), 380 + i, -.3));
};

/** The character stands long enough to be read, then breaks quickly: the clock of every cast is bent the same way. */
const clock = (t: number) => t < .27 ? t / .27 * .1 : t < .5 ? .1 + (t - .27) / .23 * .34 : .44 + (t - .5) / .5 * .56;
/** Act, the way the grain runs, how dry the paint is at its best. */
const acts: Record<string, [Act, number, number?]> = { 水: [water, .08], 火: [fire, .1], 山: [mountain, .1], 雨: [rain, 1.45], 雪: [snow, 1.5], 明: [light, .8, .04], 吃: [drink, .1], 喝: [drink, .1], 去: [leave, 1.5] };
const other: [Act, number, number] = [light, .8, .04];

export function paintPower(g: G, b: Blast, t: number): void {
  if (!b.cells.length || t >= 1) return;
  const box = boxOf(b.cells), [act, angle, bare = .2] = acts[b.id] ?? other, c = clock(t);
  act(g, b, box, c); grain(g, box, bare + (1 - bare) * part(c, .6, 1) ** 1.4, angle);
}
