// Painting kit for the art lane. Builds on tools/art-benchmark/kit.mjs: same filters, same hand, more shapes.
// Everything returns SVG strings. Light comes from the top left. Points are "x,y x,y"; "!" after a point makes a corner.
import { G as G0, rng, ridge, defs as defs0, grad, finish } from '../../art-benchmark/kit.mjs';
import { readFileSync } from 'node:fs';
export { rng, ridge, grad, finish };
/** Real stroke outlines and centre lines, straight from the stroke data. */
const cache = {};
export const glyph = c => cache[c] ??= JSON.parse(readFileSync(new URL(`../../../node_modules/hanzi-writer-data/${c}.json`, import.meta.url), 'utf8'));
void G0;
/** Strokes of a character in the 512 box. i: null for all, or an index, or a list. */
export const st = (c, i, fill, w = 14, x = '') => { const s = i == null ? glyph(c).strokes : [].concat(i).map(k => glyph(c).strokes[k]); return `<g transform="translate(0,450) scale(.5,-.5)" fill="${fill}" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round" ${x}>${s.map(d => `<path d="${d}"/>`).join('')}</g>`; };
export const clipStrokes = (id, c, i) => `<clipPath id="${id}">${(i == null ? glyph(c).strokes : [].concat(i).map(k => glyph(c).strokes[k])).map(d => `<path transform="translate(0,450) scale(.5,-.5)" d="${d}"/>`).join('')}</clipPath>`;

export const defs = defs0.replace('</defs>', `
<filter id="edge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="b2"><feGaussianBlur stdDeviation="2"/></filter><filter id="b7" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="figgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".014 .07" numOctaves="4" seed="8" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .84  0 .34 0 0 -.15" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter></defs>`);

const f1 = n => Math.round(n * 10) / 10;
export const P = s => typeof s !== 'string' ? s : s.trim().split(/\s+/).map(t => { const c = t.endsWith('!'), [x, y] = (c ? t.slice(0, -1) : t).split(',').map(Number); return { x, y, c }; });
export function curve(p, closed = true) {
  p = P(p); const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = `M${f1(p[0].x)} ${f1(p[0].y)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), A = b.c ? b : { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 }, B = c.c ? c : { x: c.x - (e.x - b.x) / 6, y: c.y - (e.y - b.y) / 6 }; d += `C${f1(A.x)} ${f1(A.y)} ${f1(B.x)} ${f1(B.y)} ${f1(c.x)} ${f1(c.y)}`; }
  return closed ? d + 'Z' : d;
}
/** Tapered stroke as a closed point list: centre line plus widths along it. cap 0 = pointed or flat ends, 1 = round. */
export function rib(s, w, cap = 1) {
  const p = P(s), n = p.length, c = [], g = i => p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), q = (A, B, C, D) => .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t ** 3); c.push({ x: q(a.x, b.x, d.x, e.x), y: q(a.y, b.y, d.y, e.y) }); }
  c.push(p[n - 1]); const m = c.length - 1, L = [], R = [];
  const wat = t => { const u = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(u)), v = u - i, z = v * v * (3 - 2 * v); return (w[i] * (1 - z) + w[i + 1] * z) / 2; };
  c.forEach((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(m, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, h = wat(i / m), nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    const end = dir => cap && h > 1 && [[-.72 * dir, .6], [0, .85], [.72 * dir, .6]].forEach(([u, v]) => L.push({ x: q.x - nx * h * u + ny * h * v * dir * cap, y: q.y - ny * h * u - nx * h * v * dir * cap }));
    if (!i) end(-1); L.push({ x: q.x + nx * h, y: q.y + ny * h }); R.unshift({ x: q.x - nx * h, y: q.y - ny * h }); if (i === m) end(1); });
  return [...L, ...R];
}
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lo = (c, t = .3) => mix(c, '#1f2450', t), hi = (c, t = .3) => mix(c, '#ffeec0', t);
export const path = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
export const shape = (p, fill, x = '') => path(curve(p), fill, x);
export const line = (p, c, w = 2.4, x = '') => `<path d="${curve(p, false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
/** Ink line with a swelling belly. */
export const ink = (p, c, w = 4, x = '') => shape(rib(p, [w * .25, w, w * .8, w * .15], 0), c, x);
export const move = (p, dx, dy) => P(p).map(q => ({ ...q, x: q.x + dx, y: q.y + dy }));
let uid = 0; export const id = (k = 'i') => k + (uid++).toString(36);
/** Flat cloth or skin: one tone, one clean shadow on the side away from the light, and a coloured line that is only there on the shaded edge.
 *  o.sh [dx,dy] size of the shade, o.in extra marks clipped inside, o.ln line weight, o.line, o.dark colours. */
export function form(p, c, o = {}) {
  const d = curve(p), k = id('f'), [sx, sy] = o.sh ?? [-9, -11], dark = o.dark ?? lo(c, .3), ln = o.line ?? lo(c, .62), w = o.ln ?? 2;
  return `<clipPath id="${k}"><path d="${d}"/></clipPath>` + (w ? `<path d="${d}" fill="${ln}" stroke="${ln}" stroke-width="${w * .55}" stroke-linejoin="round" transform="translate(${w * .55} ${w * .75})"/>` : '') + `<path d="${d}" fill="${c}"/><g clip-path="url(#${k})">`
    + (sx || sy ? `<path d="M-900-900H2900V2900H-900Z${curve(move(p, sx, sy))}" fill-rule="evenodd" fill="${dark}"/>` : '') + (o.in ?? '') + '</g>';
}
export const g = (s, t = '', x = '') => `<g ${t ? `transform="${t}"` : ''} ${x}>${s}</g>`;
export const at = (s, x, y, k = 1, r = 0, fx = 1) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k * fx} ${k})`);
export const svg = (w, h, body, d = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${d}${body}</svg>`;
