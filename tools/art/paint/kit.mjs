// Painting kit for the art lane. Builds on tools/art-benchmark/kit.mjs: same filters, same hand, more shapes.
// Everything returns SVG strings. Light comes from the top left. Points are "x,y x,y"; "!" after a point makes a corner.
import { G as G0, rng, ridge, defs as defs0, grad } from '../../art-benchmark/kit.mjs';
import { readFileSync } from 'node:fs';
export { rng, ridge, grad };
/** Last pass over a finished picture: one wide, faint wash of warm paper. No grain. */
export const finish = (w, h) => `<rect width="${w}" height="${h}" filter="url(#wash)" opacity=".09"/>`;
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
<filter id="figgrain" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="drybrush" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03 .15" numOctaves="3" seed="14"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="2" seed="31"/><feColorMatrix values="7 0 0 0 -3.5  7 0 0 0 -3.5  7 0 0 0 -3.5  0 0 0 0 1" result="m"/><feComposite in="d" in2="m" operator="arithmetic" k1="1" k2="0" k3="-.5" k4=".5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`);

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
  const q = P(p), d = curve(q), k = id('f'), [sx, sy] = o.sh ?? [-9, -11], dark = o.dark ?? lo(c, .3), ln = mix(o.line ?? lo(c, .62), dark, .34), w = o.ln ?? 2;
  const X = q.map(v => v.x), Y = q.map(v => v.y), x0 = Math.min(...X) - 30, x1 = Math.max(...X) + 30, y0 = Math.min(...Y) - 30, y1 = Math.max(...Y) + 30, big = Math.min(x1 - x0, y1 - y0) > 95 && !o.flat;
  return `<clipPath id="${k}"><path d="${d}"/></clipPath>` + (w ? `<path d="${d}" fill="${ln}" stroke="${ln}" stroke-width="${w * .55}" stroke-linejoin="round" transform="translate(${w * .55} ${w * .75})"/>` : '') + `<path d="${d}" fill="${c}"/><g clip-path="url(#${k})">`
    + (sx || sy ? `<path d="M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z${curve(move(q, sx, sy))}" fill-rule="evenodd" fill="${dark}"${big ? ' filter="url(#drybrush)"' : ''}/>` : '') + (o.in ?? '') + '</g>';
}
/** A shade or a mark with the same dry edge as the shadows, for use inside a form. */
export const dryShape = (p, c, x = '') => shape(p, c, `filter="url(#drybrush)" ${x}`);
export const g = (s, t = '', x = '') => `<g ${t ? `transform="${t}"` : ''} ${x}>${s}</g>`;
export const at = (s, x, y, k = 1, r = 0, fx = 1) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k * fx} ${k})`);
export const svg = (w, h, body, d = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${d}${body}</svg>`;

/** Smooth samples along points, for anything that flows. */
export const flow = (pts, n = 60) => { const q = P(pts), out = []; for (let i = 0; i < n; i++) { const t = i / (n - 1) * (q.length - 1), a = Math.min(q.length - 2, Math.floor(t)), u = t - a, G = j => q[Math.max(0, Math.min(q.length - 1, j))], f = k => { const [p0, p1, p2, p3] = [G(a - 1), G(a), G(a + 1), G(a + 2)].map(z => z[k]); return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); }; out.push([f('x'), f('y')]); } return out; };
/** A strip of paper in the wind: it turns as it goes, so we see its face, its edge, then its back. */
export function paper(pts, w, { turns = 1.5, phase = 0, face = '#f8f2e4', back = '#c9bfce', shade = '#ddd3d6', edgeC = '#8f8798', n = 90 } = {}) {
  const c = flow(pts, n), L = [], R = [], S = [];
  c.forEach(([x, y], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), ph = phase + t * turns * Math.PI, W = w * (.5 + .5 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2)) * (t > .62 ? Math.pow(Math.cos((t - .62) / .38 * Math.PI / 2), .8) * .97 + .03 : 1) / 2, s = Math.cos(ph), sk = Math.sin(ph) * .35; const ox = (-dy / l) * s + dx / l * sk, oy = dx / l * s + dy / l * sk; L.push([x + ox * W, y + oy * W]); R.push([x - ox * W, y - oy * W]); S.push(s); });
  const poly = (i, j, k0, k1) => { const at2 = (i, k) => [L[i][0] + (R[i][0] - L[i][0]) * k, L[i][1] + (R[i][1] - L[i][1]) * k].map(v => v.toFixed(1)).join(' '); const A = [], B = []; for (let m = i; m <= j; m++) { A.push(at2(m, k0)); B.unshift(at2(m, k1)); } return 'M' + [...A, ...B].join('L') + 'Z'; };
  const runs = []; let i0 = 0; for (let i = 1; i < n; i++) if (Math.sign(S[i]) !== Math.sign(S[i0]) || i === n - 1) { runs.push([i0, i, S[i0] > 0]); i0 = i; }
  runs.sort((a, b) => a[2] - b[2]);
  return runs.map(([i, j, f]) => `<path d="${poly(i, j, 0, 1)}" fill="${f ? face : back}" stroke="${edgeC}" stroke-width="1.6" stroke-linejoin="round"/>` + `<path d="${poly(i, j, f ? .68 : 0, f ? 1 : .3)}" fill="${f ? shade : lo(back, .16)}"/>`).join('');
}

/** One movement of a loaded brush, the same for fire, water, light and ink.
 *  It starts wet and full, lifts, and the bristles split and run dry. Points are the path, w the widths along it.
 *  c: [dark edge, body, light]; wet: how far the paint holds together (0 to 1); hairs: bristles; drops: flicked off at the end. */
export function stroke(pts, w, c, o = {}) {
  const r = rng(o.seed ?? 3), n = o.n ?? 80, mid = flow(pts, n), wet = o.wet ?? .5, hairs = o.hairs ?? 22, rag = o.rag ?? 1, out = [];
  const W = t => { const u = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(u)), v = u - i, z = v * v * (3 - 2 * v); return (w[i] * (1 - z) + w[i + 1] * z) / 2; };
  const nor = mid.map((_, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const strand = (u, t0, t1, fat, col) => { const L = [], R = [], i0 = Math.round(t0 * (n - 1)), i1 = Math.round(t1 * (n - 1)); if (i1 - i0 < 3) return ''; const ph = r() * 9; for (let i = i0; i <= i1; i++) { const t = i / (n - 1), q = (i - i0) / (i1 - i0), h = W(t), body = Math.min(1, q * 7 + (t0 ? 0 : .6)) * Math.pow(1 - q, .55), hw = h * fat * body * (1 + .22 * Math.sin(t * 31 + ph)), c0 = u * h * (1 + .05 * Math.sin(t * 17 + ph)), [x, y] = mid[i], [nx, ny] = nor[i]; L.push(`${f1(x + nx * (c0 + hw))} ${f1(y + ny * (c0 + hw))}`); R.unshift(`${f1(x + nx * (c0 - hw))} ${f1(y + ny * (c0 - hw))}`); } return `<path d="M${[...L, ...R].join('L')}Z" fill="${col}"/>`; };
  // the brush lands: a round, heavy press
  const A0 = Math.atan2(mid[2][1] - mid[0][1], mid[2][0] - mid[0][0]) * 57.3, press = (k, col, dx) => at(shape('-.62,-.1 -.44,-.72 .1,-1.06 .9,-1 1.3,0 .9,1.02 .2,1.1 -.4,.78', col), f1(mid[0][0]), f1(mid[0][1]), f1(W(0) * k), Math.round(A0) + dx);
  if (o.press ?? 1) out.push(press(1.06, c[0], 0), press(.86, c[1], -6));
  // the wet belly, in three laps: dark edge under, body, light on the side of the light
  const side = o.light ?? -1, [dk, md, lt] = c;
  out.push(strand(0, 0, Math.min(1, wet + .16), 1, dk), strand(side * .1, 0, Math.min(1, wet + .06), .84, md));
  for (let i = 0; i < hairs; i++) { const u = -0.96 + 1.92 * (i + .5) / hairs + (r() - .5) * .06, e = 1 - .34 * rag * r() - .18 * Math.abs(u) * r(), s = r() < .45 ? 0 : wet * (.3 + .7 * r()), v = u * -side, col = v > .45 ? lt : v < -.5 ? dk : r() < .24 ? lt : md; out.push(strand(u, s, e, (1.1 + r() * .9) / hairs, col)); }
  out.push(strand(side * .5, .02, wet * .9, .12, lt), strand(side * .2, .1, wet * 1.1, .05, lt));
  // hairlines of bare ground where the brush skips
  const [ex, ey] = mid[n - 1], [px, py] = mid[n - 6], a = Math.atan2(ey - py, ex - px), K = Math.max(...w) / 60;
  for (let i = 0; i < (o.drops ?? 5); i++) { const d = (8 + 62 * r()) * K * (o.fling ?? 1), b = a + (r() - .5) * 1.1, z = (4 + 9 * r() * r()) * K * (o.drop ?? .6); out.push(at(shape('-1.9,0! -.2,-.55 .8,-.5 1.1,0 .8,.5 -.2,.55', r() < .4 ? lt : md), f1(ex + Math.cos(b) * d), f1(ey + Math.sin(b) * d), f1(z), Math.round(b * 57.3))); }
  return out.join('');
}
/** Marks a part that stays finely drawn when the figure goes under the brush. k: how far beyond its middle that reaches. */
export const face = (s, k = 1) => `<g data-face="${k}">${s}</g>`;
/** Puts a figure into the light of its place: a cast over all of it, then light only where the form turns to the glow: a broad broken plane, and along it an edge that swells and dies.
 *  cast: '#rrggbb' multiplied in, by how much; rim: colour; dx, dy: toward the glow, in pixels of rim; wash: strength of the broad plane. */
export function lit(s, { cast = '#8f9cc8', by = .6, rim = '#ffd27a', dx = 7, dy = -7, soft = .6, wash: w = 0 } = {}) {
  const k = id('lit'), c = hx(cast).map(v => (1 - by + by * v / 255).toFixed(3)), plane = (n, f, blur, rag, a) => `<feOffset in="SourceAlpha" dx="${f1(-dx * f)}" dy="${f1(-dy * f)}" result="${n}o"/><feGaussianBlur in="${n}o" stdDeviation="${blur}" result="${n}p"/><feDisplacementMap in="${n}p" in2="n" scale="${rag}" xChannelSelector="R" yChannelSelector="G" result="${n}q"/><feComposite in="SourceAlpha" in2="${n}q" operator="out" result="${n}r"/><feFlood flood-color="${rim}" flood-opacity="${a}"/><feComposite in2="${n}r" operator="in" result="${n}"/>`;
  return `<filter id="${k}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".014 .022" numOctaves="3" seed="8" result="n"/><feColorMatrix in="SourceGraphic" values="${c[0]} 0 0 0 0  0 ${c[1]} 0 0 0  0 0 ${c[2]} 0 0  0 0 0 1 0" result="d"/>`
    + (w ? plane('g', 2.3, soft * 2, Math.max(Math.abs(dx), Math.abs(dy)) * 4, w) : '') + plane('r', 1, soft, Math.max(Math.abs(dx), Math.abs(dy)) * 2, .92)
    + `<feMerge><feMergeNode in="d"/>${w ? '<feMergeNode in="g"/>' : ''}<feMergeNode in="r"/></feMerge></filter><g filter="url(#${k})">${s}</g>`;
}
/** Writing scraped off: the blade went over the figure in long dry passes. Bare paper lies in the tracks, a ghost of the drawing is left in them, and colour still stands between them. ang: the way the blade was drawn. */
export const lose = (fig, patches, c = '#ece3cf', ang = -24) => {
  const k = id('lose'), r = rng(patches.length * 7 + 3), ca = Math.cos(ang / 57.3), sa = Math.sin(ang / 57.3);
  const tracks = patches.map(p => { const q = P(p), X = q.map(v => v.x), Y = q.map(v => v.y), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2, U = q.map(v => (v.x - cx) * ca + (v.y - cy) * sa), V = q.map(v => -(v.x - cx) * sa + (v.y - cy) * ca), v0 = Math.min(...V), v1 = Math.max(...V); let out = '';
    for (let v = v0 + 6; v < v1;) { const w = 16 + 30 * r(), cut = U.flatMap((u, i) => { const n = (i + 1) % U.length; return (V[i] - v) * (V[n] - v) < 0 ? [u + (U[n] - u) * (v - V[i]) / (V[n] - V[i])] : []; }).sort((a, b) => a - b); if (cut.length > 1) { const a = cut[0] - 10 + 46 * r(), b = cut.at(-1) + 14 - 60 * r(), m = (a + b) / 2, z = (r() - .5) * 8, at2 = (u, h) => `${f1(cx + u * ca - (v + h) * sa)},${f1(cy + u * sa + (v + h) * ca)}`; if (b - a > 30) out += shape(rib(`${at2(a, 0)} ${at2(a + (m - a) * .5, z)} ${at2(m, -z)} ${at2(b - (b - m) * .4, z)} ${at2(b, 0)}`, [w * .9, w, w * .92, w * .7, 2], 0), '#fff'); } v += w * (.86 + .34 * r()); }
    return out; }).join('');
  const body = `<filter id="${k}w" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 3 0"/></filter><mask id="${k}a" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1500"><g filter="url(#${k}w)">${fig}</g></mask><mask id="${k}b" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1500"><g filter="url(#drybrush)">${tracks}</g></mask><filter id="${k}g"><feColorMatrix type="saturate" values=".15"/></filter>`;
  return `${fig}${body}<g mask="url(#${k}a)"><g mask="url(#${k}b)"><rect x="-200" y="-200" width="1500" height="1500" fill="${c}"/><g filter="url(#${k}g)" opacity=".26">${fig}</g></g></g>`;
};
/** What all guardians share: a cinnabar cord with a strip of paper, and on it the word that is their own. In trouble the strip is bare. cord: the line it hangs from, '' for none. */
export const tag = (cord, x, y, k, r, ch) => (cord ? form(rib(cord, [11, 13, 11], .4), '#cf4630', { dark: '#8a2430', line: '#5a1620', sh: [-2, -4], ln: 1.8, flat: 1 }) : '') + at(form('-8,-10 8,-10 12,6 0,14 -12,6', '#cf4630', { dark: '#8a2430', line: '#5a1620', sh: [-3, -3], ln: 1.6, flat: 1 }) + form('-30,10! 30,8! 33,60 30,104! 6,100 -12,106 -31,102! -33,56', '#f6ecd6', { dark: '#cdb99c', line: '#6b5648', sh: [-7, -4], ln: 2, flat: 1 }) + (ch ? `<g transform="translate(-25 30) scale(.098)">${st(ch, null, '#1c2236', 44)}</g>` : ink('-14,40 2,46 14,38', '#c9bda6', 6) + ink('-12,72 4,78 12,72', '#d2c7b2', 5)), x, y, k, r);
