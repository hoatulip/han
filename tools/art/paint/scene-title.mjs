// Title: the last hour of night. There is one light, the stroke Mo is writing, and everything it reaches gets its colour back.
import { figure } from './brushwork.mjs';
import { at, g, ink, lit, rib, shape, stroke } from './kit.mjs';
import { bird, cumulus, edge, grass, halo, leaves, mist, oldPine, paint, peak, petals, range, sky, stars, streaks } from './land.mjs';
import { mo } from './mo.mjs';
import { dots, otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
const night = ['#22305f', '#34447a', '#4a5a90', '#6b77a8'], warm = ['#2b376a', '#4f5088', '#a87a8a', '#ffcf92'], GOLD = ['#e0882f', '#ffc658', '#fff2bd'];
const way = '746,876 690,792 590,722 460,714 350,768 240,780 146,716 96,610 104,520';
export const back = () => sky([[0, '#0f1b44'], [.25, '#1b3262'], [.45, '#33568a'], [.6, '#5a73a4'], [.72, '#7d83ac'], [1, '#6a6f9a']])
  + stars(5, 150, 0, 1080, 20, 900, '#e8ecff', 1.5)
  + paint(streaks(4, 8, 0, 500, 1080, 130, '#3f6494', .5) + streaks(8, 7, 0, 960, 1080, 120, '#8f93b8', .5))
  + paint(cumulus(1010, 1190, 560, 260, 12, night, { n: 30, size: 1.25 }))
  + paint(range(5, 1130, 110, '#5c7199', { foot: 170 })  + peak(1070, 1300, 280, 300, '#7f90b6', 27, { dark: '#56689a', cuts: 12 }))
  // a shelf of rock far up on the right, a pale cloud behind it, and nothing but night between it and the stroke
  + paint(cumulus(950, 800, 330, 200, 41, ['#2a3a70', '#4f5f98', '#8896c4', '#c6d0ec'], { lx: 1 }) + shape('772,760! 796,738 860,728 930,726 990,716! 1030,740 1040,810 1060,970 1090,1340! 902,1340! 908,1170 884,1010 870,890 842,822 800,792!', '#3d5087') + shape('930,740 990,716! 1030,740 1040,810 1060,970 1090,1340! 1000,1340! 990,1100 960,940 966,830', '#2c3c70') + ink('782,758 860,738 980,730', '#7686b8', 11) + [[850, 790, 70], [900, 830, 120], [940, 900, 120]].map(([x, y, l]) => ink(`${x},${y} ${x + 10},${y + l * .5} ${x + 4},${y + l}`, '#2f4076', 10)).join(''))
  + mist(960, 1150, 260, 80, '#55659c', .9)
  + halo(450, 790, 640, '#ffcf7a', .62)
  + paint(cumulus(70, 1150, 620, 330, 33, warm, { n: 32, size: 1.25, lx: 1 }) + peak(150, 1310, 320, 380, '#5f7f96', 11, { dark: '#37507a', cuts: 22 }) + peak(420, 1320, 300, 290, '#6b8a98', 15, { dark: '#3d5880', cuts: 20 }))
  + mist(260, 1240, 520, 70, '#8f86ac', .9) + mist(760, 1260, 520, 70, '#8a86a8', .9)
  + paint(cumulus(520, 1440, 900, 220, 51, ['#2a3767', '#454d84', '#77749f', '#c9a3a2'], { n: 34 }) + cumulus(110, 1490, 620, 170, 57, ['#22305f', '#3a4478', '#5a6298', '#8f8fb4'], { n: 22 }) + cumulus(160, 1720, 760, 190, 61, ['#1d2a58', '#333f74', '#55598f', '#8a7f9f'], { n: 24 }) + cumulus(1000, 1500, 560, 160, 59, ['#22305f', '#34447a', '#4f5c92', '#7c82ab'], { n: 22 }));
/** Far off in the night: he and the haze are nearly one colour, and only the edge that faces the stroke is warm. */
const watcher = () => `<g opacity=".96">${at(lit(scholar('calm', { bare: 1 }), { cast: '#33457f', by: .94, rim: '#ffcf86', dx: -11, dy: 7, soft: 3 }), 762, 556, .212)}</g>` + mist(880, 752, 130, 12, '#7f90bc', .7);
export const front = () => {
  const cast = ['#143a44', '#2c6a58', '#86a552'], feet = ['#1f5148', '#4f8a50', '#d9c862'];
  const sweep = `<g filter="url(#b30)" opacity=".75">${shape(rib(way, [90, 150, 130, 160, 100, 50, 10], .3), '#ffb84e')}</g>` + edge(stroke(way, [70, 128, 104, 148, 120, 70, 34], GOLD, { seed: 11, wet: .5, hairs: 30, drops: 16, drop: .42, fling: 1.25, n: 120, light: 1 }))
    + stars(9, 26, 40, 760, 640, 1000, '#fff3c6', 1.5) + bird(300, 560, 1.5, '#0f1b44') + bird(358, 532, 1.1, '#0f1b44') + bird(256, 598, 1, '#0f1b44')
    , ground = paint(shape('1140,1490! 900,1462 700,1452 520,1446 350,1462 250,1490! 262,1530 320,1560! 330,1620 380,1690! 396,1790 450,1960! 1140,1960!', '#1f3f55') + shape('250,1490! 320,1560! 330,1620 380,1690! 396,1790 450,1960! 560,1960! 520,1800 470,1660 420,1560! 330,1510', '#45647a') + [[420, 1580, 90], [470, 1680, 120], [560, 1620, 110], [690, 1640, 150], [820, 1600, 130], [930, 1660, 160]].map(([x, y, l], i) => ink(`${x},${y} ${x + 12},${y + l * .5} ${x + 4},${y + l}`, i % 2 ? '#152f48' : '#37586c', 15)).join('') + shape('1140,1440! 900,1420 700,1416 520,1420 350,1444 240,1488! 300,1500 400,1484 520,1512 640,1480 760,1516 900,1486 1000,1520 1140,1500!', '#35705a') + ink('262,1480 400,1440 560,1424 740,1428', '#e3cf6e', 20) + ink('690,1426 860,1428 1000,1440', '#6f9a5a', 12))
    + edge(grass(41, 130, 260, 1100, 1450, 1496, 38, cast) + grass(43, 46, 280, 760, 1446, 1462, 34, feet))
    + paint(oldPine(1120, 1486, 560, -1, ['#1a1f3a', '#10253f', '#1a3a4c', '#33585c'], 6) + leaves(1090, 1484, 110, 60, ['#10253f', '#1a3a4c', '#33585c'], 9))
    // shadows start under the soles and fall away from the stroke
    + `<g fill="#0f2c3c" opacity=".55" transform="translate(-48 0)"><path d="M330 1452C360 1440 400 1444 420 1452C470 1470 560 1500 640 1516C560 1512 420 1490 330 1462Z"/><path d="M612 1452C650 1440 690 1444 706 1454C740 1474 800 1502 860 1516C780 1512 680 1486 612 1464Z"/><path d="M776 1468C820 1456 860 1458 880 1468C920 1486 960 1502 1010 1510C920 1512 830 1492 776 1478Z"/></g>`
    , cast2 = at(lit(mo('cast', { tip: '#ffb83e' }), { cast: '#8f93c6', by: .62, rim: '#ffdf94', dx: 5, dy: -8, wash: .42 }), 146, 832, .74) + at(lit(otter('wow'), { cast: '#8f93c6', by: .6, rim: '#ffdf94', dx: 9, dy: -9, wash: .4 }), 894, 1228, .43, 0, -1) + at(dots([[0, 0], [46, 10], [96, 2]]), 892, 1486, .7)
    // grass in front of the soles
    + edge(grass(71, 26, 268, 378, 1462, 1472, 30, feet) + grass(72, 26, 550, 672, 1462, 1474, 30, feet) + grass(73, 24, 730, 856, 1474, 1484, 26, cast))
    , near = paint(shape('-40,1960! -40,1740 120,1716 300,1760 480,1830 640,1870 820,1850 1120,1790! 1120,1960!', '#102a44')) + edge(grass(51, 120, -30, 1110, 1900, 1950, 130, ['#0c1f3a', '#12324a', '#1f4f54'])) + edge(petals(6, 22, 40, 900, 1050, 1700, ['#ffd06a', '#fff3c4', '#ffb26a'], 8));
  return { sweep, ground, cast2, near };
};
export const layers = () => { const f = front(); return [[back() + f.ground + f.near, { seed: 4, focus: [[420, 1470, 260], [840, 950, 130]] }], [watcher(), figure(.5, { tint: null, vary: 1 })], [f.sweep], [f.cast2, figure(.82, { tint: ['#ffd9a0', '#5a5f9a', .45] })]]; };
void g;
