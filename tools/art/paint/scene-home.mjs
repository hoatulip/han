// Home: the ink maker's porch at evening, a lake, a small fire. Calm in the middle, because pages of text lie over it.
import { figure } from './brushwork.mjs';
import { at, form, hi, ink, line, lit, lo, path, shape, stroke } from './kit.mjs';
import { otter } from './otter.mjs';
import { bird, cumulus, current, disc, edge, fire, grass, halo, lantern, leaves, mist, paint, peak, pines, range, ripples, sky, stars, streaks, wash, woods } from './land.mjs';
const dusk = ['#6a77a8', '#a99abb', '#e8bda8', '#ffe9c4'], wood = '#7a4a3a';
export const back = () => sky([[0, '#2f5f86'], [.2, '#5f96a8'], [.4, '#b8cdb8'], [.55, '#f6dca6'], [.66, '#f8c48e'], [1, '#f0a67e']])
  + stars(7, 40, 0, 1080, 10, 340, '#fdf2cf', 1.4) + halo(700, 980, 560, '#fff0bc', .95) + disc(700, 1016, 80, '#fff6da')
  + paint(streaks(4, 9, 0, 300, 1080, 240, '#e2ecd8', .5) + streaks(9, 8, 0, 620, 1080, 180, '#fff0cf', .6) + cumulus(130, 1090, 660, 330, 14, dusk, { n: 36, size: 1.2 }) + cumulus(1010, 1090, 460, 170, 31, dusk, { n: 20, size: 1.2 }))
  + paint(range(5, 1090, 100, '#b4bcc2', { foot: 120 }) + peak(400, 1200, 420, 230, '#98b2b2', 11, { dark: '#7695a4', cuts: 16 }) + peak(930, 1200, 440, 400, '#7f9fa8', 15, { dark: '#5c7c94', cuts: 20 }) + peak(640, 1200, 200, 90, '#a8bcb8', 17, { dark: '#8aa3ac', cuts: 8 })) + mist(540, 1180, 700, 50, '#fff0d2', 1)
  + paint(wash('M-40 1196H1120V1960H-40Z', '#fbd9a4', '#2f6f86', 1196, 1720) + Array.from({ length: 30 }, (_, i) => { const t = i / 29, w = 44 + 70 * t + 34 * Math.sin(i * 2.7), y = 1206 + 420 * t * t + 8 * i * (1 - t); return ink(`${700 - w},${y} ${700 + 9 * Math.sin(i * 4)},${y + 3} ${700 + w},${y}`, i % 3 ? '#fff3cb' : '#ffe0a0', 7 + 9 * t, 'opacity=".8"'); }).join('') + ripples(5, 80, 0, 1080, 1210, 1680, ['#fff3cf', '#f8c48e', '#5f9aa8']) + woods(5, () => 1204, 380, 600, 26, 16, ['#5f8f90', '#7fa590', '#b0c090']) + woods(8, () => 1236, 800, 1130, 44, 38, ['#3f6f70', '#5f8f78', '#a8b87e']))
  + bird(420, 760, 1.5, '#3f5f78') + bird(474, 734, 1.1, '#3f5f78');
/** The house stands in one space: eye at 2.6 m, its level is the lake's far shore. x right, y up, z away, in metres. */
const V = (x, y, z) => [540 + 1500 * x / z, 1196 - 1500 * (y - 2.6) / z], pt = (...p) => V(...p).map(v => v.toFixed(1)).join(','), quad = (ps, c, x = '') => shape(ps.map(p => pt(...p) + '!').join(' '), c, x), bar = (a, b, c, w) => ink([a, a.map((v, i) => (v + b[i]) / 2), b].map(p => pt(...p)).join(' '), c, w);
const brushes = [[-3.0, .62, '#25324a'], [-2.55, 1, '#25324a'], [-2.06, .5, '#cf4630'], [-1.66, .78, '#25324a'], [-1.28, .56, '#25324a']];
function house() {
  const X = -1.02, Z = 9.7, wall = '#e6c79c', shade = '#8f86a0', roof = '#4b6b80', roofL = '#7f98a0', D = .5, dark = '#4a2c30';
  const pane = (x0, x1, y0, y1, n, m) => quad([[x0, y0, Z], [x0, y1, Z], [x1, y1, Z], [x1, y0, Z]], '#ffe0a0') + quad([[x0, y0, Z], [x0, y0 + (y1 - y0) * .4, Z], [x1, y0 + (y1 - y0) * .3, Z], [x1, y0, Z]], '#ffc870') + Array.from({ length: n + 1 }, (_, i) => bar([x0 + (x1 - x0) * i / n, y0, Z], [x0 + (x1 - x0) * i / n, y1, Z], wood, i % n ? 5 : 11)).join('') + Array.from({ length: m + 1 }, (_, i) => bar([x0, y0 + (y1 - y0) * i / m, Z], [x1, y0 + (y1 - y0) * i / m, Z], wood, i % m ? 5 : 11)).join('');
  return paint(quad([[-.55, 0, 8.2], [-4, 0, 8.2], [-4, 0, 9.6], [-.55, 0, 13]], '#1f4f4c'))
    // side wall, front wall, paper doors with the light on, the way in
    + edge(quad([[X, 0, Z], [X, 2.8, Z], [X, 2.8, 13.4], [X, 0, 13.4]], shade) + quad([[-6, D, Z], [-6, 2.8, Z], [X, 2.8, Z], [X, D, Z]], wall) + quad([[-6, 2.35, Z], [-6, 2.8, Z], [X, 2.8, Z], [X, 2.35, Z]], '#a98a86')
      + pane(-4, -2.5, D, 2.2, 5, 5) + quad([[-2.42, D, Z], [-2.42, 2.2, Z], [-1.5, 2.2, Z], [-1.5, D, Z]], '#ffcf80') + quad([[-2.1, D, Z], [-2.12, 1.15, Z], [-1.66, 1.15, Z], [-1.66, D, Z]], '#c9803f') + bar([-2.46, D, Z], [-2.46, 2.25, Z], wood, 15) + bar([-1.48, D, Z], [-1.48, 2.25, Z], wood, 15) + bar([-2.5, 2.24, Z], [-1.44, 2.24, Z], wood, 13) + bar([X, D, Z], [X, 2.8, Z], dark, 15))
    // the porch: boards, their edge, short posts on stones, a step
    + edge(quad([[-4, D, Z], [X + .1, D, Z], [X + .1, D, 8.5], [-4, D, 8.5]], '#b98458') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => bar([-4 + i * .44, D, Z], [-4 + i * .44, D, 8.5], '#8a5640', 3)).join('') + quad([[-2.5, D + .002, Z], [-1.45, D + .002, Z], [-1.2, D + .002, 8.5], [-2.7, D + .002, 8.5]], '#f4bb72', 'opacity=".75"') + quad([[-4, D, 8.5], [X + .1, D, 8.5], [X + .1, D - .16, 8.5], [-4, D - .16, 8.5]], wood) + quad([[X + .1, D, 8.5], [X + .1, D, Z], [X + .1, D - .16, Z], [X + .1, D - .16, 8.5]], dark)
      + quad([[-4, D - .16, 8.5], [X, D - .16, 8.5], [X, 0, 8.7], [-4, 0, 8.7]], '#2f3348') + [-3.3, -2.2, X + .02].map(x => bar([x, D - .1, 8.5], [x, -.02, 8.5], dark, 15)).join('') + quad([[-2.35, .24, 8.4], [-1.55, .24, 8.4], [-1.55, .24, 7.9], [-2.35, .24, 7.9]], '#a7aaa2') + quad([[-2.35, .24, 7.9], [-1.55, .24, 7.9], [-1.55, 0, 7.9], [-2.35, 0, 7.9]], '#6f7a80'))
    // posts and beam that carry the eave
    + edge([-3.0 - .62, X + .02].map(x => bar([x, D, 8.5], [x, 2.72, 8.5], wood, 19)).join('') + bar([-4.2, 2.6, 8.5], [X + .5, 2.6, 8.5], wood, 20))
    // roof: the slope to us, the hip to the right, a swept corner
    + edge(shape(`${pt(-5, 4.75, 11.8)}! ${pt(-1.75, 4.75, 11.8)}! ${pt(-1.3, 3.75, 10.2)} ${pt(-.72, 3, 8.9)} ${pt(-.02, 2.86, 8.15)}! ${pt(-1, 2.66, 8.2)} ${pt(-2.4, 2.58, 8.2)} ${pt(-5, 2.56, 8.2)}!`, roof) + shape(`${pt(-1.75, 4.75, 11.8)}! ${pt(-1.3, 3.75, 10.2)} ${pt(-.72, 3, 8.9)} ${pt(-.02, 2.86, 8.15)}! ${pt(-.28, 2.72, 11)} ${pt(-.1, 2.86, 15.4)}! ${pt(-.95, 3.5, 13.4)}`, lo(roof, .34))
      + Array.from({ length: 13 }, (_, i) => { const a = -4.6 + i * .24, b = -4.6 + i * .37; return ink([[a, 4.7, 11.8], [a * .45 + b * .55, 3.55, 10], [b, 2.64, 8.25]].map(p => pt(...p)).join(' '), i % 3 ? lo(roof, .25) : roofL, i % 3 ? 7 : 5); }).join('') + ink([[-1.78, 4.75, 11.8], [-1.3, 3.77, 10.2], [-.72, 3.02, 8.9], [-.02, 2.88, 8.15]].map(p => pt(...p)).join(' '), roofL, 15) + bar([-5, 4.8, 11.8], [-1.6, 4.8, 11.8], lo(roof, .5), 24)
      + ink([[-5, 2.53, 8.2], [-2.4, 2.55, 8.2], [-1, 2.63, 8.2], [0, 2.85, 8.15]].map(p => pt(...p)).join(' '), dark, 13) + bar([-5, 3.0, 8.9], [-2, 3.05, 8.9], '#f6c88a', 0));
}
/** The ink maker's brushes dry under the eave, the largest as long as an arm. */
const drying = () => edge(brushes.map(([x, k, c]) => { const [sx, sy] = V(x, 2.56, 8.5); return at(line('0,0 0,24', '#cf4630', 4) + form('-5,22 -6,82 6,82 5,22', '#b98a54', { dark: wood, sh: [-4, 0], flat: 1 }) + form('-9,80 9,80 10,94 -10,94', '#cf4630', { dark: '#8a2a2b', sh: [-4, 0], flat: 1 }) + form('-10,94 10,94 17,116 10,140 1,162! -9,138 -17,116', '#efe3cc', { dark: '#b9a68a', sh: [-7, 0], flat: 1, in: shape('-22,118 0,112 22,120 20,172 -20,172', c) }), sx, sy, k * 1.25, 2 * Math.sin(x * 7)); }).join(''));
const FX = 742, FY = 1778;
export const front = () => paint(path('M-40 1520C160 1480 360 1560 540 1620C720 1680 900 1660 1120 1600V1960H-40Z', '#3f7f5f') + ink('470,1596 640,1652 860,1668 1100,1612', '#a3c063', 17))
  + edge(pines(3, [[508, 1600, 150], [556, 1616, 110]], '#2f5f60', '#5a8a6a'))
  // a worn path comes down from the step to the fire
  + paint(shape('196,1668 320,1664 420,1700 560,1716 700,1712 860,1744 900,1790 820,1838 660,1846 560,1812 440,1770 300,1738 190,1706', '#a89a62') + ink('250,1690 400,1716 560,1744 700,1746', '#c9b77a', 15))
  + house() + drying() + edge(grass(77, 46, -20, 180, 1660, 1690, 32, ['#2f6b56', '#5f9a54', '#a3b85c']) + grass(78, 30, 330, 470, 1640, 1668, 26, ['#2f6b56', '#5f9a54', '#a3b85c'])) + lantern(...V(-.55, 2.28, 8.5), 1.25)
  // firelight: a warm pool on the ground, tips of grass catching it, the shadow Dot throws
  + halo(FX, FY - 30, 420, '#ffb850', .75) + paint(shape(`${FX - 230},${FY + 6} ${FX - 110},${FY - 34} ${FX + 40},${FY - 40} ${FX + 190},${FY - 14} ${FX + 210},${FY + 34} ${FX + 40},${FY + 62} ${FX - 150},${FY + 52}`, '#e8b656', 'opacity=".7"'))
  + paint(shape('596,1826 480,1852 330,1862 190,1846 130,1822 220,1800 420,1796 580,1806', '#1c4a4a', 'opacity=".8"'))
  + edge(grass(61, 60, FX - 300, FX + 290, FY - 4, FY + 60, 24, ['#e6b04c', '#c9b050', '#8fa04c'])) + edge([[-76, 10], [-46, 26], [-4, 32], [40, 27], [72, 10]].map(([x, y], i) => at(shape('-18,9 -15,-7 0,-13 14,-8 18,9', '#6f6a70') + shape(x < 0 ? '4,-12 14,-8 18,8 4,4' : '-14,-7 -2,-13 -2,4 -17,8', '#f0b060'), FX + x, FY + y, 1 + .1 * (i % 2))).join('') + ink(`${FX - 52},${FY + 8} ${FX},${FY - 6} ${FX + 50},${FY + 10}`, '#4a2c30', 22) + ink(`${FX - 46},${FY - 6} ${FX + 4},${FY + 10} ${FX + 50},${FY - 6}`, '#6b3f34', 19))
  + `<g opacity=".4">${stroke(`${FX + 4},1664 ${FX - 24},1600 ${FX + 26},1530 ${FX - 8},1450 ${FX + 36},1370`, [6, 22, 34, 30, 2], ['#8f8aa0', '#c9bfc4', '#f0dcc8'], { seed: 5, wet: .4, hairs: 7, drops: 0, n: 50, press: 0 })}</g>` + fire(FX, FY + 6, 128, 4, .2)
  + stars(12, 14, FX - 120, FX + 100, 1480, 1650, '#ffd98a', 1.6) + paint(shape('-40,1960! -40,1856 200,1862 420,1890 700,1900 960,1866 1120,1820! 1120,1960!', '#225048') + leaves(1060, 1800, 130, 80, ['#1b4a4c', '#2f6b56', '#6f9a56'], 5)) + edge(grass(51, 110, -30, 1110, 1906, 1950, 100, ['#123a40', '#1b4a4c', '#2c6450']));
/** Dot, asleep between the porch and the fire, face to the warmth. */
const sleeper = () => at(lit(otter('sleepy'), { cast: '#8a86b4', by: .42, rim: '#ffbe62', dx: -11, dy: -2, wash: .42, soft: 1.6 }), 190, 1470, .66);
export const layers = () => [[back() + front(), { seed: 6, focus: [[FX, FY - 50, 110], [230, 1380, 200, .5]] }], [sleeper(), figure(.5, { tint: ['#8a86b4', '#d9a050', .34] })], [edge(grass(63, 34, 250, 560, 1836, 1850, 26, ['#2f6b56', '#5f9a54', '#c9b85c']) + grass(64, 18, 480, 590, 1822, 1842, 24, ['#e6b04c', '#c9b050'])), figure(.5)]];
void hi;
