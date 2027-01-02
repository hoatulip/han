// The road through a world: 800 x 1320 units seen from above and ahead, one landscape of folded hills. Same numbers as src/shell/levels.ts.
// One light, low and from the left, so everything throws a long shadow to the right. Phones show only x 200 to 600: what matters stands there.
// Each world names its ground, its road and what stands on it; brushwork.mjs then paints the whole picture stroke by stroke.
import { at, dryShape, form, hi, id, ink, line, lo, mix, path, rib, rng, shape, stroke } from './kit.mjs';
import { disc, fire, grass, halo, house, hut, lantern, leaves, mist, oldPine, peak, petals, pineTree, ripples, stars, tree, cumulus } from './land.mjs';
export const W = 800, H = 1320, n1 = v => Math.round(v * 10) / 10;
const SWAY = [0, 62, 78, 26, -42, -78, -54, 0];
/** Landmark spots in page units, mirrored in even worlds. */
export const spots = m => SWAY.map((x, i) => [400 + x * (m ? -1 : 1), H - (260 + i * 130)]);
const roadPts = m => [[400, H + 30], [400, H - 102], ...spots(m), [400, -30]];
/** Centre of the road at a height, same easing as the shell's path. */
export const roadAt = (y, m) => { const p = roadPts(m); for (let i = 1; i < p.length; i++) if (y >= p[i][1]) { const a = p[i - 1], b = p[i]; let lo2 = 0, hi2 = 1; for (let k = 0; k < 22; k++) { const t = (lo2 + hi2) / 2, u = 1 - t, mid = (a[1] + b[1]) / 2, Y = a[1] * u * u * u + mid * 3 * u * t + b[1] * t * t * t; if (Y > y) lo2 = t; else hi2 = t; } const t = lo2, u = 1 - t; return a[0] * (u * u * u + 3 * u * u * t) + b[0] * (3 * u * t * t + t * t * t); } return 400; };
const roadPath = (m, dx = 0) => { const p = roadPts(m); return p.map(([x, y], i) => { if (!i) return `M${x + dx} ${y}`; const q = p[i - 1], mid = (q[1] + y) / 2; return `C${q[0] + dx} ${mid} ${x + dx} ${mid} ${x + dx} ${y}`; }).join(''); };
const smooth = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Width of the road: broad at our feet, narrower far off, never even. */
const wide = y => (26 + 20 * y / H) * (1 + .1 * Math.sin(y / 37) + .07 * Math.sin(y / 13.7));
const ribbon = (m, k, dx = 0, y0 = -30, y1 = H + 30) => { const L = [], Q = []; for (let y = y1; y >= y0; y -= 12) { const x = roadAt(Math.max(-30, Math.min(H + 30, y)), m) + dx * wide(y) / 46, w = wide(y) * k / 2; L.push(`${n1(x - w)} ${y}`); Q.unshift(`${n1(x + w)} ${y}`); } return `M${[...L, ...Q].join('L')}Z`; };
/** The road, worn into the ground: a shaded lip on the side of the light, a pale crown, two ruts, and turf growing over its edges. o.paved: laid stones. */
export function road(c, m, seed = 3, o = {}) {
  const r = rng(seed), dark = o.dark ?? lo(c, .4); let s = path(ribbon(m, 1.22), mix(dark, o.verge ?? dark, .5), 'opacity=".55"') + path(ribbon(m, 1), dark) + path(ribbon(m, .9, 3), c) + path(ribbon(m, .3, 9), hi(c, o.glow ?? .35), 'opacity=".8"');
  if (o.paved) for (let y = H + 10; y > -10; y -= 11) { const x = roadAt(y, m), w = wide(y); for (let i = 0; i < 3; i++) s += shape(`${n1(x - w * .42 + i * w * .29 + r() * 3)},${n1(y + r() * 3)}! ${n1(x - w * .42 + (i + .86) * w * .29)},${n1(y + r() * 3)}! ${n1(x - w * .42 + (i + .86) * w * .29 - 1)},${n1(y + 8)}! ${n1(x - w * .42 + i * w * .29)},${n1(y + 8)}!`, r() < .5 ? hi(c, .22 + .2 * r()) : lo(c, .08 + .14 * r())); }
  else { s += path(ribbon(m, .07, -11), dark, 'opacity=".45"') + path(ribbon(m, .06, 13), dark, 'opacity=".4"'); for (let y = H; y > 0; y -= 31) s += `<ellipse cx="${n1(roadAt(y, m) + (r() - .5) * wide(y) * .7)}" cy="${y}" rx="${n1(3 + r() * 5)}" ry="${n1(2 + r() * 2.5)}" fill="${r() < .5 ? hi(c, .5) : dark}" opacity=".7"/>`; }
  let t = ''; for (let y = 8; y < H; y += 15) for (const d of [-1, 1]) if (r() < .72) { const x = roadAt(y, m) + d * wide(y) * .52, k = .5 + y / H; t += grass(Math.round(y * 7 + d), 4, x - 9 * k, x + 9 * k, y, y + 5, 13 * k, o.tufts ?? ['#2f7356', '#6aa457', '#9cc659']); }
  return s + t;
}
/** One fold of the land, coming in from side s. Bright along the crest, falling into shade (or mist, far off) before the next fold covers it. */
function fold({ s, y0, y1, hump = 40, c, deep, len = 300, seed = 1, rim }) {
  const r = rng(seed), a = r() * 6, f = x => { const t = s < 0 ? clamp(x / 800, -.1, 1.1) : clamp(1 - x / 800, -.1, 1.1); return y0 + (y1 - y0) * smooth(clamp(t)) - hump * Math.sin(Math.PI * clamp(t * 1.25)) + 7 * Math.sin(x / 83 + a) + 3 * Math.sin(x / 31 + a * 2); };
  const P = (dy, x0 = -30, x1 = 830) => { let d = ''; for (let x = x0; x <= x1; x += 20) d += `L${x} ${n1(f(x) + dy)}`; return d.slice(1); }, top = Math.min(y0, y1) - hump, g = id('g');
  let bands = ''; for (let i = 0; i < 9; i++) { const x = r() * 800, dy = 26 + r() * len * .7, l = 60 + r() * 150; bands += ink(`${n1(x)},${n1(f(x) + dy)} ${n1(x + l * .5)},${n1(f(x + l * .5) + dy - 5)} ${n1(x + l)},${n1(f(x + l) + dy + 6)}`, r() < .4 ? hi(c, .16) : deep, 8 + r() * 16, `opacity="${n1(.25 + .3 * r())}"`); }
  return { f, art: `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${s < 0 ? 200 : 330}" y1="${top}" x2="${s < 0 ? 420 : 520}" y2="${top + len + hump}"><stop offset="0" stop-color="${hi(c, .34)}"/><stop offset=".26" stop-color="${c}"/><stop offset=".62" stop-color="${deep}"/><stop offset="1" stop-color="${lo(deep, .26)}"/></linearGradient>` + path(`M${P(0)}L830 ${H + 60}L-30 ${H + 60}Z`, `url(#${g})`) + path(`M${P(0)}L${P(20).split('L').reverse().join('L')}Z`, rim ?? hi(c, .4), 'opacity=".36"') + bands };
}
/** Everything that stands up throws one of these: long, to the right and a little toward us. h: how tall it is, w: how wide. */
const cast = (x, y, h, w, c, a = .34) => shape(`${n1(x - w * .5)},${y - 3} ${n1(x + w * .2)},${n1(y - w * .16)} ${n1(x + h * .8)},${n1(y + h * .2 - w * .2)} ${n1(x + h * 1.35)},${n1(y + h * .44)} ${n1(x + h * .9)},${n1(y + h * .4 + w * .06)} ${n1(x + w * .2)},${n1(y + w * .14)}`, c, `opacity="${a}"`);
/** Things stand in order of height on the page, so nearer ones cover farther ones. Each entry: [y, art]. */
const order = list => list.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
const tall = (x, y, h, cols, seed) => shape(rib(`${x},${y} ${x},${y - h * .3}`, [h * .07, h * .05]), '#4a3634') + leaves(x, y - h * .56, h * .17, h * .46, cols, seed, { n: 26, k: .95 });
const stone = (x, y, s, c, sh) => cast(x, y, s * .9, s * 1.5, sh) + at(shape('-20,10 -19,-6 -8,-19 7,-18 19,-5 21,10', c) + dryShape('4,-20 9,-18 21,-5 23,12 5,12 11,-5', lo(c, .36)) + ink('-14,-7 -5,-15 4,-15', hi(c, .6), 5), x, y, s / 20);
/** A wood: one or two big masses and a straggler, never a row. */
const wood = (x, y, s, cols, seed, sh) => [[x - s * .5, y - s * .1, s * .8], [x + s * .55, y, s * .62], [x, y + s * .16, s]].map(([X, Y, q], i) => cast(X, Y, q * 1.1, q * 1.5, sh, .28) + leaves(X, Y - q * .52, q, q * .72, cols, seed + i, { n: 24, k: 1 })).join('');
const deer = (x, y, k, c = '#9a6440', f = 1, low = 0) => at(shape(rib('-26,-34 0,-38 24,-34', [22, 20, 19]), c) + [[-28, -30], [-20, -28], [16, -28], [25, -30]].map(([a, b], i) => ink(`${a},${b} ${a + (i % 2 ? 2 : -2)},-14 ${a},0`, lo(c, i % 2 ? .1 : .3), 6)).join('') + (low ? ink('24,-38 40,-28 48,-10', c, 13) + shape('42,-14 52,-12 60,-2 50,2', c) : ink('22,-36 36,-52 38,-64', c, 13) + shape('32,-70 44,-72 58,-64 50,-58 36,-58', c) + line('36,-70 30,-84 34,-94', '#5b3a32', 3) + line('40,-71 44,-86 52,-92', '#5b3a32', 3)) + ink('-30,-42 0,-46 22,-40', hi(c, .45), 5), x, y, k, 0, f);
/** Planks laid along the road itself from y1 up to y0, rising a little in the middle, set on stone at both banks. */
function bridge(y0, y1, m, { plank = '#c08e5a', rail = '#a84a36', stone: st = '#9aa79a', shade = '#2f6f78', rise = 16 } = {}) {
  const k = y => 16 * 0 - rise * Math.sin(Math.PI * clamp((y - y0) / (y1 - y0))), e = (y, d) => [n1(roadAt(y, m) + d * (wide(y) * .5 + 7)), n1(y + k(y))], side = (d, dy = 0) => { const q = []; for (let i = 0; i <= 8; i++) { const [x, y] = e(y0 + (y1 - y0) * i / 8, d); q.push(`${x},${n1(y + dy)}`); } return q; };
  const pier = y => { const [a, b] = e(y, -1), [c, d] = e(y, 1); return shape(`${a - 12},${b - 8}! ${c + 12},${d - 8}! ${c + 15},${d + 20}! ${a - 15},${b + 20}!`, st) + shape(`${(a + c) / 2},${d - 2}! ${c + 12},${d - 8}! ${c + 15},${d + 20}! ${(a + c) / 2},${d + 20}!`, lo(st, .3)); };
  let s = shape(`${side(-1, 26).map((p, i) => p.replace(/^[^,]+/, v => +v + 16)).join(' ')} ${side(1, 34).map(p => p.replace(/^[^,]+/, v => +v + 34)).reverse().join(' ')}`, shade, 'opacity=".5"') + pier(y0) + pier(y1) + shape(`${side(-1).map((p, i) => p + (i % 8 ? '' : '!')).join(' ')} ${side(1).reverse().map((p, i) => p + (i % 8 ? '' : '!')).join(' ')}`, lo(plank, .5));
  for (let y = y0; y < y1; y += 9) { const [a, b] = e(y, -1), [c, d] = e(y, 1); s += ink(`${a - 3},${b + 4} ${(a + c) / 2},${(b + d) / 2 + 4} ${c + 3},${d + 4}`, Math.round(y) % 2 ? plank : hi(plank, .28), 8.5); }
  for (const d of [-1, 1]) { s += line(side(d, -20).join(' '), rail, 6) + line(side(d, -23).join(' '), hi(rail, .4), 2); for (let i = 0; i <= 4; i++) { const [x, y] = e(y0 + (y1 - y0) * i / 4, d); s += line(`${x},${y + 3} ${x},${y - 25}`, lo(rail, d < 0 ? .1 : .35), i % 4 ? 5 : 8) + (i % 4 ? '' : disc(x, y - 28, 6.5, rail) + disc(x - 2, y - 30, 2.4, hi(rail, .6))); } }
  return s;
}
/** Running water across the land. way: middle line, w: half widths. */
const river = (way, w, c, bank) => path(flowBand(way, w.map(v => v + 11)), bank) + path(flowBand(way, w.map(v => v + 4)), lo(c[1], .25)) + path(flowBand(way, w), c[1]);
function flowBand(way, w) { const p = rib(way, w.map(v => v * 2), 0); return 'M' + p.map(q => `${n1(q.x)} ${n1(q.y)}`).join('L') + 'Z'; }
/** Flooded rice steps wrapped round a slope, each a shallow bank lower than the last, each holding a piece of the sky. c: [bank, water, light, shoots] */
const paddies = (x, y, w, c) => [4, 3, 2, 1, 0].map(i => { const k = 1 - i * .13, Y = y - i * 17, h = w * k / 2, X = x + (i % 2 ? 1 : -1) * w * .02 + i * w * .035, e = (q, dy) => `${n1(X - h * q)},${n1(Y - 9 * q + dy)} ${n1(X - h * .62 * q)},${n1(Y - 17 * q + dy)} ${n1(X + h * .1)},${n1(Y - 12 * q + dy)} ${n1(X + h * .6 * q)},${n1(Y - 19 * q + dy)} ${n1(X + h * q)},${n1(Y - 8 * q + dy)} ${n1(X + h * .78 * q)},${n1(Y + 8 * q + dy)} ${n1(X + h * .2)},${n1(Y + 15 * q + dy)} ${n1(X - h * .5 * q)},${n1(Y + 9 * q + dy)}`;
  return shape(e(1, 9), lo(c[0], .38)) + shape(e(1, 0), c[0]) + shape(e(.9, 0), c[1]) + ink(`${n1(X - h * .7)},${Y - 8} ${n1(X - h * .1)},${Y - 5} ${n1(X + h * .5)},${Y - 9}`, c[2], 7) + Array.from({ length: 8 }, (_, j) => line(`${n1(X - h * .62 + j * h * .17)},${n1(Y + 5 + 3 * Math.sin(j))} ${n1(X - h * .62 + j * h * .17 + 1)},${n1(Y - 1 + 3 * Math.sin(j))}`, c[3], 2.2)).join(''); }).join('');
/** Landscape from far to near. o.folds: [side, y0, y1, hump, seed]; o.ramp: ground colour from far to near; o.deep the same for the shade. */
function land(o) {
  const q = (R2, t) => { const u = t * (R2.length - 1), i = Math.min(R2.length - 2, Math.floor(u)); return mix(R2[i], R2[i + 1], u - i); };
  return o.folds.map(([s, y0, y1, hump, seed, after = ''], i) => { const t = clamp((y0 + y1) / 2 / H); return fold({ s, y0, y1, hump, seed, c: q(o.ramp, t), deep: q(o.deep, t), len: o.len ?? 230, rim: o.rim }).art + after; }).join('');
}
const veil = (c0, a0, y0, y1) => { const g = id('v'); return `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${c0}" stop-opacity="${a0}"/><stop offset="1" stop-color="${c0}" stop-opacity="0"/></linearGradient><rect x="-30" y="${Math.min(y0, y1)}" width="860" height="${Math.abs(y1 - y0)}" fill="url(#${g})"/>`; };
/** One warm patch where the light gets through. */
const sunpool = (x, y, w, c = '#ffe08a', a = .55) => `<g filter="url(#b12)" opacity="${a}">${shape(`${x - w},${y + w * .1} ${x - w * .4},${y - w * .24} ${x + w * .3},${y - w * .3} ${x + w},${y - w * .06} ${x + w * .6},${y + w * .22} ${x - w * .2},${y + w * .3}`, c)}</g>`;
/** The shadow of a cloud passing over. */
const overcast = (x, y, w, h, c, a = .2) => `<g filter="url(#b12)" opacity="${a}">${shape(`${x - w},${y} ${x - w * .6},${y - h * .7} ${x - w * .1},${y - h * .5} ${x + w * .4},${y - h} ${x + w},${y - h * .2} ${x + w * .7},${y + h * .7} ${x},${y + h * .5} ${x - w * .5},${y + h * .9}`, c)}</g>`;

export const maps = {
  // early morning, the sun just over the left ridge
  w1() {
    const m = false, sh = '#1d5250', G = ['#215c4c', '#3f8a50', '#a8cf5e'], F = ['#4f8f78', '#7fb673', '#d6e08c'], K = ['#1f5648', '#4a8f4a', '#c9d560'], bx = y => roadAt(y, m);
    const way = '-40,716 110,752 240,716 380,742 520,752 660,706 840,742', wat = [30, 34, 40, 44, 42, 40, 46];
    return land({ ramp: ['#dfe09a', '#bfd680', '#8fc062', '#6fae55', '#4f9650'], deep: ['#a9cf9a', '#6fae78', '#3f8a5c', '#2f7552', '#225f4c'], folds: [[-1, 10, 90, 20, 3, peak(150, 190, 260, 250, '#8fbdb0', 11, { dark: '#5f979c', cuts: 12, from: .4, round: .5 }) + peak(640, 180, 320, 300, '#9cc4b4', 16, { dark: '#6a9fa0', cuts: 14, from: .4, round: .45 }) + halo(170, -10, 420, '#fff0b8', .9) + mist(420, 120, 520, 50, '#fff3d0', .95)], [1, 120, 250, 46, 5], [-1, 236, 400, 60, 8, mist(700, 300, 300, 30, '#fff3d0', .6)], [1, 372, 520, 56, 12], [-1, 520, 690, 50, 15, river(way, wat, ['', '#62b3c0'], '#5f8f58')], [1, 770, 880, 26, 21], [-1, 830, 1040, 64, 25], [1, 1010, 1190, 58, 31], [-1, 1180, 1330, 50, 37]] })
      + overcast(620, 560, 230, 60, sh, .3) + overcast(250, 1130, 260, 70, sh, .3)
      + `<g>${ripples(4, 34, -20, 800, 722, 772, ['#e9f8ee', '#bfe6e2', '#2f8297'])}${[[300, 740, 15], [330, 752, 10], [560, 728, 16]].map(([x, y, s]) => stone(x, y, s, '#8ba39a', sh) + ink(`${x - s * 1.5},${y + s * .6} ${x},${y + s * .9} ${x + s * 2},${y + s * .5}`, '#eefaf0', 4)).join('')}</g>`
      + sunpool(420, 1090, 190) + sunpool(360, 620, 150, '#ffe08a', .4) + road('#e9cd94', m, 3, { verge: '#4f8a4a' })
      // the prints of something very large, going up to the ridge where the mountain sleeps
      + [[250, 1030, -14], [316, 984, -6], [246, 936, -16]].map(([x, y, a]) => at(shape('-26,14 -30,-6 -16,-20 8,-20 26,-8 24,14 0,22', '#2f7552', 'opacity=".75"') + shape('-20,12 -23,-3 -12,-13 8,-13 20,-4 18,11 0,16', '#9fd6d6') + [[-26, -24], [-9, -31], [9, -31], [25, -22]].map(([u, v]) => `<ellipse cx="${u}" cy="${v}" rx="7" ry="6" fill="#4a9a8a"/>`).join(''), x, y, .82, a)).join('')
      + order([[744, bridge(686, 800, m)], [470, paddies(556, 470, 180, ['#6fa64e', '#7fc0c4', '#e9f4dc', '#2f7552'])], [300, paddies(262, 322, 120, ['#8fbf6a', '#a5d4cc', '#fff6d8', '#5f9a5c'])],
        [1300, wood(196, 1316, 120, G, 3, sh)], [1310, wood(640, 1330, 96, G, 9, sh)], [960, wood(622, 1016, 92, G, 14, sh)], [1010, wood(150, 1000, 80, G, 17, sh)], [770, wood(640, 780, 54, G, 20, sh)], [640, wood(70, 640, 96, G, 19, sh)], [600, tall(226, 610, 128, K, 23)], [604, cast(226, 612, 120, 40, sh) + tall(262, 622, 96, G, 24)], [420, wood(196, 452, 62, F, 28, sh)], [250, wood(590, 272, 54, F, 33, sh)], [372, wood(604, 386, 50, ['#3f8a70', '#6fae66', '#c9d97c'], 36, sh)], [200, cast(262, 214, 70, 26, sh, .22) + tall(262, 214, 84, F, 35)],
        // the great old tree, with a stone that hums beneath it
        [1216, cast(556, 1224, 190, 120, sh) + oldPine(556, 1224, 210, 1, ['#4a3634', '#1f5648', '#35795a', '#a8c45c'], 8)], [1232, halo(602, 1224, 44, '#fff0a0', .9) + stone(602, 1232, 13, '#e9dfae', sh) + ink('596,1222 602,1230 608,1221', '#e0882f', 3)],
        [872, cast(330, 868, 60, 90, sh) + hut(318, 876, .5, { roof: '#b8583c', lamps: false, light: '#c9a468' })], [846, cast(262, 842, 46, 70, sh) + hut(246, 848, .38, { roof: '#5b7f88', lamps: false, light: '#c9a468' })], [892, cast(566, 902, 90, 40, sh) + tree(566, 902, 96, K, 41)],
        [1120, deer(326, 1130, .6) + cast(326, 1130, 40, 30, sh)], [1148, deer(262, 1150, .54, '#a9734a', -1, 1)], [560, stone(470, 566, 15, '#9aa99c', sh)], [1060, stone(222, 1076, 20, '#8ba39a', sh)], [1276, stone(352, 1284, 12, '#8ba39a', sh)]])
      + edgeGrass(33, 90, 200, 600, 180, 1300, ['#2f7552', '#a8cf5e', '#5fa055']) + petals(31, 20, 200, 600, 820, 1300, ['#fff3c4', '#f6e08a', '#f2b0a0', '#ffffff'], 4.4)
      + veil('#ffe6a4', .62, 0, 430) + mist(120, 560, 240, 22, '#fff6e0', .6) + mist(690, 880, 220, 20, '#fff6e0', .55) + mist(60, 1180, 200, 22, '#eef6dc', .5);
  },
  // blue dusk: afterglow behind the left ridge, and every window throws its own light on the ground
  w2() {
    const m = true, sh = '#141f4c', G = ['#18344c', '#2c5a60', '#7f9a68'], F = ['#3f4f80', '#5f6f92', '#c99a8c'], road2 = y => roadAt(y, m);
    const home = (x, y, k, i = 0) => cast(x + 60 * k, y - 2, 120 * k, 170 * k, sh, .4) + hut(x, y, k, { roof: ['#3f5688', '#6a4470', '#2f4a78', '#8a4050'][i % 4], wall: '#b4979c', wood: '#4a2c3c', light: '#ffc968', lamps: false }) + halo(x + 70 * k, y - 10 * k, 130 * k, '#ffb050', .42), glow = (x, y, k) => halo(x, y, 70 * k, '#ffb450', .6) + `<ellipse cx="${x + 6}" cy="${y + 44 * k}" rx="${40 * k}" ry="${11 * k}" fill="#ffb860" opacity=".5"/>` + line(`${x},${y + 46 * k} ${x},${y - 34 * k} ${x + 14 * k},${y - 40 * k}`, '#3a2438', 5 * k) + lantern(x + 14 * k, y + 2 * k, k * .8, '#ffb04a');
    const wat = [34, 30, 34, 38, 36, 32, 34], way = '-40,560 120,610 260,640 400,628 540,600 680,640 840,690';
    return land({ ramp: ['#a98a9c', '#6f7398', '#4a6a86', '#3a5f72', '#2c5060'], deep: ['#6a6490', '#435384', '#2b4468', '#21405a', '#182f4a'], folds: [[-1, 20, 100, 24, 3, peak(190, 190, 300, 250, '#6a6f9c', 11, { dark: '#4f5888', cuts: 12, from: .4, round: .5 }) + halo(260, -20, 460, '#ffc090', .85) + mist(400, 120, 520, 46, '#f0b49c', .8)], [1, 150, 280, 50, 6], [-1, 290, 430, 56, 9, mist(160, 340, 300, 24, '#c9a0a8', .5)], [1, 430, 580, 46, 13, river(way, wat, ['', '#3f6c98'], '#2c4a60') + ripples(4, 30, 0, 800, 596, 660, ['#ffc890', '#8fb0cc', '#264a78'])], [-1, 690, 830, 40, 18], [1, 850, 1030, 60, 24], [-1, 1020, 1180, 56, 30], [1, 1190, 1330, 46, 36]] })
      + sunpool(400, 1090, 180, '#ffb060', .42) + sunpool(420, 820, 150, '#ffb060', .36) + sunpool(400, 300, 170, '#ffc080', .36) + road('#a08a98', m, 5, { paved: 1, dark: '#3f4670', verge: '#2c4a60', glow: .5, tufts: G })
      + [[186, 606, 1], [300, 640, .9], [560, 604, 1], [500, 622, .7]].map(([x, y, k]) => shape(`${x - 16 * k},${y + 9 * k} ${x},${y + 13 * k} ${x + 16 * k},${y + 9 * k} ${x},${y + 5 * k}`, '#e8788a') + halo(x, y, 34 * k, '#ffc060', .8) + disc(x, y + 1, 7 * k, '#fff0b8')).join('')
      + order([[690, bridge(556, 700, m, { plank: '#8a6070', rail: '#c8503c', stone: '#6a7090', shade: '#1f3a68' })],
        ...[[250, 250, .38, 1], [330, 214, .3, 2], [486, 260, .36, 0], [556, 300, .42, 3], [226, 372, .44, 0], [560, 448, .5, 1], [212, 500, .42, 3], [560, 790, .54, 2], [176, 806, .5, 1], [214, 906, .5, 0], [530, 964, .62, 3], [196, 1130, .66, 2], [560, 1200, .6, 0]].map(([x, y, k, i]) => [y, home(x, y, k, i)]),
        [330, wood(90, 330, 74, F, 5, sh)], [480, wood(720, 490, 84, G, 9, sh)], [760, wood(80, 760, 88, G, 14, sh)], [900, wood(730, 900, 96, G, 19, sh)], [1060, wood(60, 1060, 100, G, 23, sh)], [1270, cast(300, 1276, 150, 60, sh) + oldPine(300, 1276, 190, -1, ['#241f3c', '#18344c', '#2c5a60', '#7f9a68'], 7)], [1180, wood(740, 1180, 90, G, 28, sh)],
        ...[200, 470, 760, 900, 1040, 1170, 1290].map((y, i) => [y + 40, glow(road2(y) + (i % 2 ? 1 : -1) * (wide(y) * .5 + 15), y, .62 + y / 3400)]),
        // a shadow comes up the lane with nobody in front of it
        [1236, shape('452,1240 470,1230 500,1238 540,1262 566,1276! 580,1270 596,1280 590,1294 572,1294 556,1284 520,1272 480,1252', '#0a1030', 'opacity=".8"')]])
      + [[260, 90, .8], [420, 60, .6], [520, 150, .7], [330, 150, .5]].map(([x, y, k]) => halo(x, y, 40 * k, '#ffb450', .7) + shape(`${x - 9 * k},${y + 11 * k}! ${x - 12 * k},${y - 6 * k} ${x},${y - 15 * k} ${x + 12 * k},${y - 6 * k} ${x + 9 * k},${y + 11 * k}!`, '#ffd07a')).join('')
      + edgeGrass(33, 60, 200, 600, 700, 1300, G) + veil('#ffb48c', .42, 0, 360) + overcast(620, 1080, 240, 70, sh, .3);
  },
};
function edgeGrass(seed, n, x0, x1, y0, y1, cols) { const r = rng(seed); return Array.from({ length: Math.round(n / 5) }, (_, i) => { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), k = .45 + y / H; return grass(seed + i, 6, x - 16 * k, x + 16 * k, y - 3, y + 4, 19 * k, cols); }).join(''); }
export const mapLayers = w => [[maps[w](), { seed: 7, flat: -4, sizes: [26, 13, 7, 4, 2.4], keep: .22, focus: spots(w === 'w2' || w === 'w4' || w === 'w6').map(([x, y]) => [x * 1.3, y * 1.3, 210]) }]];
void dryShape; void form; void stars; void fire; void house; void lantern; void stroke; void pineTree; void cumulus; void smooth;
