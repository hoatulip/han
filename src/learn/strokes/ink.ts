// Geometry of the brush: turns a line of points into a swelling ink shape. Pure.
import { pathLength, resample, type Pt } from './grader';

/** Outline of a brush mark along `p`. Slow parts are thick, fast parts thin, the tail is pulled out. `base` is half the width. */
export function inkPath(p: readonly Pt[], base = 30, lifted = true): string {
  if (!p.length) return '';
  if (p.length < 2 || pathLength(p) < 6) { const [x, y] = p[0], r = base * 0.9; return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
  const q = resample(p, Math.max(8, Math.min(70, Math.round(pathLength(p) / 14)))), L: string[] = [], R: string[] = [], n = q.length;
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1);
    // Press in, settle, lift. The small ripple keeps the edge from looking like a vector line.
    const press = 0.62 + 0.38 * Math.min(1, t * 6), lift = lifted ? Math.min(1, 0.25 + (1 - t) * 5) : 1, ripple = 1 + 0.05 * Math.sin(i * 1.7) + 0.04 * Math.sin(i * 0.63 + 1);
    const w = base * press * lift * ripple, nx = (-(b[1] - a[1]) / d) * w, ny = ((b[0] - a[0]) / d) * w;
    L.push(`${(q[i][0] + nx).toFixed(1)} ${(q[i][1] + ny).toFixed(1)}`); R.push(`${(q[i][0] - nx).toFixed(1)} ${(q[i][1] - ny).toFixed(1)}`);
  }
  const r = base * 0.62;
  return `M${L[0]}L${L.slice(1).join('L')}L${R.reverse().join('L')}A${r} ${r} 0 0 1 ${L[0]}Z`;
}

export const lerpLine = (a: readonly Pt[], b: readonly Pt[], t: number, n = 40): Pt[] => {
  const A = resample(a, n), B = resample(b, n);
  return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t] as const);
};
export const linePath = (p: readonly Pt[]) => 'M' + p.map((q) => `${Math.round(q[0])} ${Math.round(q[1])}`).join('L');

/** A short arrow that runs beside nothing and along the stroke: the part of the median after the start dot, and its head. */
export function arrow(median: readonly Pt[]): { line: string; head: string } {
  const len = pathLength(median), n = 40, q = resample(median, n);
  const from = Math.min(n - 4, Math.ceil((62 / len) * n)), to = Math.max(from + 2, n - 1 - Math.ceil((26 / len) * n)), body = q.slice(from, to + 1);
  const a = body[Math.max(0, body.length - 4)], b = body[body.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, h = Math.min(44, Math.max(26, len * 0.16));
  const tip: Pt = [b[0] + ux * 22, b[1] + uy * 22];
  return { line: linePath(body), head: `M${tip[0] - ux * h - uy * h * 0.7} ${tip[1] - uy * h + ux * h * 0.7}L${tip[0]} ${tip[1]}L${tip[0] - ux * h + uy * h * 0.7} ${tip[1] - uy * h - ux * h * 0.7}` };
}
