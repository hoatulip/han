// What a cast looks like: one movement of a loaded brush in the shape of the cells it clears.
// Pure drawing: paintPower(context, blast, t) paints the moment t (0 to 1) in units of one cell. No state, so any frame can be drawn alone.
import { rng } from './kit';

export interface Blast { id: string; big?: boolean; cells: [x: number, y: number][] }
type P2 = [number, number];
type Ink3 = [edge: string, body: string, light: string];
/** How far paint may spill past the cells: left, top, right, bottom. */
export const REACH = [1.1, 1.9, 1.1, .7] as const;
const TONE = { fireA: ['#7c2430', '#cf432b', '#f08a3c'], fireB: ['#cf5a28', '#f59a38', '#ffd070'], fireC: ['#f0a63c', '#ffdf7e', '#fffbe0'], water: ['#2f7f97', '#7ac6cd', '#f2fff8'], deep: ['#1f5a78', '#3f97ab', '#a9dcd9'], stone: ['#27424c', '#55807f', '#a9c3a4'], gold: ['#d98a2f', '#ffc85a', '#fff3c0'], ink: ['#10162a', '#25304e', '#56688f'] } satisfies Record<string, Ink3>;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progress of one part of the movement that runs from a to b. */
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (t: number) => 1 - (1 - t) ** 3, soft = (t: number) => t * t * (3 - 2 * t), back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
/** Everything dries away at the end, the tail first. */
const dry = (t: number) => part(t, .62, 1);

function sample(p: P2[], n: number): P2[] {
  const at = (i: number) => p[clamp(i, 0, p.length - 1)]!;
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1) * (p.length - 1), a = Math.min(p.length - 2, Math.floor(t)), u = t - a, [A, B, C, D] = [at(a - 1), at(a), at(a + 1), at(a + 2)];
    const f = (k: 0 | 1) => .5 * (2 * B[k] + (C[k] - A[k]) * u + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * u * u + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * u ** 3);
    return [f(0), f(1)];
  });
}
const widthAt = (w: number[], t: number) => { const u = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(u)), v = u - i, z = v * v * (3 - 2 * v); return (w[i]! * (1 - z) + w[i + 1]! * z) / 2; };

/** The stroke. `head` is how far the brush has come, `tail` how far the paint has dried behind it. */
function stroke(g: CanvasRenderingContext2D, way: P2[], w: number[], c: Ink3, head: number, tail: number, seed: number, wet = .55, hairs = 15): void {
  if (head <= .02 || tail >= head) return;
  const n = 56, mid = sample(way, n), r = rng(seed);
  const nor = mid.map((_, i): P2 => { const a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const strand = (u: number, t0: number, t1: number, fat: number, col: string) => {
    const a = Math.max(t0, tail * (1 + .25 * Math.sin(u * 9 + seed))), b = Math.min(t1, head), i0 = Math.max(0, Math.round(a * (n - 1))), i1 = Math.min(n - 1, Math.round(b * (n - 1))), ph = r() * 9;
    if (i1 - i0 < 2) return;
    const L: P2[] = [], R: P2[] = [], live = head < 1 && b >= head - .001;
    for (let i = i0; i <= i1; i++) {
      const t = i / (n - 1), q = (i - i0) / (i1 - i0), h = widthAt(w, t), body = Math.min(1, q * 6 + (a > 0 ? 0 : .7)) * (live ? Math.min(1, (1 - q) * 5 + .25) : (1 - q) ** .55);
      const half = h * fat * body * (1 + .2 * Math.sin(t * 29 + ph)), o = u * h * (1 + .05 * Math.sin(t * 17 + ph)), [x, y] = mid[i]!, [nx, ny] = nor[i]!;
      L.push([x + nx * (o + half), y + ny * (o + half)]); R.push([x + nx * (o - half), y + ny * (o - half)]);
    }
    g.fillStyle = col; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]!); g.closePath(); g.fill();
  };
  strand(0, 0, wet + .16, 1, c[0]); strand(-.1, 0, wet + .06, .84, c[1]);
  for (let i = 0; i < hairs; i++) {
    const u = -.96 + 1.92 * (i + .5) / hairs + (r() - .5) * .06, e = 1 - .34 * r() - .18 * Math.abs(u) * r(), s = r() < .45 ? 0 : wet * (.3 + .7 * r()), tone = u < -.45 ? c[2] : u > .5 ? c[0] : r() < .24 ? c[2] : c[1];
    strand(u, s, e, (1.1 + r() * .9) / hairs, tone);
  }
  strand(-.5, .02, wet * .9, .12, c[2]); strand(-.2, .1, wet * 1.1, .05, c[2]);
}
/** Drops flicked off the brush: they fly, slow down and thin out. from: where; aim: direction; spread: width of the fan. */
function flick(g: CanvasRenderingContext2D, from: P2, aim: number, spread: number, n: number, far: number, c: Ink3, k: number, seed: number, fall = .5): void {
  if (k <= 0 || k >= 1) return;
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = aim + (r() - .5) * spread, d = far * (.35 + .65 * r()) * out(k), z = (.05 + .1 * r() * r()) * (1 - k ** 3), x = from[0] + Math.cos(a) * d, y = from[1] + Math.sin(a) * d + fall * k * k, tilt = Math.atan2(Math.sin(a) * (1 - k) + fall * k, Math.cos(a) * (1 - k) + .001);
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(z, z); g.fillStyle = r() < .4 ? c[2] : c[1];
    g.beginPath(); g.moveTo(-2.2, 0); g.quadraticCurveTo(0, -.75, .8, -.6); g.quadraticCurveTo(1.5, 0, .8, .6); g.quadraticCurveTo(0, .75, -2.2, 0); g.fill(); g.restore();
  }
}
/** Ink smoke or mist: soft, flat, gone with the last frame. */
function breath(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rgb: string, a: number): void {
  if (a <= 0) return;
  g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.55, `rgba(${rgb},${a * .55})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
}
export function boxOf(cells: P2[]): [x0: number, y0: number, x1: number, y1: number] {
  const X = cells.map(c => c[0]), Y = cells.map(c => c[1]);
  return [Math.min(...X), Math.min(...Y), Math.max(...X) + 1, Math.max(...Y) + 1];
}
/** Length in milliseconds. A big cast has more to say. */
export const lasts = (b: Blast): number => b.big ? 700 : 620;

/** Fire: one low sweep along the row, and the row stands up behind it in tongues that lean back against the run. Big fire turns over itself as a wave would. */
function fire(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), w = x1 - x0, h = y1 - y0, run = out(part(t, 0, .5)), end = dry(t), z = b.big ? 1.9 : 1, foot = y1 - .04;
  breath(g, x0 + w / 2, y0 + h / 2, w * .66, h * .8 + .5, '255,190,96', .6 * Math.sin(Math.PI * clamp(t * 1.05)));
  if (b.big) {
    // the turn: out along the ground, up the far side, back over the top, and in
    const turn = (k: number, c: Ink3, fat: number, d: number, sd: number) => stroke(g, [[x0 - .6, y1 - .3], [x0 + w * .4, y1 - .1 - k * .2], [x1 - .4, y1 - .6], [x1 + .3 - k * .3, y0 + h * .4], [x1 - 1.3, y0 - .5 + k * .5], [x0 + w * .4, y0 - .2 + k * .5], [x0 + w * .3, y0 + h * .5], [x0 + w * .55, y0 + h * .62]], [.3, 1.1, 1.3, 1.25, 1, .7, .4, .04].map(v => v * fat), c, soft(part(t, d, .56 + d)), end, sd, .66, 17);
    turn(0, TONE.fireA, 1.25, 0, 5); turn(.5, TONE.fireB, .72, .05, 6); turn(.8, TONE.fireC, .3, .09, 7);
  } else stroke(g, [[x0 - .6, foot - .1], [x0 + w * .22, foot - .3], [x0 + w * .55, foot - .08], [x0 + w * .85, foot - .4], [x1 + .4, foot - 1], [x1 + .1, foot - 1.9]], [.2, .5, .5, .8, .5, .04], TONE.fireA, run, end, 5, .7);
  const n = Math.round(w * (b.big ? .6 : .85));
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n - layer; i++) {
    const r = rng(5 + i * 7 + layer * 101), x = x0 + (i + .5 + layer * .5 + (r() - .5) * .4) / n * w, born = (x - x0) / w * .36 + layer * .03, k = part(t, born, born + .26); if (k <= 0) continue;
    const H = [2.05, 1.5, .92][layer]! * (.66 + .6 * r()) * z * (b.big ? .8 : 1), sway = .12 * Math.sin(t * 9 + i), lean = -.42 * H, sw = i % 2 ? 1 : -1, c = [TONE.fireA, TONE.fireB, TONE.fireC][layer]!, W = z * (1 - layer * .2);
    stroke(g, [[x + .1, foot], [x + .16 * sw * z, foot - H * .28], [x - .12 * sw * z + lean * .2, foot - H * .55], [x + .12 * sw * z + lean * .55 + sway, foot - H * .8], [x + lean + sway, foot - H]], [.34, .8, .58, .26, .02].map(v => v * W), c, out(k), part(t, .58 + born * .5, 1.02), 5 + i + layer * 40, .74, 8);
  }
  flick(g, [x0 + w * .6, y1 - 1.2 * z], -2.2, 1.6, 14, 2, TONE.fireB, part(t, .3, .95), 8, -.3);
  flick(g, [x1, y1 - 1.3], -1.2, 1.2, 8, 1.3, TONE.fireC, part(t, .4, .9), 77, .2);
  for (let i = 0; i < 4; i++) breath(g, x0 + w * (i + .2) / 4 - .5 * t, y0 - .5 - .9 * part(t, .5, 1) - (i % 2) * .3, .9, .5, '43,37,58', .24 * Math.sin(Math.PI * part(t, .5, 1)));
}
/** Water: falls in an S, strikes the floor, and turns outward both ways into curls. */
function water(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), low = b.cells.filter(c => c[1] === y1 - 1), tall = b.cells.filter(c => b.cells.some(q => q[0] === c[0] && q[1] !== c[1])), cols = [...new Set((tall.length ? tall : b.cells).map(c => c[0]))].sort((p, q) => p - q);
  const mid = cols[Math.floor((cols.length - 1) / 2)]!, fl0 = Math.min(...low.map(c => c[0])), fl1 = Math.max(...low.map(c => c[0])) + 1, end = dry(t);
  // one fall, as wide as the cast, never a row of little ones
  const wide = cols.length, c = mid + .5, top = Math.min(...b.cells.map(q => q[1])), h = y1 - top, head = soft(part(t, 0, .42)), W = wide > 1 ? wide * .92 : 1.15, S = .2 * Math.sqrt(wide);
  breath(g, c, top + h / 2, .8 * W, h * .62, '205,240,240', .4 * head * (1 - end));
  stroke(g, [[c + S, top - .8], [c - S, top + h * .24], [c + S, top + h * .52], [c - S * .6, top + h * .78], [c, y1 - .05]], [.5, .95, .8, .95, 1.1].map(v => v * W), TONE.deep, head, end, 40, .72, 12 + wide * 5);
  for (let i = 0; i <= wide; i++) { const u = (i - wide / 2) * .62, d = .03 * Math.abs(i - wide / 2); stroke(g, [[c + S + u * .5, top - .6], [c - S + u, top + h * .22], [c + S + u * .8, top + h * .5], [c - S + u * 1.1, top + h * .76], [c + u * 1.3, y1 - .1]], [.12, .42, .34, .46, .3], TONE.water, soft(part(t, d, .44 + d)), end, 43 + i, .5, 9); }
  flick(g, [c, y1 - .2], -Math.PI / 2, 1.9, 12 + wide * 5, 2.1, TONE.water, part(t, .36, .96), 41, 1.3);
  const k = out(part(t, .34, .78)), cx = c;
  for (const [side, edge] of [[-1, fl0], [1, fl1]] as const) {
    const L = Math.max(1, Math.abs(edge - cx)), e = cx + side * L, H = b.big ? 1.45 : 1.1, q = (u: number, v: number): P2 => [e + side * u, y1 - v * H];
    stroke(g, [[cx - side * .1, y1 - .5], [cx + side * L * .45, y1 - .14], q(-.3, .2), q(.36, .62), q(.2, 1.34), q(-.5, 1.42), q(-.66, .9), q(-.24, .78)], [.5, .4, .62, .74, .56, .4, .24, .04], TONE.deep, k, end, 60 + side, .6);
    stroke(g, [[cx, y1 - .6], [cx + side * L * .5, y1 - .32], q(-.2, .42), q(.14, .74), q(0, 1.14), q(-.42, 1.12), q(-.46, .9)], [.1, .2, .3, .32, .24, .14, .02], TONE.water, k, end, 70 + side, .5, 8);
    flick(g, q(.1, 1.2), side > 0 ? -.9 : Math.PI + .9, 1.3, 9, 1.1, TONE.water, part(t, .54, 1), 80 + side, .8);
  }
  breath(g, cx, y1 - .1, (fl1 - fl0) * .6 + .5, .5, '240,255,250', .7 * Math.sin(Math.PI * part(t, .4, 1)));
}
/** Mountain: three strokes, as the character is written, and the peak heaves up out of the middle one. */
function mountain(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0, end = dry(t), up = back(part(t, .08, .46)), a = 1 - end;
  const peak = (x: number, half: number, H: number, k: number, far: boolean) => {
    if (k <= 0) return; const r = rng(Math.round(x * 10) + 3), T = y1 - H * k, L: P2[] = [], R: P2[] = [];
    for (let i = 0; i <= 9; i++) { const v = i / 9, e = half * (v ** .8) * (1 + (r() - .5) * .2); L.push([x - e, T + H * k * v]); R.push([x + e * (.92 + r() * .16), T + H * k * v]); }
    const face = (pts: P2[], c: string) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
    g.globalAlpha = a; face([...L, ...R.slice().reverse()], far ? '#7fa8a4' : '#5f8f8a'); face([[x, T], [x - half * .05, T + H * k * .3], [x + half * .12, T + H * k * .6], [x - half * .08, y1], [x + half, y1], ...R.slice().reverse()], far ? '#587f8c' : '#335c6c');
    face([[x, T], ...L.slice(1, 3), [x - half * .12, T + H * k * .3], [x - half * .02, T + H * k * .2], [x + half * .1, T + H * k * .32], ...R.slice(1, 3).reverse()], '#f7f2e2'); g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const u = (i - 2) / 2.6, sx = x + half * u * .5; stroke(g, [[sx * .4 + x * .6, T + H * k * .34], [sx, T + H * k * .62], [sx + half * u * .35, y1 - .1]], [.04, .14, .02], far ? TONE.water : TONE.stone, k, end, 90 + i, .3, 5); }
  };
  if (b.big) { peak(x0 + w * .2, w * .22, h * .72, back(part(t, .18, .54)), true); peak(x1 - w * .2, w * .22, h * .78, back(part(t, .22, .58)), true); }
  peak(cx, w * (b.big ? .26 : .46), h * 1.08, up, false);
  stroke(g, [[x0 - .1, y1 - h * .42], [x0 + .06, y1 - h * .2], [x0 - .02, y1 - .1], [cx, y1 - .02], [x1 + .2, y1 - .14]], [.3, .34, .46, .34, .1], TONE.ink, out(part(t, 0, .3)), end, 21, .7, 10);
  stroke(g, [[x1 - .05, y1 - h * .46], [x1 + .05, y1 - h * .2], [x1 - .04, y1 + .1]], [.34, .3, .12], TONE.ink, out(part(t, .18, .4)), end, 22, .7, 9);
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = part(t, .3, .95); breath(g, cx + s * (w * .12 * i + w * .32 * out(k)), y1 - .1 - .12 * (i % 3), .9, .36, '238,240,226', .85 * Math.sin(Math.PI * k)); }
  flick(g, [cx, y1 - .2], -Math.PI / 2, 2.4, 11, 1.7, TONE.stone, part(t, .1, .7), 23, 1.2);
}
/** Light: a gold line finds every 日 and 月, and each opens like a held breath let go. */
function light(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const left = b.cells.map(([x, y]): P2 => [x + .5, y + .5]).sort((p, q) => p[0] - q[0] || q[1] - p[1]), way: P2[] = left.splice(0, 1), end = dry(t);
  while (left.length) { const a = way[way.length - 1]!; left.sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1])); way.push(left.shift()!); }
  const n = way.length, head = soft(part(t, 0, .55));
  way.forEach(([x, y], i) => { const k = part(t, .04 + .5 * i / n, .5 + .5 * i / n); breath(g, x, y, 1.5 * out(k), 1.5 * out(k), '255,214,120', .8 * (1 - k)); });
  if (n > 1) { const s: P2[] = [[way[0]![0] - .8, way[0]![1] + .6]]; way.forEach((p, i) => { const q = way[i - 1]; if (q) { const dx = p[0] - q[0], dy = p[1] - q[1], o = i % 2 ? .16 : -.16; s.push([q[0] + dx / 2 - dy * o, q[1] + dy / 2 + dx * o]); } s.push(p); }); stroke(g, s, [.1, .42, .3, .44, .3, .4, .05], TONE.gold, head, end, 12, .8, 11); }
  way.forEach(([x, y], i) => {
    const t0 = .04 + .46 * i / n, k = part(t, t0, t0 + .34), e = part(t, t0 + .28, 1); if (k <= 0) return;
    const turn = (q: number): P2 => [x + Math.cos(-1.9 + q * 6.1) * .5 * (.8 + .25 * k), y + Math.sin(-1.9 + q * 6.1) * .5 * (.8 + .25 * k)];
    stroke(g, [0, .17, .34, .5, .67, .84, 1].map(turn), [.34, .26, .2, .26, .18, .1, .02], TONE.gold, out(k), e, 30 + i, .5, 8);
    flick(g, [x, y], i * 2.4, 6.2, 7, 1, TONE.gold, part(t, t0 + .1, t0 + .6), 50 + i, .1);
  });
}
/** Everything else: one dab of ink on each cell in the direction the character moves. */
function dab(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const n = b.cells.length, tone = b.id === '雨' ? TONE.water : b.id === '雪' ? (['#a9bcd6', '#e4ecf2', '#ffffff'] as Ink3) : TONE.ink, end = dry(t);
  b.cells.forEach(([x, y], i) => {
    const d = .3 * (b.id === '雨' ? (x * 7 + y * 3) % 5 / 5 : i / n), k = out(part(t, d, d + .3)), s = 9 + i;
    const way: P2[] = b.id === '雨' ? [[x + .62, y - .8], [x + .5, y], [x + .44, y + .9]] : b.id === '雪' ? [[x - .2, y + .5], [x + .3, y + .66], [x + .8, y + .5], [x + 1.2, y + .6]] : [[x - .05, y + .72], [x + .3, y + .4], [x + .72, y + .5], [x + 1.1, y + .2]];
    stroke(g, way, b.id === '雨' ? [.04, .2, .36] : [.3, .66, .5, .05], tone, k, end, s, .55, 9);
    flick(g, way[way.length - 1]!, b.id === '雨' ? -1.57 : -.5, 1.8, 4, .7, tone, part(t, d + .24, d + .66), s, .4);
  });
}
export function paintPower(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  if (!b.cells.length) return;
  (b.id === '火' ? fire : b.id === '水' ? water : b.id === '山' ? mountain : b.id === '明' ? light : dab)(g, b, clamp(t));
}
