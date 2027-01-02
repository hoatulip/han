// Paints the things you touch: paper, rails of wood, handscroll, inkstone, desk. Writes src/art/generated/surfaces.css.
// Each is a small SVG cut in nine (border-image), so one painting fits any size. Flat paint: two tones, an uneven edge, no gradient, no filter.
// node tools/art/surfaces.mjs
import { writeFileSync } from 'node:fs';
import { mix, rng } from './paint/kit.mjs';
const f = n => Math.round(n * 10) / 10;
/** A box walked in small steps, its edge pushed in and out. r: corner radius. Corners are cut with the brush, not with a compass. */
export function rough(x, y, w, h, r, amp, seed, step = 9, tall = step) {
  const R = rng(seed), p = [], put = (a, b, nx, ny) => { const v = (R() * 2 - 1) * amp; p.push([a + nx * v, b + ny * v]); };
  const side = (x0, y0, x1, y1, nx, ny) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (nx ? tall : step))); for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, nx, ny); };
  const arc = (cx, cy, a) => { if (r > 5) for (const d of [30, 62]) put(cx + Math.cos((a + d) * Math.PI / 180) * r, cy + Math.sin((a + d) * Math.PI / 180) * r, .7, .7); };
  side(x + r, y, x + w - r, y, 0, 1); arc(x + w - r, y + r, 270); side(x + w, y + r, x + w, y + h - r, 1, 0); arc(x + w - r, y + h - r, 0);
  side(x + w - r, y + h, x + r, y + h, 0, 1); arc(x + r, y + h - r, 90); side(x, y + h - r, x, y + r, 1, 0); arc(x + r, y + r, 180);
  return p;
}
const d = p => 'M' + p.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z', fill = (p, c, x = '') => `<path d="${typeof p === 'string' ? p : d(p)}" fill="${c}"${x}/>`;
const shift = (p, x, y) => p.map(q => [q[0] + x, q[1] + y]);
const svg = (w, h, body, x = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${x}>${body}</svg>`;
const uri = s => `url("data:image/svg+xml,${s.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
/** An inked line around a box: thick and thin like a brush that turns the corner. */
const line = (x, y, w, h, r, t, c, seed) => fill(d(rough(x, y, w, h, r, .8, seed, 9, 60)) + d(rough(x + t, y + t, w - 2 * t, h - 2 * t, Math.max(2, r - t), t * .42, seed + 9, 9, 60)), c, ` fill-rule="evenodd"`);

const out = {};
/* Rice paper: torn edge, one cooler tone along the foot and the right, a flat shadow on whatever it lies on */
const paper = (c, c2, seed = 4) => { const p = rough(6, 5, 106, 106, 5, 1.5, seed, 8), q = rough(5, 4, 103.5, 103, 5, 1.7, seed + 2, 8); return svg(120, 120, fill(shift(p, 2, 4), '#1d2f38', ' opacity=".26"') + fill(p, c2) + `<clipPath id="a"><path d="${d(p)}"/></clipPath>` + fill(q, c, ` clip-path="url(#a)"`)); };
out['paper'] = paper('#fbf4e4', '#e3d3ae');
out['paper-good'] = paper('#e6efcf', '#b9ce93', 14); out['paper-bad'] = paper('#f8e0d2', '#deb09b', 24); out['paper-hint'] = paper('#f9ebc0', '#dfc588', 34);
/* Answers and word slips: a cut of paper with a line of ink around it */
const slip = (c, l, t, seed) => svg(80, 80, fill(rough(5, 4, 70, 70, 9, .8, seed, 7, 60), c) + line(5, 4, 70, 70, 9, t, l, seed + 4));
out['slip'] = slip('#fdf8ec', '#9b8a66', 1.9, 3); out['slip-pick'] = slip('#dcebe4', '#1f5f54', 3.6, 13); out['slip-good'] = slip('#e1edc6', '#3c6e2e', 3.6, 23); out['slip-bad'] = slip('#f9ddd0', '#a93a26', 3.6, 33);
/* A handscroll laid open: paper between two wooden rollers */
const roller = (x, c, c2, s) => fill(rough(x, 3, 11, 74, 3, .8, s, 9), c) + fill(rough(x + 6.5, 4, 4, 72, 1, .8, s + 1, 9), c2) + fill(rough(x + 1.5, 0, 8, 6, 2, .5, s + 2, 5), '#b23c2b') + fill(rough(x + 1.5, 74, 8, 6, 2, .5, s + 3, 5), '#8f2d22');
out['scroll'] = svg(140, 84, fill(rough(8, 12, 128, 65, 2, 1, 7), '#1d2f38', ' opacity=".24"') + fill(rough(7, 8, 126, 65, 2, 1.1, 8), '#fbf4e4') + fill(rough(7, 65, 126, 8, 1, 1.4, 9), '#e6d7b4') + roller(1, '#8a5c36', '#6b4527', 20) + roller(128, '#8a5c36', '#6b4527', 30));
/* A tray for the pieces: two long rails laid over two short ones, tied at the corners. One wood for each land */
const tray = (c, c2, dark, cord, seed) => {
  const W = 200, g = 22, R = rng(seed), v = x => { const p = rough(x, 6, 13, W - 12, 3, .9, seed + x, 12); return fill(p, c2) + fill(rough(x + 8.5, 7, 4, W - 14, 1, .8, seed + x + 1, 12), dark); };
  const h = y => { const p = rough(1, y, W - 2, 14, 4, 1, seed + y, 11); return fill(shift(p, 1, 3), '#14232b', ' opacity=".3"') + fill(p, c) + fill(rough(3, y + 9, W - 7, 4.4, 1, .9, seed + y + 2, 11), c2) + [0, 1, 2].map(() => { const x = 40 + R() * 90, l = 16 + R() * 30; return `<path d="M${f(x)} ${f(y + 3 + R() * 4)}l${f(l)} ${f(R() - .5)}v1.2l${f(-l * .8)} .4z" fill="${c2}"/>`; }).join(''); };
  const tie = (x, y) => [-3.4, .6, 4.6].map((k, i) => `<path d="M${f(x + k)} ${f(y - 1)}l2.9 .3 ${i % 2 ? .6 : -.5} 15.6-2.9-.2z" fill="${i === 2 ? mix(cord, '#14232b', .28) : cord}"/>`).join('');
  return svg(W, W, v(5) + v(W - 18) + h(5) + h(W - 19) + [[11.5, 5], [W - 12, 5], [11.5, W - 19], [W - 12, W - 19]].map(([x, y]) => tie(x, y)).join(''), ` data-g="${g}"`);
};
out['tray-w1'] = tray('#a9814f', '#8a6539', '#6d4d2b', '#bb4a33', 3); out['tray-w2'] = tray('#a2452f', '#833524', '#662719', '#e0b04e', 5); out['tray-w3'] = tray('#6c5590', '#564374', '#40315a', '#e0a24e', 7);
out['tray-w4'] = tray('#6f5a3a', '#57452b', '#41331f', '#7fa04a', 9); out['tray-w5'] = tray('#a7653f', '#875030', '#673b22', '#e9dcbf', 11); out['tray-w6'] = tray('#52618f', '#414e77', '#2f3a5e', '#dfe3ea', 13);
/* An inkstone: a trough cut in dark stone. The ink stands in it and shows how far you are */
out['trough'] = svg(90, 30, fill(rough(1, 3, 88, 25, 9, .9, 5, 8), '#1d2f38', ' opacity=".3"') + fill(rough(1, 1, 88, 25, 9, .9, 5, 8), '#6f8288') + fill(rough(2, 19, 86, 7, 3, .9, 6, 8), '#566970') + fill(rough(7, 6, 76, 14, 6, .7, 8, 8), '#d4d9cd'));
/* One more pass of the brush across the foot of a button or a stone. Goes over any colour */
{ const R = rng(12); let t = ''; for (let x = 0; x <= 200; x += 8) t += `L${x} ${f(27 - x * .05 + (R() - .5) * 2.6)}`; out['wash'] = svg(200, 48, `<path d="M0 48${t}V48Z" fill="#101c28" opacity=".12"/>` + [0, 1, 2].map(i => { const x = 10 + R() * 120, l = 30 + R() * 50, y = 22 - i * 3.4; return `<path d="M${f(x)} ${f(y)}l${f(l)} ${f(-l * .05)}v${f(1 + R())}l${f(-l * .7)} ${f(l * .05 + .6)}z" fill="#101c28" opacity=".1"/>`; }).join(''), ' preserveAspectRatio="none"'); }
/* The stone desk: a broad flat rock. Its far edge is seen against the land, moss in the cracks */
{ const R = rng(21), W = 400, H = 700; let t = '', m = ''; for (let x = 0; x <= W; x += 13) t += `L${x} ${f(13 + Math.sin(x / 47) * 4 + (R() - .5) * 4)}`;
  const top = `M0 ${H}${t}L${W} ${H}Z`; let lip = ''; for (let x = W; x >= 0; x -= 13) lip += `L${x} ${f(27 + Math.sin(x / 31) * 4 + (R() - .5) * 5)}`;
  for (const [x, s] of [[18, 1], [44, .7], [368, 1.1], [392, .8], [206, .55]]) { let p = []; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.push([x + Math.cos(a) * 24 * s, 21 + Math.sin(a) * (11 + R() * 7) * s]); } m += fill(p, '#4f7a3e') + fill(shift(p, 4, 6).map((q, i) => [q[0], Math.min(24, q[1] + i % 2)]), '#3b6136'); }
  const sweep = (y, h, s) => { let a = `M-4 ${y}`, b = ''; for (let x = 0; x <= W; x += 20) { a += `L${x} ${f(y - x * .09 + (R() - .5) * 7)}`; b = `L${x} ${f(y + h - x * .05 + (R() - .5) * 12)}` + b; } return `<path d="${a}${b}Z" fill="${s}"/>`; };
  const crack = (x, y, l, k) => `<path d="M${x} ${y}l${f(l * .4)} ${f(l * .2 * k)} ${f(l * .25)} ${f(-l * .06)} ${f(l * .35)} ${f(l * .22 * k)} ${f(-l * .36)} ${f(-l * .15 * k)} ${f(-l * .26)} ${f(l * .07)}z" fill="#5d7378"/>`;
  out['desk'] = svg(W, H, `<path d="${top}" fill="#8b9f9d"/>` + `<path d="M0 ${f(27)}${t.slice(0, 0)}${'L0 13' + t}${lip}Z" fill="#a9b9b1"/>` + sweep(190, 120, '#82979702'.slice(0, 7)) + sweep(430, 150, '#7f9495') + sweep(640, 120, '#768c8f') + crack(20, 120, 70, 1) + crack(300, 330, 90, -1) + crack(40, 560, 80, 1) + m, ' preserveAspectRatio="none"'); }
/* One wide stroke of night ink laid over a picture, so that light text on it can be read.
   It lands wet and round on the left, runs full, then dries: the bristles part and each one ends where its own ink ends */
{ const R = rng(71), W = 400, H = 200, n = 23, rows = []; let y = 9; for (let i = 0; i < n; i++) { const h = (182 / n) * (.55 + R() * .9); rows.push([y, h]); y += h; }
  const k = 182 / (y - 9); for (const r of rows) { r[0] = 9 + (r[0] - 9) * k; r[1] *= k; }
  const sag = x => Math.sin(x / 400 * Math.PI) * 4 - x / 100, top = [], foot = []; for (let x = 24; x <= 320; x += 24) { top.push([x, 11 + sag(x) + (R() - .5) * 2.6]); foot.unshift([x, 188 + sag(x) * 1.6 + (R() - .5) * 3.4]); }
  const land = [[14, 180], [7, 163], [5, 141], [8, 120], [4, 96], [6, 70], [5, 47], [9, 27], [16, 16]];
  const body = `M${[...top, [331, 8.6], [331, 191.4], ...foot, ...land].map(q => q.map(f).join(' ')).join('L')}Z`;
  // Bristles hold together in clumps of uneven width. Clumps part early or late, each ends where its ink ends, and only the tip of a clump splits into hairs
  let hair = '', dry = '', i = 0; const sizes = [2, 4, 1, 3, 1, 5, 1, 2, 4], ends = [352, 396, 366, 384, 344, 399, 372, 356, 340];
  for (const [c, count] of sizes.entries()) { const set = rows.slice(i, i + count); i += count; if (!set.length) break; const t0 = set[0][0], t1 = set.at(-1)[0] + set.at(-1)[1], e = ends[c] + R() * 4, part = 330 + R() * 26, lift = (c - 4) * .7;
    const tip = set.flatMap(([t, h], j) => { const x = e - (count > 1 ? Math.abs(j / (count - 1) - .6) * 17 : 0) - R() * 7; return [[x, t + lift + h * .35], [x - 2, t + lift + h * .62], [x - 9 - R() * 15, t + lift + h * .98]]; }).slice(0, -1);
    hair += `M330 ${f(t0 - .5)}L${f(part)} ${f(t0 + .2)}L${f((part + e) / 2)} ${f(t0 + lift * .5 + 1.2)}L${tip.map(q => q.map(f).join(' ')).join('L')}L${f((part + e) / 2)} ${f(t1 + lift * .5 - 1.4)}L${f(part)} ${f(t1 - .2)}L330 ${f(t1 + .5)}Z`;
    if (count < 3) { const x = e + 3; hair += `M${f(x)} ${f((t0 + t1) / 2 + lift - 1)}l${f(7 + R() * 12)} -.6l${f(-4 - R() * 4)} 2.2z`; } }
  rows.forEach(([t, h], i) => { const rim = i < 2 || i > n - 3; if (rim || R() < .34) { const x = 392 - R() * 30, l = rim ? 60 + R() * 130 : Math.min(x - 336, 20 + R() * 36); dry += `M${f(x)} ${f(t + h * R())}q${f(-l * .5)} ${f(.6 - R() * 1.4)} ${f(-l)} ${f(R() * 1.2)}q${f(l * .5)} ${f(.8 + R() * .8)} ${f(l)} ${f(.7 + R() * .5)}z`; } });
  const pool = `M16 18C60 12 128 16 150 24C112 30 84 42 74 66C66 88 92 104 78 128C66 150 88 166 60 184C34 190 18 186 13 176C6 150 10 126 8 104C4 74 8 40 16 18Z`;
  out['inkwash'] = svg(W, H, `<mask id="m"><path d="M0 0H400V200H0Z" fill="#fff"/><path d="${dry}" fill="#000"/></mask><g mask="url(#m)"><path d="${body}${hair}" fill="#15263a" opacity=".82"/><path d="${pool}" fill="#0f1c2c" opacity=".34"/></g>`, ' preserveAspectRatio="none"'); }
/* What lies on the desk beside the paper when there is room: seen from above, like the paper */
{ const sh = (p, x = 4, y = 7) => fill(shift(p, x, y), '#1d2f38', ' opacity=".26"'), cut = (p, body) => { const id = 'c' + (cut.n = (cut.n ?? 0) + 1); return `<clipPath id="${id}"><path d="${d(p)}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
  const turn = (a, x, y, s) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`, oval = (cx, cy, rx, ry, amp, seed) => { const R = rng(seed), p = []; for (let a = 0; a < 360; a += 15) { const v = 1 + (R() - .5) * amp; p.push([cx + Math.cos(a * Math.PI / 180) * rx * v, cy + Math.sin(a * Math.PI / 180) * ry * v]); } return p; };
  const stone = rough(40, 40, 150, 210, 22, 2.4, 5, 14), well = rough(58, 58, 114, 172, 18, 2, 6, 14), ink = oval(115, 104, 46, 36, .1, 7);
  const stick = rough(214, 92, 34, 132, 3, 1, 8, 12), leaf = 'M0 0C18 -20 48 -22 72 -4C50 14 20 18 0 0Z';
  out['tools-l'] = svg(290, 300, turn(-7, 115, 145, sh(stone) + fill(stone, '#56616a') + cut(stone, fill('M30 196L200 168V270H30Z', '#47525c')) + fill(well, '#3c4751') + cut(well, fill(ink, '#141d28') + fill('M78 92C92 76 118 72 134 78C116 80 98 86 84 100Z', '#2f4a63') + fill('M70 170C96 158 130 160 160 150L166 236H64Z', '#46525c')))
    + turn(9, 230, 158, sh(stick, 3, 5) + fill(stick, '#26303a') + cut(stick, fill('M236 88H252V230H232Z', '#1b242d') + fill('M222 128H240V188H222Z', '#c9973c')) )
    + `<g transform="translate(176 262) rotate(-18)"><path d="${leaf}" fill="#1d2f38" opacity=".26" transform="translate(3 5)"/><path d="${leaf}" fill="#8aa84c"/><path d="M0 0C24 -4 48 -6 72 -4C50 14 20 18 0 0Z" fill="#748f3f"/></g>`);
  const shaft = rough(118, 26, 15, 214, 3, .7, 9, 16), tip = [[112, 240], [139, 240], [143, 262], [138, 286], [128, 318], [124, 326], [119, 312], [111, 284], [108, 262]], rest = rough(70, 176, 112, 28, 12, 1.6, 10, 12), seal = rough(190, 226, 62, 62, 7, 1.6, 11, 12);
  out['tools-r'] = svg(290, 350, turn(24, 125, 180, sh(shaft) + sh(tip)) + sh(rest) + fill(rest, '#7e94a0') + cut(rest, fill('M60 194L190 186V214H60Z', '#6a7f8c')) + turn(24, 125, 180, fill(shaft, '#96703f') + cut(shaft, fill('M127 20H140V250H126Z', '#7b5a31')) + fill(rough(115, 222, 21, 22, 3, .6, 12, 9), '#a93a26') + fill(tip, '#e9dcc0') + cut(tip, fill('M100 276C112 268 122 284 132 272C138 266 142 274 150 270V340H100Z', '#1b242d') + fill('M128 236H150V272H130Z', '#cfbf9c')))
    + turn(-11, 221, 257, sh(seal) + fill(seal, '#bb4a33') + cut(seal, fill('M184 268L258 250V296H184Z', '#a03c28')) + `<path d="M204 242H238V249H204ZM204 264H238V271H204ZM204 242H211V271H204ZM231 242H238V271H231Z" fill="#f6e5cf"/>`)); }
/* Moss and silver grass that has grown over the rail */
for (const [k, a, b, c] of [['moss', '#6f9a4a', '#4f7a3e', '#3b6136'], ['silver', '#dfe5ec', '#b7c2d6', '#8d9bb8']]) { const R = rng(k.length * 7), P = []; const lump = (x, y, r) => { const p = []; for (let i = 0; i < 11; i++) { const t = i / 11 * Math.PI * 2, q = r * (.86 + R() * .28); p.push([x + Math.cos(t) * q * 1.25, y + Math.sin(t) * q]); } return p; };
  const L = [[14, 23, 6], [27, 18, 8.5], [44, 15, 10], [61, 20, 7.5], [74, 24, 5]]; out['tuft-' + k] = svg(90, 32, L.map(([x, y, r]) => fill(lump(x, y + 2, r), c)).join('') + L.map(([x, y, r]) => fill(lump(x - 1, y, r * .9), b)).join('') + L.map(([x, y, r]) => fill(lump(x - 2.5, y - 2.5, r * .5), a)).join('')); void P; }
/* One plank of driftwood */
{ const R = rng(44), W = 400, H = 72; let t = ''; for (let x = 0; x <= W; x += 16) t += `L${x} ${f(4 + (R() - .5) * 3)}`; let l = ''; for (let x = W; x >= 0; x -= 16) l += `L${x} ${f(11 + (R() - .5) * 3)}`;
  const grain = [...Array(9)].map(() => { const x = R() * 330, y = 18 + R() * 48, n = 40 + R() * 90; return `<path d="M${f(x)} ${f(y)}q${f(n * .5)} ${f(R() * 3 - 1.5)} ${f(n)} .6l${f(-n * .3)} 1.5q${f(-n * .4)} -.6 ${f(-n * .7)} -.5z" fill="#5a3f24"/>`; }).join('');
  out['plank'] = svg(W, H, `<path d="M0 72${t}V72Z" fill="#70502f"/><path d="M0 4${t}${l}Z" fill="#96703f"/>` + grain, ' preserveAspectRatio="none"'); }
/** Outlines for clip-path: a button as one cut of the brush. Corners in px, edges in percent. */
const cut = (r, amp, seed) => { const R = rng(seed), j = () => (R() * amp).toFixed(1), c = [[0, 1], [.12, .58], [.5, .16], [1, 0]].map(([a, b]) => [a * r, b * r]), P = [];
  const far = v => `calc(100% - ${v.toFixed(1)}px)`, px = v => `${v.toFixed(1)}px`, n = () => R() * amp;
  c.forEach(([a, b]) => P.push([px(a + n()), px(b + n())])); for (const k of [22, 47, 71]) P.push([`${k}%`, px(n())]);
  [...c].reverse().forEach(([a, b]) => P.push([far(a + n()), px(b + n())])); for (const k of [34, 66]) P.push([far(n()), `${k}%`]);
  c.forEach(([a, b]) => P.push([far(a + n()), far(b + n())])); for (const k of [76, 51, 25]) P.push([`${k}%`, far(n())]);
  [...c].reverse().forEach(([a, b]) => P.push([px(a + n()), far(b + n())])); for (const k of [64, 33]) P.push([px(n()), `${k}%`]); void j;
  return `polygon(${P.map(q => q.join(' ')).join(', ')})`; };
const cuts = { cut: cut(11, 2.2, 5), 'cut-2': cut(9, 2, 8) };
const css = '/* Painted by tools/art/surfaces.mjs. Do not edit by hand. */\n:root {\n' + Object.entries(out).map(([k, v]) => `  --paint-${k}: ${uri(v)};`).join('\n') + '\n' + Object.entries(cuts).map(([k, v]) => `  --${k}: ${v};`).join('\n') + '\n}\n';
writeFileSync(new URL('../../src/art/generated/surfaces.css', import.meta.url), css);
console.log(Object.entries(out).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(1)}`).join('  '), 'total KB', Math.round(css.length / 1024));
