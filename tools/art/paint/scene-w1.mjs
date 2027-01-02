// World 1, Valley of First Light: dawn gold and fresh green. 1080 x 1920. `back` is opaque, `front` floats above it for parallax.
import { at, ink, path, rib, ridge, rng, shape } from './kit.mjs';
import { space } from './space.mjs';
import { bird, cumulus, current, disc, edge, grass, halo, house, hut, leaves, mist, oldPine, paint, peak, petals, pines, range, ripples, sky, streaks, wash, woods } from './land.mjs';
export const green = ['#2a6a52', '#4f9a55', '#a3cf62'];
const STONES = [[420, 1500, 26], [470, 1524, 14], [548, 1668, 22], [372, 1690, 30]];
const cloud = ['#9aa9cc', '#d3c2cd', '#fbe3cb', '#fffaf0'];
const S = space({ hz: 1236, H: 20 });
/** A flooded field on the slope: four pools between banks, as the character is written. The far pair lies one step higher, so the slope shows. x: left edge, z: near edge, w and d: size in metres. */
const field = (x, z, w, d, seed) => { const r = rng(seed), b = .09, out = [], zm = z + d * .5, q = (x0, x1, z0, z1, y, c, o = '') => S.soft([[x0, y, z0], [x0, y, (z0 + z1) / 2], [x0, y, z1], [(x0 + x1) / 2, y, z1], [x1, y, z1], [x1, y, (z0 + z1) / 2], [x1, y, z0], [(x0 + x1) / 2, y, z0]], c, o);
  const X = [x, x + w * .5, x + w];
  out.push(q(x - w * .08, x + w * 1.1, z - d * .1, z + d * 1.06, -.9, '#5f9a4c', 'opacity=".8"'));
  for (const [z0, z1, y] of [[zm, z + d, 1.2], [z, zm, 0]]) { // far step first
    out.push(S.quad([[x - w * .03, y - 1.3, z0], [x - w * .03, y + .1, z0], [x + w * 1.03, y + .1, z0], [x + w * 1.03, y - 1.3, z0]], '#5b7a42'), q(x - w * .03, x + w * 1.03, z0, z1, y, '#a9c45e'), S.run([[x - w * .02, y + .1, z0], [x + w * .5, y + .15, z0], [x + w * 1.02, y + .1, z0]], '#e6e58e', 5));
    for (const k of [0, 1]) { const x0 = X[k] + w * b * .5, x1 = X[k + 1] - w * b * .5, a = z0 + d * .07, e = z1 - d * .05; out.push(q(x0, x1, a, e, y - .1, k ? '#8fcbd0' : '#bfe4dc'), S.run([[x0 + w * .03, y, e - d * .05], [(x0 + x1) / 2, y, e - d * .03], [x1 - w * .04, y, e - d * .06]], '#5f9fa4', 3.4), S.run([[x0 + w * .05, y, a + d * .16], [(x0 + x1) / 2, y, a + d * .18], [x1 - w * .08, y, a + d * .15]], '#fff3cf', 5));
      for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const u = x0 + (x1 - x0) * (i + .5 + .3 * (r() - .5)) / 7, v = a + (e - a) * (row + .6) / 4.3, [px, py] = S.V(u, y, v); out.push(ink(`${px.toFixed(1)},${py.toFixed(1)} ${(px + 1).toFixed(1)},${(py - 4).toFixed(1)} ${(px + 2 * (r() - .3)).toFixed(1)},${(py - 8).toFixed(1)}`, i % 3 ? '#4f9a55' : '#7fb85c', 3.4)); } } }
  return out.join(''); };
export const back = () => {
  const hillA = x => 1236 - 60 * Math.exp(-(((x - 60) / 260) ** 2)) - 90 * Math.exp(-(((x - 1060) / 300) ** 2)) + 10 * Math.sin(x / 60);
  const hillB = x => 1370 - 70 * Math.exp(-(((x + 20) / 300) ** 2)) - 60 * Math.exp(-(((x - 1100) / 320) ** 2)) + 8 * Math.sin(x / 45);
  const along = (f, y) => 'M-20 ' + f(-20) + Array.from({ length: 29 }, (_, i) => `L${i * 40 - 20} ${f(i * 40 - 20).toFixed(1)}`).join('') + `L1120 ${y}L-20 ${y}Z`;
  return sky([[0, '#3d8fae'], [.2, '#7cc0cb'], [.4, '#c8e3cf'], [.55, '#fbe8b8'], [.66, '#fbd08f'], [1, '#f6c98c']])
    + halo(286, 770, 620, '#fff3c0', 1) + disc(286, 760, 84, '#fffbe8')
    + paint(streaks(4, 8, 0, 150, 1080, 200, '#eaf7ee', .5) + streaks(9, 7, 0, 420, 900, 160, '#fff3d6', .75))
    + paint(cumulus(840, 1010, 860, 600, 12, cloud, { n: 46, lean: -.05, size: 1.25 }) + cumulus(40, 1010, 520, 190, 31, cloud, { n: 20, size: 1.2 }))
    + paint(range(5, 1010, 120, '#b9d2cf', { foot: 170 }) + peak(120, 1180, 300, 330, '#a7c9c6', 21, { dark: '#8ab3ba', cuts: 14 }) + peak(980, 1190, 380, 320, '#a7c9c6', 23, { round: .5, dark: '#8ab3ba', cuts: 14 }))
    + mist(540, 1080, 700, 90, '#fff0cf', .95)
    + paint(peak(330, 1260, 360, 380, '#85b5ab', 11, { round: .5, ledge: .26, dark: '#5f979c', cuts: 24 }) + peak(808, 1270, 300, 500, '#85b5ab', 16, { round: .42, ledge: .3, skew: -.1, dark: '#5f979c', cuts: 24 }) + peak(566, 1280, 400, 660, '#659f98', 7, { dark: '#3f7a82', cuts: 44, cap: '#fff6e2', capT: .34 }))
    + mist(180, 1210, 420, 70, '#fff2d2', 1) + mist(840, 1206, 460, 76, '#fff2d2', 1) + mist(520, 1130, 260, 26, '#fff2d2', .7) + mist(620, 1030, 200, 16, '#fff2d2', .5)
    + paint(path(along(hillA, 1940), '#8cbf78') + woods(5, hillA, -20, 380, 46, 40, ['#4a8f72', '#74b070', '#b9d77e']) + woods(8, hillA, 720, 1110, 46, 44, ['#4a8f72', '#74b070', '#b9d77e']))
    + mist(540, 1262, 520, 40, '#fff6dc', .8)
    + paint(path(along(hillB, 1940), '#a5cc68') + [[0, 1420, 420, 20], [60, 1470, 360, 16], [700, 1430, 420, 20], [760, 1490, 360, 16], [20, 1530, 300, 16], [830, 1560, 280, 16]].map(([x, y, w, t], i) => ink(`${x},${y} ${x + w * .4},${y - 24} ${x + w},${y + 6}`, i % 2 ? '#86b85a' : '#c9de7c', t)).join(''))
    + edge(house(232, 1352, .92, { roof: '#5b7f88' }) + hut(120, 1392, .8, { roof: '#b8583c', lamps: false, light: '#a8875c' }) + grass(95, 30, 30, 250, 1382, 1398, 14, ['#4f9457', '#7fb85c']) + house(906, 1364, .86, { roof: '#5b7f88' }) + pines(3, [[60, 1380, 96], [318, 1372, 74], [826, 1380, 88], [986, 1376, 110], [1040, 1390, 84]], '#35705a', '#5d9a68'))
    + paint(path('M500 1262C574 1270 654 1290 630 1332C596 1382 476 1396 470 1448C470 1508 656 1548 736 1632C812 1716 796 1830 764 1960H240C306 1850 330 1774 276 1700C214 1616 166 1562 192 1474C220 1388 408 1368 456 1326C486 1300 470 1276 462 1262Z', '#a9c068') + path('M506 1262C566 1271 644 1290 620 1329C586 1376 462 1393 457 1449C456 1516 646 1556 724 1637C800 1718 782 1830 752 1960H254C318 1850 342 1772 288 1695C226 1612 176 1560 202 1477C230 1394 414 1372 463 1328C493 1302 475 1276 466 1262Z', '#86ab62') + wash('M508 1262C560 1272 636 1290 612 1326C580 1370 452 1390 448 1450C446 1520 640 1560 716 1640C790 1720 770 1830 740 1960H270C330 1850 356 1770 300 1690C240 1610 190 1560 214 1480C240 1400 420 1376 470 1330C500 1304 480 1276 470 1262Z', '#fff3cb', '#3f97ab', 1262, 1920) + `<clipPath id="bed"><path d="M508 1262C560 1272 636 1290 612 1326C580 1370 452 1390 448 1450C446 1520 640 1560 716 1640C790 1720 770 1830 740 1960H270C330 1850 356 1770 300 1690C240 1610 190 1560 214 1480C240 1400 420 1376 470 1330C500 1304 480 1276 470 1262Z"/></clipPath><g clip-path="url(#bed)">${current(5, '489,1262 540,1310 440,1390 332,1460 360,1560 500,1660 540,1780 505,1960', [16, 64, 76, 112, 150, 190, 200, 200], 30, ['#fffbe4', '#dff4ea', '#7cc6cb', '#2f8297'], STONES)}</g>`)
    + edge(STONES.map(([x, y, r]) => shape(`${x - r},${y + r * .5} ${x - r * .7},${y - r * .4} ${x},${y - r * .7} ${x + r * .8},${y - r * .3} ${x + r},${y + r * .5}`, '#8aa39a') + shape(`${x},${y - r * .6} ${x + r * .8},${y - r * .3} ${x + r},${y + r * .5} ${x + r * .2},${y + r * .4}`, '#5f7f80')).join(''))
    // the first fields: whoever laid them out drew the word for field, and nobody ever asked which came first
    + field(12, 108, 29, 40, 5) + field(-41, 112, 15.5, 30, 6)
    + bird(430, 560, 1.5, '#3f6a78') + bird(486, 530, 1.1, '#3f6a78') + bird(392, 606, 1, '#3f6a78');
};
export const front = () => {
  const L = x => 1500 + 470 * Math.pow(Math.max(0, x + 20) / 420, 2.1), R = x => 1440 + 520 * Math.pow(Math.max(0, 1100 - x) / 440, 2);
  const bank = (f, x0, x1) => `M${x0} 1960` + Array.from({ length: 21 }, (_, i) => { const x = x0 + (x1 - x0) * i / 20; return `L${x.toFixed(0)} ${(f(x) + 6 * Math.sin(x / 19)).toFixed(0)}`; }).join('') + `L${x1} 1960Z`;
  return paint(path(bank(L, -40, 430), '#4f9457') + path(bank(R, 660, 1120), '#4f9457') + ink('-20,1560 120,1600 290,1800', '#7fb85c', 30) + ink('1100,1500 960,1560 800,1770', '#7fb85c', 30))
    + edge(grass(41, 130, -20, 360, L, 0, 44, ['#2f7356', '#6aa457', '#9cc659']) + grass(44, 130, 730, 1100, R, 0, 46, ['#2f7356', '#6aa457', '#9cc659']))
    + paint(oldPine(1010, 1530, 640, -1, ['#4a3634', '#1f5a50', '#35795a', '#86b75c'], 4) + leaves(20, 1600, 130, 80, ['#1f5a50', '#35795a', '#7fb35c'], 3) + leaves(1060, 1560, 110, 64, ['#1f5a50', '#35795a', '#7fb35c'], 9) + leaves(950, 1560, 60, 30, ['#1f5a50', '#35795a', '#7fb35c'], 12, { n: 14 }))
    + edge(grass(51, 70, -30, 330, 1910, 1950, 190, ['#173f42', '#1f5a50', '#2f7356']) + grass(52, 70, 780, 1110, 1910, 1950, 200, ['#173f42', '#1f5a50', '#2f7356'], -.4) + grass(53, 70, 250, 860, 1925, 1960, 90, ['#173f42', '#1f5a50', '#2f7356']))
    + edge(petals(6, 20, 20, 1060, 1180, 1800, ['#f6e08a', '#fff3c4', '#f2b0a0'], 9));
};
void at; void ridge;

/** A white egret, foot at 0,0, facing right. Mo and Dot are not painted here: the game puts them in front of this picture. */
const egret = (x, y, k, f = 1, low = 0) => at(ink('-4,-34 -6,-16 -5,0', '#3f5f5c', 4) + ink('6,-34 8,-18 7,-1', '#3f5f5c', 4) + shape('-44,-36 -26,-54 0,-64 20,-58 24,-46 10,-34 -12,-30! -30,-28', '#fffaf0') + shape('-44,-36 -24,-44 0,-44 22,-50 10,-34 -12,-30 -30,-28', '#b9cdd6')
  + (low ? shape(rib('14,-54 34,-62 46,-44 50,-22', [16, 9, 7, 9], .5), '#fffaf0') + shape('47,-24! 54,-2! 54,-22!', '#d99a3c') : shape(rib('14,-54 30,-70 18,-92 30,-108', [17, 9, 8, 11], .5), '#fffaf0') + shape('32,-112! 60,-104! 33,-104!', '#d99a3c') + ink('24,-110 10,-106 2,-98', '#fffaf0', 4)), x, y, k, 0, f);
const birds = [[650, 1706, 48], [742, 1652, 36]].map(([x, y, l]) => ink(`${x - l},${y} ${x},${y + 4} ${x + l},${y}`, '#e9fbf6', 6, 'opacity=".8"')).join('') + egret(650, 1706, 1, -1) + egret(742, 1652, .78, -1, 1);
export const layers = () => [[back() + front(), { seed: 3, focus: [[470, 1480, 420], [570, 720, 200], [180, 1350, 190], [900, 1350, 160]] }], [birds]];
