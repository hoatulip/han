// Judges one handwritten stroke against the real one. Pure: no DOM, no clock, no randomness.
// Space: 0..1024 in x and y, y down (the same box the outlines use).
// The aim is a fair teacher: natural wobble passes, and a miss gets the one reason that helps most.

export type Pt = readonly [number, number];
export type StrokeReason =
  | 'ok'
  | 'short'      // a tap, or only part of the stroke
  | 'long'       // several strokes joined in one
  | 'direction'  // right line, drawn backwards
  | 'order'      // this is a later stroke
  | 'repeat'     // this stroke is already written
  | 'start'      // right movement, started in the wrong place
  | 'place'      // right movement, wrong place altogether
  | 'corner'     // the stroke turns here and the line does not
  | 'shape';     // a different line, or a scribble
export interface StrokeGrade {
  ok: boolean;
  reason: StrokeReason;
  /** 0 to 1. How close it was, for ink quality and stars. */
  score: number;
  /** For 'order' and 'repeat': index of the stroke that was drawn. */
  matched?: number;
  /** Accepted, but the small hook at the end was left out. */
  missedHook?: boolean;
  /** For 'long': it ran out through the side of its box. */
  crossed?: boolean;
}
export interface GradeOpts {
  /** Every median of the character, in order, so a stroke out of order can be named. */
  all?: readonly (readonly Pt[])[];
  /** Index of the expected stroke in `all`. */
  index?: number;
  /** 1 when a guide is visible. Larger forgives position (not direction or order) when writing from memory. */
  leniency?: number;
}

const N = 32;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const pathLength = (p: readonly Pt[]) => { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; };

export function resample(p: readonly Pt[], n = N): Pt[] {
  const total = pathLength(p);
  if (!p.length) return [];
  if (total === 0) return Array.from({ length: n }, () => p[0]);
  const out: Pt[] = [p[0]]; const step = total / (n - 1);
  let acc = 0, next = step;
  for (let i = 1; i < p.length && out.length < n - 1; i++) {
    const d = dist(p[i - 1], p[i]);
    while (d > 0 && acc + d >= next && out.length < n - 1) {
      const k = (next - acc) / d;
      out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]);
      next += step;
    }
    acc += d;
  }
  while (out.length < n) out.push(p[p.length - 1]);
  return out;
}

/** Moving average that keeps both ends. Takes out finger tremor before shape is judged. */
function smooth(p: Pt[], r = 2): Pt[] {
  return p.map((_, i) => {
    const k = Math.min(r, i, p.length - 1 - i);
    let x = 0, y = 0;
    for (let j = i - k; j <= i + k; j++) { x += p[j][0]; y += p[j][1]; }
    return [x / (2 * k + 1), y / (2 * k + 1)];
  });
}

/** How far the raw line strays from its smoothed self. Tremor is a few units; scrubbing back and forth is tens. */
function roughness(raw: readonly Pt[], line: Pt[]): number {
  let sum = 0;
  for (const p of raw) {
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
      best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
    }
    sum += best;
  }
  return sum / raw.length;
}

const unit = (a: Pt, b: Pt): Pt => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const tangents = (p: Pt[]): Pt[] => p.map((_, i) => unit(p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]));
const centre = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];

/** Elastic match in order, so pausing or cutting a corner does not count as a different shape. */
function align(a: Pt[], b: Pt[]): { mean: number; cos: number; /** for each point of b, the first and last point of a it was matched with */ at: [number, number][] } {
  const n = a.length, m = b.length, W = Math.ceil(n * 0.3);
  const cost = new Float64Array(n * m).fill(Infinity), from = new Uint8Array(n * m);
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - W); j <= Math.min(m - 1, i + W); j++) {
    const d = dist(a[i], b[j]);
    if (!i && !j) { cost[0] = d; continue; }
    const dg = i && j ? cost[(i - 1) * m + j - 1] : Infinity, up = i ? cost[(i - 1) * m + j] : Infinity, lf = j ? cost[i * m + j - 1] : Infinity;
    const best = Math.min(dg, up, lf);
    cost[i * m + j] = best + d; from[i * m + j] = best === dg ? 0 : best === up ? 1 : 2;
  }
  const ta = tangents(a), tb = tangents(b);
  const at = b.map((): [number, number] => [n, -1]);
  let i = n - 1, j = m - 1, k = 0, sum = 0, cos = 0;
  for (;;) {
    at[j] = [Math.min(at[j][0], i), Math.max(at[j][1], i)];
    sum += dist(a[i], b[j]); cos += ta[i][0] * tb[j][0] + ta[i][1] * tb[j][1]; k++;
    if (!i && !j) break;
    const f = from[i * m + j];
    if (f === 0) { i--; j--; } else if (f === 1) i--; else j--;
  }
  return { mean: sum / k, cos: cos / k, at };
}

/** Index in the median where a closing hook starts, or -1. */
export function hookStart(m: readonly Pt[]): number {
  const total = pathLength(m);
  if (total < 260) return -1;
  // The sharpest turn in the last third, judged by the heading well before it and the heading from it to the end.
  let tail = 0, at = -1, best = 0.35;
  for (let i = m.length - 2; i > 0; i--) {
    tail += dist(m[i], m[i + 1]);
    if (tail > total * 0.3) break;
    if (tail < 35) continue;
    let k = i, back = 0;
    while (k > 0 && back < total * 0.18) { back += dist(m[k], m[k - 1]); k--; }
    const before = unit(m[k], m[i]), after = unit(m[i], m[m.length - 1]);
    const cos = before[0] * after[0] + before[1] * after[1];
    if (cos < best) { best = cos; at = i; }
  }
  if (at < 0) return -1;
  // A sweep down to the left never ends in a hook; the turn there is an artefact of how the data was traced.
  const body = resample(m.slice(0, at + 1), 20), leg = unit(body[11], body[19]);
  const deg = (v: Pt) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
  const ang = deg(leg), far = m.slice(at).reduce((a, b) => (b[0] > a[0] ? b : a)), tip = deg(unit(far, m[m.length - 1]));
  // A short straight drop after a level line is the side of a flat box (the top of 中), not a hook.
  return ang > 118 || ang < -150 || (Math.abs(ang) < 30 && tip > 65 && tip < 121) ? -1 : at;
}

/** How far b lies to the side of the straight line from a to c. The sign says which side. */
const aside = (a: Pt, b: Pt, c: Pt) => { const u = unit(a, c); return (b[0] - a[0]) * u[1] - (b[1] - a[1]) * u[0]; };
export interface Turn { /** places along the stroke, 0 to 1: the end before, the turn itself, the end after */ from: number; at: number; to: number; /** how far the turn stands off the short cut, with its side */ bow: number }
/** The places where a stroke turns sharply: the corner of 日, the bend of 心. A closing hook is not one of them, nor is the bow of a sweep. */
export function turnsOf(median: readonly Pt[]): Turn[] {
  const h = hookStart(median), total = pathLength(median) || 1, body = h > 0 ? median.slice(0, h + 1) : median, m = resample(body, 48), part = pathLength(body) / total;
  const cuts = [0], need = Math.max(45, pathLength(body) * 0.11);
  const split = (a: number, b: number) => {
    let far = -1, d = 0;
    for (let i = a + 1; i < b; i++) { const e = Math.abs(aside(m[a], m[i], m[b])); if (e > d) { d = e; far = i; } }
    if (far > 0 && d > need) { split(a, far); cuts.push(far); split(far, b); }
  };
  split(0, 47); cuts.push(47);
  return cuts.slice(1, -1).map((v, i) => ({ from: (cuts[i] / 47) * part, at: (v / 47) * part, to: (cuts[i + 2] / 47) * part, bow: aside(m[cuts[i]], m[v], m[cuts[i + 2]]), v, a: cuts[i], b: cuts[i + 2] }))
    .filter(({ bow, v, a, b }) => {
      if (Math.abs(bow) < 80) return false; // the curl of a dot is no corner
      // A sweep that bows a little may be written straight. A corner may not, and neither may the bend of 心, which runs on to the right.
      const p = unit(m[a], m[v]), q = unit(m[v], m[b]), turn = (Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1]))) * 180) / Math.PI;
      return turn >= (m[47][0] > m[0][0] ? 50 : 60);
    }).map(({ from, at, to, bow }) => ({ from, at, to, bow }));
}
/** A quarter of a circle stands off its short cut by 0.41 of what a sharp corner does. Round is fine, straight is not. */
const TURNED = 0.34;
/** True when the line goes straight where the stroke turns. Does not depend on leniency: a corner is part of the character. */
function cutsCorner(user: Pt[], median: readonly Pt[]): boolean {
  const turns = turnsOf(median); if (!turns.length) return false;
  const m = resample(median), cu = centre(user), cm = centre(m), { at } = align(user.map((q) => [q[0] - cu[0] + cm[0], q[1] - cu[1] + cm[1]] as const), m);
  const place = (t: number, last: boolean) => at[Math.round(t * (N - 1))][last ? 1 : 0];
  return turns.some((t) => {
    const a = t.from === 0 ? 0 : place(t.from, false), b = t.to > 0.999 ? N - 1 : place(t.to, true), side = Math.sign(t.bow);
    let off = 0; for (let i = a + 1; i < b; i++) off = Math.max(off, aside(user[a], user[i], user[b]) * side);
    return off < Math.abs(t.bow) * TURNED;
  });
}

/** The sides around an inner horizontal, as x at the height of that stroke. */
export interface Frame { left: number; right: number }
/** Where a stroke passes a given height on its way down, and how tall that side is. A side that stops just short still counts. */
function sideAt(m: readonly Pt[], y: number): { x: number; tall: number } | undefined {
  for (let i = 1; i < m.length; i++) {
    const from = i; while (i < m.length && m[i][1] - m[i - 1][1] > Math.abs(m[i][0] - m[i - 1][0])) i++;
    if (i === from) continue;
    const run = m.slice(from - 1, i), end = run[run.length - 1], tall = end[1] - run[0][1];
    if (y < run[0][1] || y > end[1] + 60) continue;
    const k = run.findIndex((p) => p[1] >= y); if (k < 1) return { x: (k ? end : run[0])[0], tall };
    return { x: run[k - 1][0] + ((run[k][0] - run[k - 1][0]) * (y - run[k - 1][1])) / (run[k][1] - run[k - 1][1]), tall };
  }
  return undefined;
}
/** The centre line stops about half a brush width short of a side it touches. */
const NEAR = 50;
/** A level stroke that belongs to a box (日 目 月 田 雪): one earlier stroke makes the top and the right side, another often the left.
 *  How far such a stroke reaches is a matter of style, in print and by hand, as long as it stays inside.
 *  A part standing free in a frame (玉 in 国, the small box in 回) is not one of these: it has to stop short of the frame. */
export function frameOf(all: readonly (readonly Pt[])[], index: number): Frame | undefined {
  const m = all[index]; if (!m || m.length < 2) return undefined;
  const a = m[0], b = m[m.length - 1], w = b[0] - a[0], mid = (a[1] + b[1]) / 2;
  if (w < 60 || Math.abs(b[1] - a[1]) > w * 0.3 || m.some((p) => p[0] < a[0] - 20 || p[0] > b[0] + 20 || Math.abs(p[1] - mid) > w * 0.35)) return undefined;
  let best: Frame | undefined, joins = false;
  for (const roof of all.slice(0, index)) {
    const side = sideAt(roof, b[1]);
    if (!side || side.x < (a[0] + b[0]) / 2 || roof[0][1] >= a[1] || roof[0][0] > a[0] + 70 || side.tall < (side.x - roof[0][0]) * 0.38) continue;
    let left = Infinity;
    for (const post of all.slice(0, index)) { const p = post !== roof && dist(post[0], roof[0]) < 150 ? sideAt(post, a[1]) : undefined; if (p && p.x < left) left = p.x; }
    // The nearest side counts: for the small box in 回 that is its own.
    if (best && side.x >= best.right) continue;
    // It belongs to the box when the model itself starts at the near side, or when the grid of 田 holds it: an upright from roof to floor.
    const grid = all.some((v) => { const on = v === roof || v === m ? undefined : sideAt(v, mid); return on && on.x > a[0] + w * 0.2 && on.x < b[0] - w * 0.2 && v[0][1] - roof[0][1] < side.tall * 0.25 && v[v.length - 1][1] - v[0][1] > side.tall * 0.6; });
    joins = left < Infinity ? a[0] - left <= NEAR || grid : side.x - b[0] <= NEAR * 2;
    best = { left: Math.min(left, a[0]), right: side.x };
  }
  return best && joins && best.right > b[0] ? best : undefined;
}

/** The stroke as long as this hand made it, but never shorter than the model and never beyond the sides. */
function reach(m: readonly Pt[], f: Frame, user: readonly Pt[]): readonly Pt[] {
  const a = m[0][0], b = m[m.length - 1][0], clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const s = clamp(user[0][0], f.left, a), e = clamp(user[user.length - 1][0], b, f.right);
  return s === a && e === b ? m : m.map((p) => [s + ((p[0] - a) * (e - s)) / (b - a), p[1]] as const);
}
/** Touching a side, or running a little over it, is fine. This much beyond its middle is clearly through it. */
const THROUGH = 85;

interface Fit { pos: number; shape: number; cos: number; start: number; end: number; err: number }

const FAR: Fit = { pos: Infinity, shape: Infinity, cos: Infinity, start: Infinity, end: Infinity, err: Infinity };
/** `limit` skips the slow part when the ends alone already rule the stroke out. */
function fit(user: Pt[], median: readonly Pt[], leniency: number, limit = Infinity): Fit {
  const m = resample(median), len = pathLength(median);
  if (limit < Infinity) { const tol = (130 + len * 0.13) * leniency * limit; if (dist(user[0], m[0]) > tol || dist(user[N - 1], m[N - 1]) > tol * 1.25) return FAR; }
  const cu = centre(user), cm = centre(m);
  const spread = (p: Pt[], c: Pt) => Math.sqrt(p.reduce((s, q) => s + (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2, 0) / p.length) || 1;
  const k = Math.min(1.7, Math.max(0.6, spread(m, cm) / spread(user, cu)));
  const moved: Pt[] = user.map((q) => [(q[0] - cu[0]) * k + cm[0], (q[1] - cu[1]) * k + cm[1]]);
  const shape = align(moved, m), place = align(user, m);
  const start = dist(user[0], m[0]), end = dist(user[N - 1], m[N - 1]);
  // Tolerances grow with the stroke, but slowly: a long stroke is easier to aim than it is long.
  const tolPos = (70 + len * 0.09) * leniency, tolShape = 26 + len * 0.075;
  const tolStart = (130 + len * 0.13) * leniency;
  const cosNeed = len < 260 ? 0.45 : 0.62;
  const err = Math.max(place.mean / tolPos, shape.mean / tolShape, start / tolStart, end / (tolStart * 1.25), (1 - shape.cos) / (1 - cosNeed));
  return { pos: place.mean / tolPos, shape: shape.mean / tolShape, cos: (1 - shape.cos) / (1 - cosNeed), start: start / tolStart, end: end / (tolStart * 1.25), err };
}

/** Best fit over the full stroke and, when it ends in a hook, the stroke without it. */
function bestFit(user: Pt[], median: readonly Pt[], leniency: number, limit = Infinity): Fit & { noHook: boolean } {
  const full = { ...fit(user, median, leniency, limit), noHook: false };
  const h = hookStart(median);
  if (h < 0) return full;
  const cut = { ...fit(user, median.slice(0, h + 1), leniency, limit), noHook: true };
  return cut.err < full.err * 0.9 ? cut : full;
}

export function gradeStroke(points: readonly Pt[], median: readonly Pt[], opts: GradeOpts = {}): StrokeGrade {
  const leniency = opts.leniency ?? 1, all = opts.all ?? [median], index = opts.index ?? 0;
  const clean = points.filter((p, i) => Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!i || p[0] !== points[i - 1]?.[0] || p[1] !== points[i - 1]?.[1]));
  const no = (reason: StrokeReason, score = 0, matched?: number): StrokeGrade => ({ ok: false, reason, score, matched });
  if (clean.length < 2) return no('short');
  // Light smoothing only for quick strokes with few corners of their own; resampling evens out speed.
  const user = smooth(resample(clean));
  const len = pathLength(user), want = pathLength(median);
  const span = Math.max(...user.map((p) => dist(p, user[0])));
  if (len < 28 || span < 24) return no('short');

  // Length in steps of 30 units or more, so tremor does not count but scrubbing along the line does.
  const steps = clean.reduce<Pt[]>((o, p) => (!o.length || dist(o[o.length - 1], p) >= 30 ? [...o, p] : o), []);
  const rough = roughness(clean, user) > 24 + len * 0.02 || pathLength(steps) > len * 1.5 + 90;
  const fits = (m: readonly Pt[], f: Fit) => { const w = pathLength(m), r = len / w; return !rough && f.err <= 1 && r >= (w < 200 ? 0.35 : 0.5) && r <= (w < 200 ? 2 : 1.5); };
  let mine = bestFit(user, median, leniency), passes = fits(median, mine);
  // Inside a box the stroke may run on to the far side, but not out through it.
  const frame = rough ? undefined : frameOf(all, index);
  if (frame) {
    const longer = passes ? median : reach(median, frame, user), f = longer === median ? mine : bestFit(user, longer, leniency);
    if (passes || fits(longer, f)) {
      const xs = user.map((p) => p[0]), over = Math.max(Math.max(...xs) - frame.right, frame.left - Math.min(...xs));
      mine = f; passes = true;
      if (over > THROUGH) return { ...no('long'), crossed: true };
    }
  }
  const score = Math.max(0, Math.min(1, 1.15 - mine.err * 0.65));
  const straight = !rough && cutsCorner(user, median);
  if (passes && straight) return no('corner', score * 0.5);
  const ratio = len / want;

  // Is it clearly another stroke of this character?
  let other = -1, otherErr = Infinity;
  all.forEach((m, j) => {
    if (j === index) return;
    const box = frameOf(all, j), line = box ? reach(m, box, user) : m, r = len / pathLength(line);
    if (r < 0.55 || r > 1.6) return;
    const f = bestFit(user, line, 1, 0.8).err;
    if (f < otherErr) { otherErr = f; other = j; }
  });
  if (rough) return no('shape', 0);
  const clearlyOther = otherErr <= 0.8 && (passes ? otherErr < mine.err * 0.55 && mine.err > 0.55 : true);
  if (clearlyOther) return no(other > index ? 'order' : 'repeat', score, other);
  if (passes) return { ok: true, reason: 'ok', score, missedHook: mine.noHook || undefined };

  // The beginning of a later stroke counts as that stroke: the left peak of 山 drawn before the middle one.
  if (mine.start > 0.9 || mine.pos > 1) for (let j = index + 1; j < all.length; j++) {
    const t = turnsOf(all[j])[0]; if (!t) continue;
    const leg = resample(all[j], 48).slice(0, Math.round(t.at * 47) + 1), r = len / pathLength(leg);
    if (r > 0.6 && r < 1.5 && bestFit(user, leg, 1, 0.9).err <= 0.8) return no('order', score, j);
  }

  const back = bestFit([...user].reverse(), median, leniency);
  if (back.err <= 1.1 && ratio >= 0.45 && ratio <= 1.8) return no('direction', score);
  if (straight && mine.start <= 1 && ratio > 0.4 && mine.end <= 1.6) return no('corner', score * 0.5);
  if (ratio > 1.5 && mine.start <= 1) return no(joined(user, all, index) ? 'long' : 'shape', score);
  const moves = mine.shape <= 1.1 && mine.cos <= 1.1;
  if (moves && ratio < 0.5) return no('short', score);
  if (moves) return no(mine.start > 1 && mine.end <= 1 ? 'start' : 'place', score);
  if (ratio < 0.4 && mine.start <= 1) return no('short', score);
  return no('shape', score);
}

/** Did the finger run through this stroke and the next one or two without lifting? */
function joined(user: Pt[], all: readonly (readonly Pt[])[], index: number): boolean {
  let path: Pt[] = [...(all[index] ?? [])];
  for (let k = index + 1; k < Math.min(all.length, index + 4); k++) {
    path = [...path, ...all[k]];
    const m = resample(path);
    if (align(user, m).mean < 110) return true;
  }
  return false;
}

export type Dir = 'right' | 'down' | 'downLeft' | 'downRight' | 'upRight';
const DIRS: Dir[] = ['right', 'downRight', 'down', 'downLeft', 'downLeft', 'downLeft', 'upRight', 'upRight'];

/** The main movements of a stroke in order, for feedback in words. A closing hook is left out and flagged. */
export function describeStroke(median: readonly Pt[]): { dirs: Dir[]; hook: boolean } {
  const h = hookStart(median);
  const m = smooth(resample(h > 0 ? median.slice(0, h + 1) : median, 24), 1), len = pathLength(m);
  // Split at the sharpest corners, then name each leg by its overall heading.
  const cuts = [0];
  const split = (a: number, b: number) => {
    let far = -1, d = 0; const u = unit(m[a], m[b]);
    for (let i = a + 1; i < b; i++) { const e = Math.abs((m[i][0] - m[a][0]) * u[1] - (m[i][1] - m[a][1]) * u[0]); if (e > d) { d = e; far = i; } }
    if (far > 0 && d > Math.max(60, len * 0.16)) { split(a, far); cuts.push(far); split(far, b); }
  };
  split(0, m.length - 1); cuts.push(m.length - 1);
  const dirs: Dir[] = [];
  for (let i = 1; i < cuts.length; i++) {
    const a = m[cuts[i - 1]], b = m[cuts[i]];
    if (dist(a, b) < len * 0.12) continue;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    // Near-level and near-upright strokes are named as such: printed horizontals lean up by a few degrees.
    // No stroke runs plainly left or plainly up, so those become the sweep and the flick they really are.
    const d: Dir = Math.abs(ang) < 22 ? 'right' : Math.abs(ang - 90) < 18 ? 'down' : Math.abs(ang) > 157 ? 'downLeft' : ang < -22 && ang > -112 ? 'upRight' : DIRS[(Math.round(ang / 45) + 8) % 8];
    if (dirs[dirs.length - 1] !== d) dirs.push(d);
  }
  return { dirs, hook: h > 0 };
}
