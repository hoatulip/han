// The old forms of a character, painted live from the linguist's lines: knife cuts in bone, then even ink lines on silk.
import type { JSX } from 'preact';
import { old } from './old';
type Pt = [number, number];
const N = 48;
/** M L Q Z, absolute, as N points at even distance. Corners stay sharp enough at this density. */
function points(d: string): { p: Pt[]; closed: boolean } {
  const n = (s: string) => s.trim().split(/[\s,]+/).map(Number), raw: Pt[] = []; let closed = false;
  for (const [, c, a] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const v = n(a!), [x, y] = raw[raw.length - 1] ?? [0, 0];
    if (c === 'M') raw.push([v[0]!, v[1]!]);
    else if (c === 'L') for (let i = 1; i <= 24; i++) raw.push([x + (v[0]! - x) * i / 24, y + (v[1]! - y) * i / 24]);
    else if (c === 'Q') for (let i = 1; i <= 24; i++) { const t = i / 24, u = 1 - t; raw.push([u * u * x + 2 * u * t * v[0]! + t * t * v[2]!, u * u * y + 2 * u * t * v[1]! + t * t * v[3]!]); }
    else { closed = true; raw.push([...raw[0]!]); }
  }
  const at = [0]; for (let i = 1; i < raw.length; i++) at.push(at[i - 1]! + Math.hypot(raw[i]![0] - raw[i - 1]![0], raw[i]![1] - raw[i - 1]![1]));
  const L = at[at.length - 1]!; let j = 1;
  return { closed, p: Array.from({ length: N + 1 }, (_, i): Pt => { const s = L * i / N; while (j < raw.length - 1 && at[j]! < s) j++; const k = (s - at[j - 1]!) / (at[j]! - at[j - 1]! || 1), a = raw[j - 1]!, b = raw[j]!; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }) };
}
/** A closed ring may start anywhere: begin the second one where it lies closest to the first. */
function align(a: Pt[], b: Pt[]): Pt[] {
  const r = b.slice(0, N), cost = (o: number) => a.slice(0, N).reduce((m, p, i) => { const q = r[(i + o) % N]!; return m + (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; }, 0);
  let best = 0; for (let o = 1; o < N; o++) if (cost(o) < cost(best)) best = o;
  return Array.from({ length: N + 1 }, (_, i) => r[(i + best) % N]!);
}
/** Which ends stand free. Only free ends taper: an end that meets another line keeps its full width, or the join looks broken. */
const freeEnds = (all: { p: Pt[]; closed: boolean }[], i: number): [boolean, boolean] => [0, N].map((e) => all.every((o, j) => j === i || o.p.every((q) => Math.hypot(q[0] - all[i]!.p[e]![0], q[1] - all[i]!.p[e]![1]) > 3.5))) as [boolean, boolean];
/** One line as a filled shape. k 0 is a knife cut: thin, pointed where it ends free. k 1 is a seal line: one even width, round ends. */
function line(p: Pt[], closed: boolean, k: number, seed: number, free: [boolean, boolean]): string {
  const L: string[] = [], R: string[] = [], f = (v: number) => v.toFixed(1);
  p.forEach((q, i) => {
    const a = p[i ? i - 1 : closed ? N - 1 : 0]!, b = p[i < N ? i + 1 : closed ? 1 : N]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / N;
    const end = Math.min(1, free[0] ? .04 + t * 2.6 : 1, free[1] ? (1 - t) * 2.9 : 1), cut = closed ? 1.7 + .35 * Math.sin(t * 12.6 + seed) : .5 + 1.5 * Math.sin(Math.PI / 2 * end) ** .7, even = 2.45 + .12 * Math.sin(t * 9 + seed);
    const w = Math.max(.3, cut + (even - cut) * k), x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w;
    L.push(`${f(q[0] + x)} ${f(q[1] + y)}`); R.unshift(`${f(q[0] - x)} ${f(q[1] - y)}`);
  });
  const r = (e: 0 | 1) => f((free[e] ? .5 : 2) * (1 - k) + 2.45 * k);
  return closed ? `M${L.join('L')}ZM${R.join('L')}Z` : `M${L.join('L')}A${r(1)} ${r(1)} 0 0 0 ${R[0]}L${R.slice(1).join('L')}A${r(0)} ${r(0)} 0 0 0 ${L[0]}Z`;
}
const cache = new Map<string, { a: ReturnType<typeof points>[]; b: ReturnType<typeof points>[]; flows: boolean }>();
function formsOf(id: string) {
  let c = cache.get(id); const o = old[id];
  if (!c && o) {
    const a = o.oracle.map(points), b = o.seal.map(points);
    if (o.flows) b.forEach((s, i) => { if (s.closed && a[i]!.closed) s.p = align(a[i]!.p, s.p); });
    cache.set(id, c = { a, b, flows: !!o.flows });
  }
  return c;
}
export const hasOld = (id: string): boolean => Object.hasOwn(old, id);
const edge = 'M4 31Q9 29 12 32M88 78Q93 76 97 79M90 12Q94 15 93 20M7 84Q11 86 10 91', weave = Array.from({ length: 16 }, (_, i) => `M0 ${3 + i * 6.3}H100`).join('');
/** `k` runs from 0, oracle bone, to 1, small seal. Lines that really continue flow into each other, the others fade. */
export function OldForm(p: { id: string; k?: number; size?: number; title?: string }): JSX.Element | null {
  const c = Object.hasOwn(old, p.id) ? formsOf(p.id) : undefined, k = Math.min(1, Math.max(0, p.k ?? 0)), n = p.size ?? 96;
  if (!c) return null;
  const ink = (d: string, e: number, o = 1) => <g opacity={o}><path d={d} fill="#fff8e6" opacity={.8 * (1 - e)} transform="translate(.8 .9)" /><path d={d} fill={`rgb(${[[109, 31], [35, 38], [23, 56]].map(([a, b]) => Math.round(a! + (b! - a!) * e)).join()})`} /></g>;
  const set = (s: typeof c.a, e: number) => s.map((x, i) => line(x.p, x.closed, e, i * 1.7, freeEnds(s, i))).join('');
  const flow = () => c.a.map((x, i) => line(x.p.map((q, j): Pt => { const r = c.b[i]!.p[j]!; return [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]; }), x.closed, k, i * 1.7, freeEnds(c.a, i))).join('');
  return <svg viewBox="-9 -9 118 118" width={n} height={n} {...(p.title ? { role: 'img', 'aria-label': p.title } : { 'aria-hidden': true })} style={{ display: 'block', borderRadius: '9%', background: '#eadfc4' }}>
    <g opacity={1 - k}><rect x="-9" y="-9" width="118" height="118" fill="#eadfc4" /><ellipse cx="38" cy="30" rx="62" ry="52" fill="#f6eed9" opacity=".7" /><path d={edge} fill="none" stroke="#b89b6c" stroke-width=".7" opacity=".7" /></g>
    <g opacity={k}><rect x="-9" y="-9" width="118" height="118" fill="#f0dcae" /><path d={weave} stroke="#c9a767" stroke-width=".5" opacity=".35" transform="scale(1.3) translate(-10 -8)" /></g>
    {c.flows ? ink(flow(), k) : <>{k < 1 && ink(set(c.a, 0), 0, 1 - k)}{k > 0 && ink(set(c.b, 1), 1, k)}</>}
  </svg>;
}
