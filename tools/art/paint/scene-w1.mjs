// World 1, Valley of First Light: dawn gold and fresh green. 1080 x 1920. `back` is opaque, `front` floats above it for parallax.
import { at, ink, lit, path, ridge, shape } from './kit.mjs';
import { mo } from './mo.mjs';
import { otter } from './otter.mjs';
import { bird, cumulus, current, disc, edge, grass, halo, house, hut, leaves, mist, oldPine, paint, peak, petals, pines, range, ripples, sky, streaks, wash, woods } from './land.mjs';
export const green = ['#2a6a52', '#4f9a55', '#a3cf62'];
const STONES = [[430, 1500, 22], [470, 1530, 15], [576, 1596, 24], [380, 1660, 26], [430, 1700, 17]];
const cloud = ['#9aa9cc', '#d3c2cd', '#fbe3cb', '#fffaf0'];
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
    + paint(path('M500 1262C574 1270 654 1290 630 1332C596 1382 476 1396 470 1448C470 1508 656 1548 736 1632C812 1716 796 1830 764 1960H240C306 1850 330 1774 276 1700C214 1616 166 1562 192 1474C220 1388 408 1368 456 1326C486 1300 470 1276 462 1262Z', '#6f8a52') + path('M506 1262C566 1271 644 1290 620 1329C586 1376 462 1393 457 1449C456 1516 646 1556 724 1637C800 1718 782 1830 752 1960H254C318 1850 342 1772 288 1695C226 1612 176 1560 202 1477C230 1394 414 1372 463 1328C493 1302 475 1276 466 1262Z', '#3f7a6a') + wash('M508 1262C560 1272 636 1290 612 1326C580 1370 452 1390 448 1450C446 1520 640 1560 716 1640C790 1720 770 1830 740 1960H270C330 1850 356 1770 300 1690C240 1610 190 1560 214 1480C240 1400 420 1376 470 1330C500 1304 480 1276 470 1262Z', '#fff3cb', '#3f97ab', 1262, 1920) + `<clipPath id="bed"><path d="M508 1262C560 1272 636 1290 612 1326C580 1370 452 1390 448 1450C446 1520 640 1560 716 1640C790 1720 770 1830 740 1960H270C330 1850 356 1770 300 1690C240 1610 190 1560 214 1480C240 1400 420 1376 470 1330C500 1304 480 1276 470 1262Z"/></clipPath><g clip-path="url(#bed)">${current(5, '489,1262 540,1310 440,1390 332,1460 360,1560 500,1660 540,1780 505,1960', [16, 64, 76, 112, 150, 190, 200, 200], 64, ['#fffbe4', '#dff4ea', '#7cc6cb', '#2f8297'], STONES)}</g>`)
    + edge(STONES.map(([x, y, r]) => shape(`${x - r},${y + r * .5} ${x - r * .7},${y - r * .4} ${x},${y - r * .7} ${x + r * .8},${y - r * .3} ${x + r},${y + r * .5}`, '#8aa39a') + shape(`${x},${y - r * .6} ${x + r * .8},${y - r * .3} ${x + r},${y + r * .5} ${x + r * .2},${y + r * .4}`, '#5f7f80')).join(''))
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

const dawn = { cast: '#dfe6e0', by: .5, rim: '#fff2b8', dx: 5, dy: 5, wash: .3 };
// Mo and Dot on the near bank, seen whole, on their way
const walkers = `<g fill="#3f7f4e" opacity=".55"><ellipse cx="862" cy="1690" rx="74" ry="9"/><ellipse cx="766" cy="1716" rx="50" ry="7"/></g>` + at(lit(mo('walk'), { ...dawn, dx: 12, dy: 9 }), 964, 1494, .235, 0, -1) + at(lit(otter('run'), { ...dawn, dx: 14, dy: 10 }), 808, 1634, .15, 0, -1);
export const layers = () => [[back() + front(), { seed: 3, focus: [[470, 1480, 420], [570, 720, 200], [180, 1350, 190], [900, 1350, 160]] }], [walkers + grass(91, 26, 780, 930, 1690, 1704, 24, ['#2f7356', '#6aa457', '#9cc659']) + grass(92, 18, 700, 812, 1714, 1724, 20, ['#2f7356', '#6aa457', '#9cc659'])]];
