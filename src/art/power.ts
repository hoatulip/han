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
function stroke(g: CanvasRenderingContext2D, way: P2[], w: number[], c: Ink3, head: number, tail: number, seed: number, wet = .55, hairs = 15, wash = false): void {
  if (head <= .02 || tail >= head) return;
  const n = 56, mid = sample(way, n), r = rng(seed);
  const nor = mid.map((_, i): P2 => { const a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(n - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const strand = (u: number, t0: number, t1: number, fat: number, col: string) => {
    const a = Math.max(t0, tail * (1 + .25 * Math.sin(u * 9 + seed))), b = Math.min(t1, head < 1 ? head - .1 * u * u - .09 * r() : 1), i0 = Math.max(0, Math.round(a * (n - 1))), i1 = Math.min(n - 1, Math.round(b * (n - 1))), ph = r() * 9;
    if (i1 - i0 < 2) return;
    const L: P2[] = [], R: P2[] = [], live = head < 1 && t1 >= head - .2;
    for (let i = i0; i <= i1; i++) {
      const t = i / (n - 1), q = (i - i0) / (i1 - i0), h = widthAt(w, t), body = Math.min(1, q * 6 + (a > 0 ? 0 : .7)) * (live ? Math.min(1, (1 - q) * 3.4) ** .7 : (1 - q) ** .55);
      const half = h * fat * body * (1 + .2 * Math.sin(t * 29 + ph)), o = u * h * (1 + .05 * Math.sin(t * 17 + ph)), [x, y] = mid[i]!, [nx, ny] = nor[i]!;
      L.push([x + nx * (o + half), y + ny * (o + half)]); R.push([x + nx * (o - half), y + ny * (o - half)]);
    }
    g.fillStyle = col; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]!); g.closePath(); g.fill();
  };
  strand(0, 0, wet + .16, 1, c[0]); strand(-.1, 0, wet + .06, .84, c[1]);
  for (let i = 0; i < hairs; i++) {
    const u = -.96 + 1.92 * (i + .5) / hairs + (r() - .5) * .06, e = 1 - .34 * r() - .18 * Math.abs(u) * r(), s = r() < .45 ? 0 : wet * (.3 + .7 * r()), q = r(), tone = wash ? (q < .1 ? c[2] : q < .34 || u > .7 ? c[0] : c[1]) : u < -.45 ? c[2] : u > .5 ? c[0] : q < .24 ? c[2] : c[1];
    strand(u, s, e, (1.1 + r() * .9) / hairs, tone);
  }
  if (!wash) { strand(-.5, .02, wet * .9, .12, c[2]); strand(-.2, .1, wet * 1.1, .05, c[2]); }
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

const SMOKE: Ink3 = ['rgba(43,37,58,.2)', 'rgba(74,66,92,.16)', 'rgba(150,140,160,.16)'];
/** Smoke: a few thin strokes that curl up and come apart, no two alike. */
function wisps(g: CanvasRenderingContext2D, x: number, w: number, y: number, k: number, seed: number): void {
  const r = rng(seed); for (let i = 0; i < 3; i++) { const X = x + w * (.1 + .38 * i + .12 * r()), H = 1 + 1.1 * r(), s = r() < .5 ? 1 : -1, d = .12 * i, up = -.5 * k; stroke(g, [[X, y + up], [X - .3 * s, y - H * .3 + up], [X + .32 * s, y - H * .58 + up], [X - .1 * s, y - H * .84 + up], [X + .5 * s, y - H + up]], [.05, .34, .5, .26, .02], SMOKE, out(part(k, d, d + .45)), part(k, .5, 1), seed + i, .5, 5, true); }
}
/** Fire: one gesture that runs low along the row, turns up at the end and comes back over itself as a wave does. A few tongues tear loose from it. */
function fire(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), w = x1 - x0, h = y1 - y0, end = dry(t), z = b.big ? 1.9 : 1, foot = y1 - .04;
  breath(g, x0 + w / 2, y0 + h / 2, w * .66, h * .8 + .5, '255,190,96', .6 * Math.sin(Math.PI * clamp(t * 1.05)));
  const turn = (k: number, c: Ink3, fat: number, d: number, sd: number) => {
    const way: P2[] = b.big ? [[x0 - .6, y1 - .3], [x0 + w * .4, y1 - .1 - k * .2], [x1 - .4, y1 - .6], [x1 + .3 - k * .3, y0 + h * .4], [x1 - 1.3, y0 - .5 + k * .5], [x0 + w * .4, y0 - .2 + k * .5], [x0 + w * .3, y0 + h * .5], [x0 + w * .55, y0 + h * .62]]
      : [[x0 - .9, foot - .05], [x0 + w * .22, foot - .42 - k * .1], [x0 + w * .55, foot - .3 - k * .12], [x1 - .5, foot - .42 - k * .1], [x1 + .3, foot - 1], [x1 + .2 - k * .1, foot - 1.9], [x1 + .75 - k * .2, foot - 2.7]];
    stroke(g, way, (b.big ? [.3, 1.1, 1.3, 1.25, 1, .7, .4, .04] : [.1, .5, .62, .76, .74, .46, .02]).map(v => v * fat), c, soft(part(t, d, .56 + d)), end, sd, .66, 17);
  };
  turn(0, TONE.fireA, 1.25, 0, 5);
  const n = b.big ? Math.round(w * .6) : Math.max(3, Math.round(w * .8));
  for (let layer = 0; layer < (b.big ? 3 : 2); layer++) for (let i = 0; i < n - layer; i++) {
    const r = rng(5 + i * 7 + layer * 101), x = x0 + (i + .4 + layer * .5 + (r() - .5) * .7) / n * w, born = .06 + (x - x0) / w * .3 + layer * .03, k = part(t, born, born + .28); if (k <= 0) continue;
    const H = [2.05, 1.5, .92][layer]! * (.5 + .8 * r()) * z * (b.big ? .8 : 1.15), sway = .12 * Math.sin(t * 9 + i), lean = -.62 * H, sw = i % 2 ? 1 : -1, c = [TONE.fireA, TONE.fireB, TONE.fireC][layer]!, W = z * (1 - layer * .2) * (.7 + .5 * r());
    stroke(g, [[x + .45, foot - .15], [x + .2 + .1 * sw * z, foot - H * .3], [x - .06 * sw * z + lean * .2, foot - H * .58], [x + .1 * sw * z + lean * .58 + sway, foot - H * .8], [x + lean + sway, foot - H]], [.3, .86, .6, .24, .02].map(v => v * W), c, out(k), part(t, .58 + born * .5, 1.02), 5 + i + layer * 40, .74, 9);
  }
  turn(.5, TONE.fireB, .72, .05, 6); turn(.8, TONE.fireC, .3, .09, 7);
  flick(g, [x0 + w * .6, y1 - 1.2 * z], -2.2, 1.6, 14, 2, TONE.fireB, part(t, .3, .95), 8, -.3);
  flick(g, [x1 - 1.5, y1 - 1.9 * z], 2.9, 1.4, 10, 1.5, TONE.fireC, part(t, .46, .95), 77, .2);
  wisps(g, x0 + w * .1, w * .8, y0 - .1 - (b.big ? .4 : .9), part(t, .46, 1), 90);
}
const INK = { deep: '30,66,110', blue: '52,112,148', teal: '86,160,172', pale: '150,204,208' };
const closed = (g: CanvasRenderingContext2D, q: P2[]): void => { const n = q.length; q.forEach((p, i) => { const e = q[(i + 1) % n]!, m: P2 = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2]; if (i) g.quadraticCurveTo(p[0], p[1], m[0], m[1]); else g.moveTo(m[0], m[1]); }); const e = q[1]!; g.quadraticCurveTo(q[0]![0], q[0]![1], (q[0]![0] + e[0]) / 2, (q[0]![1] + e[1]) / 2); g.closePath(); };
/** Slivers the wet brush jumped over: they stay bare paper. */
const bare = (g: CanvasRenderingContext2D, n: number, r: () => number, at: (u: number, v: number) => P2, l: number): void => { for (let i = 0; i < n; i++) { const [x, y] = at(r() * 2 - 1, r()), z = .03 + .05 * r(), L = l * (.4 + .9 * r()), b = (r() - .5) * .16; g.moveTo(x, y); g.quadraticCurveTo(x + z + b, y + L * .5, x + b * .4, y + L); g.quadraticCurveTo(x - z + b, y + L * .45, x, y); g.closePath(); } };
/** Ink let loose on wet paper: three thin washes, each with its own ragged edge, and pigment gathered here and there along the rim. */
function bloom(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, tones: string[], a: number, seed: number, holes = 0): void {
  if (a <= 0 || rx <= .02) return;
  tones.forEach((c, l) => {
    const r = rng(seed + l * 17), n = 22, z = 1 - l * .2, q: P2[] = Array.from({ length: n }, (_, i) => { const v = i / n * 6.283, d = z * (.78 + .16 * Math.sin(v * 3 + seed) + .3 * r() * (r() < .3 ? 1.5 : .6)); return [x + Math.cos(v) * rx * d + (l * .08 * rx), y + Math.sin(v) * ry * d]; });
    g.beginPath(); closed(g, q); bare(g, holes, r, (u, v) => [x + u * rx * .6 * z, y + (v - .5) * ry * z], ry * .5); g.fillStyle = `rgba(${c},${a * (.5 - l * .07)})`; g.fill('evenodd');
    if (!l) for (let i = 0; i < n; i += 2 + Math.floor(r() * 3)) { const A = q[i]!, B = q[(i + 1) % n]!, C = q[(i + 2) % n]!; g.beginPath(); g.moveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); g.quadraticCurveTo(B[0], B[1], (B[0] + C[0]) / 2, (B[1] + C[1]) / 2); g.lineWidth = .04 + .06 * r(); g.strokeStyle = `rgba(${tones[0]},${a * .55})`; g.stroke(); }
  });
}
/** A curtain of wet ink running down the paper: its sides wander, its lower edge comes in runs and drips of different length, and where it thins the paper shows. top dries first. */
function run(g: CanvasRenderingContext2D, x: number, w: number, y0: number, y1: number, tones: string[], a: number, seed: number, holes: number): void {
  if (a <= 0 || y1 - y0 < .05) return;
  const H = y1 - y0;
  tones.forEach((c, l) => {
    const r = rng(seed + l * 31), n = 9, W = w / 2 * (1 - l * .17), dx = (r() - .5) * w * .12, side = (s: number, t: number) => x + dx + s * W * (.72 + .2 * Math.sin(t * 5 + seed + l * 2 + s) + .16 * r() + .16 * t), q: P2[] = [];
    for (let i = 0; i <= n; i++) q.push([side(-1, i / n), y0 + H * .84 * i / n]);
    const m = Math.max(3, Math.round(w * 1.1)), lead = -.5 + r(); for (let i = 0; i < m; i++) { const u = -1 + 2 * (i + .2 + .6 * r()) / m, d = r() ** 3, z = W / m * (.3 + .5 * r()), low = y0 + H * .84 + Math.min(.7, H * .3) * Math.max(0, 1 - Math.abs(u - lead) * 1.1), X = x + dx + u * W; q.push([X - z, low - .12 * r()]); q.push([X - z * .3, low + .1 + .5 * d]); q.push([X, low + .16 + 1.1 * d]); q.push([X + z * .3, low + .1 + .5 * d]); q.push([X + z * 1.1, low - .2 * r()]); }
    for (let i = n; i >= 0; i--) q.push([side(1, i / n), y0 + H * .84 * i / n + (i ? 0 : .5 * r())]);
    for (let i = 3; i > 0; i--) q.push([x + dx + W * (i / 2 - 1) * .7, y0 - (i % 2 ? .1 : .9) * r() * Math.min(1, H)]);
    g.beginPath(); closed(g, q); bare(g, holes, r, (u, v) => [x + dx + u * W * .7, y0 + H * v * .7], Math.min(1.5, H * .3)); g.fillStyle = `rgba(${c},${a * (.46 - l * .05)})`; g.fill('evenodd');
  });
}
/** Splash: gouts thrown up and outward, each a wet blob on a thinning neck, then loose beads. */
function splash(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, n: number, k: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  const r = rng(seed), tones = [INK.blue, INK.teal, INK.deep];
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n * 2 - 1 + (r() - .5) * .3, H = h * (1 - .55 * u * u) * (.55 + .6 * r()), e = out(k), X = x + u * w * .45, tx = x + u * w * (.5 + .5 * e), ty = y - H * 4 * k * (1 - k) * .98 + .1, z = (.12 + .15 * r()) * (1 - k * .55), c = tones[i % 3]!, b = (.72 - .1 * (i % 3)) * (1 - k ** 3);
    g.fillStyle = `rgba(${c},${b})`; const root = z * (1.9 + 1.4 * r()) * (1 - .5 * k), bx = X + (tx - X) * .25, by = y + (ty - y) * .7;
    g.beginPath(); g.moveTo(X - root, y + .06); g.quadraticCurveTo(bx - z * .5, by, tx, ty); g.quadraticCurveTo(bx + z * .9, by + .1, X + root, y + .06); g.closePath(); g.fill();
    for (let j = 0; j < 3; j++) { const d = z * (.5 - .13 * j) * (.6 + .6 * r()), f = .18 + .3 * j, vx = tx + (tx - bx) * f, vy = ty + (ty - by) * f * (1 - k) + k * k * .5, tilt = Math.atan2(ty - by, tx - bx); g.beginPath(); g.ellipse(vx, vy, d * 1.5, d * .85, tilt, 0, 6.3); g.fill(); }
  }
}
/** Water: a bowl of wet ink emptied over the paper. It runs down in drips, meets the floor, throws itself up, and what is left spreads, pales and dries from the middle outward. */
function water(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, , x1, y1] = boxOf(b.cells), tall = b.cells.filter(c => b.cells.some(q => q[0] === c[0] && q[1] !== c[1])), cols = [...new Set((tall.length ? tall : b.cells).map(c => c[0]))].sort((p, q) => p - q), c = (cols[0]! + cols[cols.length - 1]!) / 2 + .5, top = Math.min(...b.cells.map(q => q[1])), h = y1 - top, w = x1 - x0, W = b.big ? w * 1.02 : 1.7;
  const fall = part(t, 0, .4) ** 1.5, gone = 1 - soft(part(t, .68, 1)), leave = soft(part(t, .38, .74)), wide = out(part(t, .34, .78)), y = y1 - .2;
  bloom(g, c, y, w * .66 * wide + .1, (b.big ? .95 : .62) * (.4 + .6 * wide), [INK.teal, INK.blue, INK.pale], .95 * gone * (wide > 0 ? 1 : 0), 31, 7);
  bloom(g, c - w * .26, y + .05, w * .3 * wide, .34 * wide, [INK.deep, INK.blue], .6 * gone, 35, 3); bloom(g, c + w * .3, y - .08, w * .24 * wide, .28 * wide, [INK.blue, INK.teal], .6 * gone, 38, 3);
  if (leave < 1) {
    const head = top - .9 + (h + .8) * fall, tail = top - .9 + (h + .7) * leave, a = 1 - part(t, .56, .76);
    if (b.big) { run(g, c - w * .24, w * .56, tail - .2, head - .5, [INK.blue, INK.teal, INK.deep], a, 61, 9); run(g, c + w * .27, w * .5, tail + .1, head - 1.1 + fall, [INK.teal, INK.blue, INK.pale], a, 65, 8); }
    run(g, c, W * (b.big ? .6 : 1), tail, head, [INK.blue, INK.teal, INK.deep], a, 41, b.big ? 9 : 6);
  }
  splash(g, c, y1 - .15, b.big ? w * .8 : w * .55, b.big ? h * .8 : 1.9, b.big ? 11 : 8, part(t, .36, .74), 71);
  if (b.big) splash(g, c + w * .1, y1 - .3, w * .6, h * .5, 6, part(t, .44, .82), 77);
}
/** Mountain: wet strokes lie flat along the ground, then heave. What you wrote becomes the ridge line, its dry edge the rock face; it stands, and goes back into mist. */
function mountain(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), w = x1 - x0, h = y1 - y0, gone = part(t, .66, 1), shape: P2[] = [[-1, 0], [-.76, .2], [-.56, .5], [-.4, .52], [-.16, .94], [.02, 1], [.2, .66], [.4, .6], [.64, .24], [1, 0]];
  const ridge = (cx: number, half: number, H: number, d: number, tone: Ink3, sd: number, fat: number, flip: number) => {
    const wet = out(part(t, d, d + .2)), k = back(part(t, d + .1, d + .4)), r = rng(sd); if (wet <= 0) return;
    const up = (v: number) => y1 - .1 - H * Math.max(.02, k) * v, pts = shape.map(([u, v]): P2 => [cx + u * flip * half, up(v * (1 + (v > .1 && v < .95 ? (r() - .5) * .22 : 0)))]); if (flip < 0) pts.reverse();
    // the body: a wash under the line, thinning to nothing at the foot
    if (k > .05) { const q = g.createLinearGradient(0, up(1), 0, y1); q.addColorStop(0, tone[1]); q.addColorStop(.55 - gone * .4, tone[1]); q.addColorStop(1 - gone * .5, 'rgba(226,230,214,0)'); g.globalAlpha = .9 * (1 - gone); g.fillStyle = q; g.beginPath(); sample(pts, 40).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineTo(pts[pts.length - 1]![0], y1); g.lineTo(pts[0]![0], y1); g.closePath(); g.fill(); g.globalAlpha = 1; }
    // rock: dry strokes dragged down from the ridge, heavier on the side away from the light
    const n = Math.round(7 * fat + 4); for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = sample(pts, 40)[Math.round(u * 39)]!, l = (y1 - p[1]) * (.45 + .4 * r()), s = (u - .45) * half * .7; stroke(g, [[p[0], p[1] + .04], [p[0] + s * .3 + (r() - .5) * .16, p[1] + l * .4], [p[0] + s * .55, p[1] + l]], [.1, (.24 + .3 * u) * fat, .03], u > .42 ? [tone[0], tone[0], tone[1]] : [tone[1], tone[2], tone[2]], out(part(t, d + .2 + u * .08, d + .44 + u * .08)), part(t, .6 + .2 * r(), .98), sd + i, .28, 7, true); }
    stroke(g, pts, [.14, .34, .3, .46, .34, .5, .3, .42, .3, .06].map(v => v * fat), [tone[0], tone[0], tone[1]], wet, part(t, .64, 1), sd + 50, .8, 11, true);
  };
  const far: Ink3 = ['#5f8792', '#8fb1b0', '#d5e0cf'], mid: Ink3 = ['#345a68', '#5f8f8a', '#b7cfae'], near: Ink3 = ['#18283c', '#3d6468', '#8fb49a'];
  if (b.big) { ridge(x0 + w * .2, w * .36, h * .7, .2, far, 71, .8, 1); ridge(x1 - w * .2, w * .36, h * .82, .26, far, 72, .8, -1); ridge(x0 + w * .5, w * .42, h * 1.12, .06, mid, 73, 1.25, 1); ridge(x0 + w * .14, w * .3, h * .4, .16, near, 74, .9, -1); ridge(x1 - w * .16, w * .32, h * .44, .12, near, 75, .9, 1); }
  else { ridge(x1 - w * .2, w * .36, h * .62, .14, mid, 76, .8, -1); ridge(x0 + w * .46, w * .56, h * 1.08, 0, near, 77, 1.1, 1); }
  flick(g, [x0 + w / 2, y1 - .2], -Math.PI / 2, 2.6, 16, 1.9, near, part(t, .12, .74), 23, 1.3);
  for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, k = part(t, .26 + .03 * i, 1); breath(g, x0 + w / 2 + s * w * (.08 * i + .1 * k), y1 - .1 - (h * .5 * gone) * ((i % 3) / 2), 1.1 + w * .1 * gone, .4 + h * .2 * gone, '240,240,226', .9 * Math.sin(Math.PI * Math.min(1, k * 1.02))); }
}
/** Light: the stroke of the title page. One loaded sweep of gold goes across the board; every 日 and 月 it passes wakes, and it dries in a tail of sparks. */
function light(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const pts = b.cells.map(([x, y]): P2 => [x + .5, y + .5]).sort((p, q) => p[0] - q[0]), end = part(t, .6, 1), head = soft(part(t, 0, .56)), my = pts.reduce((s, p) => s + p[1], 0) / pts.length, xa = pts[0]![0], xb = pts[pts.length - 1]![0], span = Math.max(1, xb - xa);
  // one line in the spirit of all the cells, never through each in turn
  const lean = pts.length > 1 ? pts.reduce((s, p) => s + (p[0] - (xa + xb) / 2) * (p[1] - my), 0) / Math.max(1, pts.reduce((s, p) => s + (p[0] - (xa + xb) / 2) ** 2, 0)) : -.3, y = (u: number, d: number) => my + (u - .5) * span * clamp(lean, -.7, .7) + d, A = Math.min(1.25, .5 + span * .14);
  const way: P2[] = [[xa - 1.1, y(0, A * .7)], [xa + span * .14, y(.14, A)], [xa + span * .38, y(.38, .1)], [xa + span * .62, y(.62, -A * .72)], [xa + span * .86, y(.86, -A * .3)], [xb + .9, y(1, -A * 1.15)], [xb + 1.3, y(1, -A * 1.7)]], W = Math.min(1.5, .8 + span * .12);
  const mid = sample(way, 12), lit = Math.round(head * 11); mid.forEach((p, i) => { if (i <= lit) breath(g, p[0], p[1], 1.9, 1.5, '255,205,110', .42 * (1 - end)); });
  pts.forEach(([x, yy]) => { const k = part(t, .06 + .42 * (x - xa) / span, .5 + .42 * (x - xa) / span); breath(g, x, yy, .5 + 1.3 * out(k), .5 + 1.3 * out(k), '255,232,160', k > 0 ? .95 * (1 - k) : 0); });
  stroke(g, way, [.3, .92, .7, 1, .78, .44, .03].map(v => v * W), TONE.gold, head, end, 12, .5, 26);
  stroke(g, way.map(([a, q]): P2 => [a, q - .1 * W]), [.05, .3, .22, .34, .2, .1, .01].map(v => v * W), ['#ffe9a8', '#fffbe6', '#ffffff'], head, Math.max(end, 0), 13, .6, 7);
  pts.forEach(([x, yy], i) => { const at = .06 + .42 * (x - xa) / span; flick(g, [x, yy], i * 2.4, 6.2, 9, 1.15, TONE.gold, part(t, at + .06, at + .6), 50 + i, .1); });
  const tip = way[5]!; flick(g, tip, -1.1, 1.1, 18, 2, TONE.gold, part(t, .46, 1), 90, .3);
}
/** Rain: ink gathers above and bleeds downward, then long thin strokes come in gusts, each gust with its own slant, and every stroke ends where it falls, in a ring. */
function rain(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const [x0, y0, x1, y1] = boxOf(b.cells), w = x1 - x0, h = y1 - y0, r = rng(61), a = soft(part(t, 0, .2)) * (1 - soft(part(t, .62, .96)));
  breath(g, x0 + w / 2, y0 + h / 2, w * .75, h * .8, '58,84,120', .26 * Math.sin(Math.PI * clamp(t * 1.02)));
  const sag = out(part(t, .02, .6)); [[.1, .46, 1.5], [.5, .6, 2.2], [.88, .44, 1.2]].forEach(([u, q, d], i) => { run(g, x0 + w * u!, w * q!, y0 - 1.3 - .2 * (i % 2), y0 - .7 + d! * .55 * sag, ['37,48,78', INK.deep, '91,118,156'], a * .9, 81 + i, 3); });
  bloom(g, x0 + w * .3, y0 - .95, w * .42, .55, ['22,30,54', '37,48,78', INK.deep], a * .9, 91, 3); bloom(g, x0 + w * .78, y0 - .8, w * .34, .45, ['37,48,78', INK.deep, '91,118,156'], a * .9, 95, 3);
  const n = Math.round(20 + w * 5), goal: P2[] = b.cells.map(([x, y]) => [x + .5, y + .62]);
  for (let i = 0; i < n; i++) {
    const gust = i % 3, sl = [-.3, -.46, -.2][gust]!, d = [.14, .28, .44][gust]! + r() * .1, near = r(), end = i < goal.length ? goal[i]! : [x0 + r() * (w + .4), y0 + .4 + r() * (h - .5)] as P2, k = part(t, d, d + .32), L = 2.8 + 2.4 * near, fat = .025 + .05 * near, tone = near > .6 ? INK.deep : near > .3 ? INK.blue : INK.teal;
    if (k > 0 && k < 1) { const fly = end[1] - y0 + 1.2 + L, ya = y0 - 1.2 + fly * k, lo = Math.min(end[1], ya), up = Math.max(y0 - 1, ya - L); if (lo > up) { const X = (q: number) => end[0] + sl * (q - end[1]), m = lo - (lo - up) * .25, bow = .05 * (r() - .5); g.fillStyle = `rgba(${tone},.85)`; g.beginPath(); g.moveTo(X(up), up); g.quadraticCurveTo(X(m) - fat + bow, m, X(lo), lo); g.quadraticCurveTo(X(m) + fat + bow, m, X(up), up); g.fill(); } else r(); }
    const q = part(t, d + .24, d + .56); if (q <= 0 || q >= 1) continue;
    const z = (.25 + .4 * near) * out(q); g.strokeStyle = `rgba(${tone},${(1 - q) * .85})`; g.lineWidth = .09 * (1 - q) + .015; g.beginPath(); g.ellipse(end[0], end[1], z, z * .36, 0, .3 + near, 5.6 + near); g.stroke(); if (near > .45) { g.beginPath(); g.ellipse(end[0], end[1], z * .5, z * .18, 0, 2, 7); g.stroke(); flick(g, end, -1.57, 1.8, 3, .6, TONE.deep, q, 300 + i, .5); }
  }
}
/** Everything else: one dab of ink on each cell in the direction the character moves. */
function dab(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  const n = b.cells.length, tone = b.id === '雪' ? (['#a9bcd6', '#e4ecf2', '#ffffff'] as Ink3) : TONE.ink, end = dry(t);
  b.cells.forEach(([x, y], i) => {
    const d = .3 * i / n, k = out(part(t, d, d + .3)), s = 9 + i;
    const way: P2[] = b.id === '雪' ? [[x - .2, y + .5], [x + .3, y + .66], [x + .8, y + .5], [x + 1.2, y + .6]] : [[x - .05, y + .72], [x + .3, y + .4], [x + .72, y + .5], [x + 1.1, y + .2]];
    stroke(g, way, [.3, .66, .5, .05], tone, k, end, s, .55, 9);
    flick(g, way[way.length - 1]!, -.5, 1.8, 4, .7, tone, part(t, d + .24, d + .66), s, .4);
  });
}
export function paintPower(g: CanvasRenderingContext2D, b: Blast, t: number): void {
  if (!b.cells.length) return;
  (b.id === '火' ? fire : b.id === '水' ? water : b.id === '山' ? mountain : b.id === '明' ? light : b.id === '雨' ? rain : dab)(g, b, clamp(t));
}
