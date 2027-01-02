// World 2, Lantern Village: blue dusk, one street uphill between warm windows. Lit by its lanterns, and by the last light behind the hill.
import { at, ink, line, lo, mix, path, rib, shape } from './kit.mjs';
import { bird, cumulus, grass, halo, hut, lantern, leaves, mist, oldPine, peak, petals, range, ripples, sky, stars, streaks } from './land.mjs';
const dusk = ['#27346a', '#3f4c86', '#7a6c9a', '#e0a088'], leaf = ['#16304a', '#26505c', '#5f8a62'];
const home = (x, y, k, i = 0, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)">${hut(0, 0, k, { roof: ['#3f5688', '#56406f', '#2f4a78', '#7a3f52'][i % 4], wall: '#a58b94', wood: '#4a2c3c', light: i % 5 === 4 ? '#3a4674' : '#ffc968', lamps: false })}</g>` + (i % 5 === 4 ? '' : halo(x + 60 * k * f, y - 46 * k, 120 * k, '#ffb050', .34));
/** Lanterns on a cord between two eaves. */
export const garland = (x0, y0, x1, y1, n, k = 1, sag = 60, c = ['#ffb04a', '#f0763c']) => { const p = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * Math.sin(Math.PI * t)]; return line([0, .2, .4, .6, .8, 1].map(t => p(t).join(',')).join(' '), '#2a2340', 3 * k) + Array.from({ length: n }, (_, i) => { const [x, y] = p((i + .7) / (n + .4)); return halo(x, y + 40 * k, 74 * k, '#ffb450', .55) + lantern(x, y + 46 * k, k, c[i % c.length]); }).join(''); };
const paperLight = (x, y, k) => halo(x, y, 60 * k, '#ffb450', .6) + shape(`${x - 13 * k},${y + 15 * k}! ${x - 17 * k},${y - 8 * k} ${x},${y - 20 * k} ${x + 17 * k},${y - 8 * k} ${x + 13 * k},${y + 15 * k}!`, '#ffc466') + shape(`${x - 9 * k},${y + 15 * k}! ${x - 7 * k},${y} ${x + 7 * k},${y} ${x + 9 * k},${y + 15 * k}!`, '#fff0b8');
const back = () => sky([[0, '#14225a'], [.22, '#24397a'], [.4, '#4a5c98'], [.5, '#a08ba4'], [.57, '#f0b088'], [.64, '#f6c48c'], [1, '#31406f']])
  + stars(5, 70, 0, 1080, 10, 620, '#e8ecff', 1.5) + halo(700, 1080, 560, '#ffcf96', .8) + streaks(4, 9, 0, 420, 1080, 300, '#7f86b4', .55) + streaks(8, 6, 0, 800, 1080, 120, '#f2b49a', .6)
  + cumulus(190, 1030, 620, 400, 14, dusk, { lx: 1 }) + cumulus(960, 1040, 460, 200, 33, dusk, { lx: -1 })
  + range(5, 1060, 90, '#6a6f9c', { foot: 160 }) + peak(300, 1200, 380, 330, '#4f5c90', 11, { dark: '#3a4778', round: .6, cuts: 18 }) + peak(860, 1210, 420, 280, '#4f5c90', 15, { dark: '#3a4778', round: .5, cuts: 18 }) + mist(560, 1150, 640, 60, '#e0a898', .7)
  // the hill the village climbs, house above house
  + path('M-40 1330C120 1270 300 1240 470 1190C560 1164 640 1170 740 1210C880 1260 1000 1290 1120 1310V1960H-40Z', '#2c4a66') + ink('120,1290 330,1236 520,1182', '#5a7486', 18)
  + [[500, 1206, .34, 3], [610, 1200, .36, 0, -1], [420, 1240, .42, 1], [700, 1236, .44, 2, -1], [330, 1284, .5, 4], [800, 1276, .52, 1, -1], [470, 1288, .5, 2], [226, 1342, .62, 0], [906, 1334, .66, 3, -1], [360, 1372, .66, 3], [792, 1362, .62, 0, -1]].map(([x, y, k, i, f]) => home(x, y, k, i, f)).join('')
  + mist(560, 1310, 420, 26, '#f0b48c', .35)
  // the street: wet stone that gives the light back
  + shape('596,1212! 640,1212! 668,1290 622,1370 676,1470 760,1600 980,1960! 180,1960! 400,1640 520,1480 560,1380 604,1290', '#4a5584') + shape('606,1230 634,1230 650,1290 606,1372 640,1470 690,1600 800,1960! 430,1960! 520,1640 580,1480 588,1380 618,1290', '#8a7590')
  + Array.from({ length: 15 }, (_, i) => { const t = i / 14, y = 1240 + 660 * t * t, w = 26 + 270 * t * t, x = 622 - 30 * t + 22 * Math.sin(i * 1.7); return ink(`${x - w},${y + 4} ${x},${y - 3} ${x + w},${y + 5}`, i % 2 ? '#5f6490' : '#f2b070', 4 + 9 * t, 'opacity=".62"'); }).join('');
const front = () => [[196, 1480, 1.06, 2], [950, 1470, 1, 3, -1]].map(([x, y, k, i, f]) => home(x, y, k, i, f)).join('')
  + leaves(330, 1500, 70, 50, leaf, 4) + leaves(826, 1500, 60, 44, leaf, 7) + garland(300, 1300, 838, 1290, 5, .95, 70) + garland(392, 1180, 760, 1176, 5, .55, 36)
  // canal and little bridge on the left, where the lanterns float
  + shape('-40,1610! 120,1600 330,1636 420,1700 330,1790 200,1960! -40,1960!', '#25406c') + shape('-40,1628! 110,1616 300,1650 380,1704 290,1790 150,1960! -40,1960!', '#3f6690') + ripples(5, 26, -20, 300, 1640, 1900, ['#ffc074', '#7fa6c0', '#25406c']) + [[150, 1690, 1], [250, 1730, 1.15], [90, 1790, 1.3], [210, 1830, 1.5]].map(([x, y, k]) => shape(`${x - 30 * k},${y + 17 * k} ${x},${y + 24 * k} ${x + 30 * k},${y + 17 * k} ${x},${y + 12 * k}`, '#e8788a') + paperLight(x, y, k) + ink(`${x - 26 * k},${y + 36 * k} ${x},${y + 40 * k} ${x + 26 * k},${y + 36 * k}`, '#ffd08a', 7 * k)).join('')
  + grass(41, 60, 300, 460, 1680, 1800, 44, ['#16304a', '#26505c', '#3f6f66']) + oldPine(1060, 1660, 560, -1, ['#1f1c38', '#14294a', '#1f4458', '#46706a'], 5)
  + [[620, 620, 1.5], [470, 760, 1.1], [760, 800, .9], [560, 900, .8], [350, 640, .9], [840, 600, 1.2], [680, 980, .6]].map(a => paperLight(...a)).join('') + bird(300, 860, 1.3, '#1f2c5c') + bird(344, 840, 1, '#1f2c5c')
  + shape('-40,1960! -40,1850 160,1856 420,1900 700,1910 960,1870 1120,1830! 1120,1960!', '#14233f') + grass(51, 130, -30, 1110, 1910, 1955, 110, ['#101b38', '#16304a', '#1f4458']) + petals(6, 18, 60, 1020, 1100, 1800, ['#ffd06a', '#ffb07a', '#e88a9a'], 8);
export const layers = () => [[back() + front(), { seed: 12, focus: [[620, 1300, 330], [200, 1420, 240], [930, 1410, 220], [190, 1760, 240]] }]];
void at; void lo; void mix; void rib;
