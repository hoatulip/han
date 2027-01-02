// Home: the ink maker's porch at evening, a lake, a small fire. Calm in the middle, because pages of text lie over it.
import { at, hi, ink, lit, lo, path, shape, stroke } from './kit.mjs';
import { otter } from './otter.mjs';
import { bird, cumulus, current, disc, edge, fire, grass, halo, hut, lantern, leaves, mist, paint, peak, pines, range, ripples, sky, stars, streaks, wash, woods } from './land.mjs';
const dusk = ['#6a77a8', '#a99abb', '#e8bda8', '#ffe9c4'], wood = '#7a4a3a';
export const back = () => sky([[0, '#2f5f86'], [.2, '#5f96a8'], [.4, '#b8cdb8'], [.55, '#f6dca6'], [.66, '#f8c48e'], [1, '#f0a67e']])
  + stars(7, 40, 0, 1080, 10, 340, '#fdf2cf', 1.4) + halo(700, 980, 560, '#fff0bc', .95) + disc(700, 1016, 80, '#fff6da')
  + paint(streaks(4, 9, 0, 300, 1080, 240, '#e2ecd8', .5) + streaks(9, 8, 0, 620, 1080, 180, '#fff0cf', .6) + cumulus(130, 1090, 660, 330, 14, dusk, { n: 36, size: 1.2 }) + cumulus(1010, 1090, 460, 170, 31, dusk, { n: 20, size: 1.2 }))
  + paint(range(5, 1090, 100, '#b4bcc2', { foot: 120 }) + peak(300, 1200, 360, 300, '#7f9fa8', 11, { dark: '#5c7c94', cuts: 20 }) + peak(900, 1200, 400, 360, '#7f9fa8', 15, { dark: '#5c7c94', cuts: 20 }) + peak(560, 1200, 300, 190, '#98b2b2', 17, { dark: '#7695a4', cuts: 12 })) + mist(540, 1180, 700, 50, '#fff0d2', 1)
  + paint(wash('M-40 1196H1120V1960H-40Z', '#fbd9a4', '#2f6f86', 1196, 1720) + Array.from({ length: 30 }, (_, i) => { const t = i / 29, w = 44 + 70 * t + 34 * Math.sin(i * 2.7), y = 1206 + 420 * t * t + 8 * i * (1 - t); return ink(`${700 - w},${y} ${700 + 9 * Math.sin(i * 4)},${y + 3} ${700 + w},${y}`, i % 3 ? '#fff3cb' : '#ffe0a0', 7 + 9 * t, 'opacity=".8"'); }).join('') + ripples(5, 80, 0, 1080, 1210, 1680, ['#fff3cf', '#f8c48e', '#5f9aa8']) + woods(5, () => 1204, -20, 260, 40, 30, ['#3f6f70', '#5f8f78', '#a8b87e']) + woods(8, () => 1204, 880, 1110, 40, 34, ['#3f6f70', '#5f8f78', '#a8b87e']))
  + bird(420, 760, 1.5, '#3f5f78') + bird(474, 734, 1.1, '#3f5f78');
export const front = () => paint(path('M-40 1560C160 1500 360 1540 520 1610C700 1680 900 1640 1120 1590V1960H-40Z', '#3f7f5f') + ink('-30,1566 180,1524 400,1574 560,1640', '#a3c063', 20) + ink('600,1664 820,1664 1100,1604', '#8fb45c', 16))
  // a worn path ties the door, the fire and the rack together
  + paint(shape('470,1612 540,1600 600,1628 690,1660 800,1660 930,1664! 1000,1690 880,1720 700,1716 590,1724 520,1690 470,1650 400,1630', '#a89a62') + ink('500,1622 590,1650 720,1688 900,1682', '#c9b77a', 14))
  + edge(pines(3, [[34, 1560, 250], [96, 1540, 180]], '#234f50', '#4a7f62') + hut(262, 1614, 1.62, { roof: '#4f6f80', wall: '#e9cfa6' }))
  + edge(grass(77, 60, 70, 270, 1566, 1622, 30, ['#2f6b56', '#5f9a54', '#a3b85c']) + grass(78, 34, 262, 410, 1608, 1624, 24, ['#2f6b56', '#5f9a54', '#a3b85c']) + grass(79, 14, 490, 540, 1588, 1606, 24, ['#2f6b56', '#5f9a54', '#a3b85c']))
  // ink sticks drying on a rack
  + edge([880, 1010].map(x => ink(`${x},1500 ${x + 2},1580 ${x - 2},1660`, wood, 16)).join('') + ink('860,1520 945,1512 1034,1520', lo(wood, .2), 13) + [896, 924, 952, 980].map((x, i) => ink(`${x},1516 ${x + 1},1534`, '#cf4630', 4) + shape(`${x - 9},1534! ${x + 9},1534! ${x + 9},${1590 - i * 3}! ${x - 9},${1590 - i * 3}!`, '#25324a') + shape(`${x - 9},1534! ${x - 4},1534! ${x - 4},1586! ${x - 9},1586!`, '#55698a')).join(''))
  + halo(700, 1752, 380, '#ffc46a', .7) + paint(shape('560,1790 640,1764 760,1762 850,1786 800,1812 680,1822 590,1812', '#c9a24a', 'opacity=".55"')) + edge(grass(61, 40, 420, 940, 1770, 1810, 26, ['#c9a24a', '#a8a850', '#7f9a4c']) + [860, 1040].map((x, i) => '').join(''))
  + edge(ink('672,1782 712,1772 756,1784', '#5b3a32', 20) + ink('668,1772 714,1786 760,1770', '#7a4a3a', 18) + [[650, 1786], [684, 1800], [728, 1802], [770, 1792]].map(([x, y]) => at(shape('-16,8 -13,-7 0,-12 13,-7 16,8', '#8f9a94') + shape('2,-11 13,-7 16,8 6,8', '#5f6f78'), x, y)).join('')) + `<g opacity=".5">${stroke('716,1680 690,1610 736,1540 700,1460 740,1380', [6, 22, 34, 30, 2], ['#8f8aa0', '#c9bfc4', '#f0dcc8'], { seed: 5, wet: .4, hairs: 7, drops: 0, n: 50, press: 0 })}</g>`
  + stars(12, 16, 540, 680, 1500, 1660, '#ffd98a', 1.6) + paint(shape('-40,1960! -40,1800 160,1786 420,1850 700,1880 960,1840 1120,1800! 1120,1960!', '#225048') + leaves(10, 1800, 130, 70, ['#1b4a4c', '#2f6b56', '#6f9a56'], 3) + leaves(1070, 1810, 120, 70, ['#1b4a4c', '#2f6b56', '#6f9a56'], 5)) + edge(grass(51, 120, -30, 1110, 1900, 1950, 120, ['#123a40', '#1b4a4c', '#2c6450']));
/** Dot, warm side to the fire, a body length away from it. */
const sleeper = () => `<ellipse cx="402" cy="1808" rx="170" ry="16" fill="#1f4a48" opacity=".5"/>` + at(lit(otter('sleepy'), { cast: '#8f90ba', by: .5, rim: '#ffd07a', dx: 12, dy: -3, wash: .42 }), 232, 1500, .56) + edge(grass(63, 46, 250, 570, 1800, 1818, 24, ['#2f6b56', '#5f9a54', '#c9b85c']));
export const layers = () => [[back() + front(), { seed: 6, focus: [[290, 1480, 260], [940, 1580, 140]] }], [fire(714, 1784, 112, 4, .3) + sleeper()]];
void hi;
