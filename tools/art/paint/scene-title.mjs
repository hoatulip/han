// Title: just before sunrise. Mo writes the first stroke of light across the sky; where it passes, colour comes back.
import { at, g, hi, ink, lo, path, rib, shape } from './kit.mjs';
import { bird, cumulus, disc, edge, fade, grass, halo, leaves, mist, oldPine, paint, peak, petals, range, sky, stars, streaks } from './land.mjs';
import { hero } from './hero.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
const night = ['#4d6298', '#8d87b4', '#dba9a8', '#ffe2b8'];
export const back = () => sky([[0, '#16305e'], [.2, '#2b6088'], [.4, '#6ba7ac'], [.53, '#d9d6ae'], [.63, '#fbd29a'], [.74, '#f4a77e'], [1, '#d98a7c']])
  + stars(5, 90, 0, 1080, 20, 620, '#fdf2cf', 1.5) + halo(216, 800, 560, '#ffe9ae', .95)
  // the moon is still up, with a worn edge
  + halo(846, 560, 260, '#eef6ec', .5) + disc(846, 560, 92, '#f3f1e2') + `<g fill="#cfd8d6" opacity=".7"><circle cx="820" cy="540" r="17"/><circle cx="872" cy="588" r="24"/><circle cx="866" cy="520" r="9"/></g>`
  + paint(streaks(4, 9, 0, 640, 1080, 130, '#cfe6dc', .45) + streaks(8, 8, 0, 800, 1000, 120, '#fff0cc', .7))
  + paint(cumulus(980, 1130, 640, 420, 12, night, { n: 36, size: 1.25 }) + cumulus(60, 1120, 600, 250, 33, night, { n: 26, size: 1.2 }))
  + paint(range(5, 1100, 110, '#9fb7c0', { foot: 170 }) + peak(880, 1260, 360, 470, '#e4e3dc', 23, { dark: '#b9bfcb', cuts: 18 }) + peak(1040, 1280, 300, 330, '#e9e7df', 27, { dark: '#c3c7d1', cuts: 12 }))
  // far white ridge with one small white figure
  + at(scholar('calm', { bare: 1 }), 842, 724, .1) + mist(900, 1140, 420, 60, '#fdf3df', .95)
  + paint(peak(150, 1300, 320, 400, '#7fa9a8', 11, { dark: '#547e90', cuts: 22 }) + peak(420, 1310, 300, 300, '#8db7ac', 15, { dark: '#5f8f96', cuts: 20 }))
  + mist(260, 1230, 520, 70, '#fff0cc', 1) + mist(760, 1250, 520, 70, '#ffeccb', 1)
  + paint(cumulus(560, 1420, 1000, 190, 51, ['#8a7fae', '#c99fb0', '#f5c9ae', '#fff0d2'], { n: 34 }) + cumulus(110, 1480, 620, 150, 57, ['#8a7fae', '#c99fb0', '#f5c9ae', '#fff0d2'], { n: 22 }) + cumulus(160, 1720, 760, 190, 61, ['#7a6fa4', '#b58cab', '#e6b3a6', '#fbdcc0'], { n: 24 }) + cumulus(1000, 1500, 560, 160, 59, ['#8a7fae', '#c99fb0', '#f5c9ae', '#fff0d2'], { n: 22 }));
export const front = () => {
  // the stroke: loaded at the brush, lifting to a dry point, as in real writing
  const way = '792,846 690,736 520,692 330,742 200,850 110,1000 40,1060 -60,1040';
  const glow = `<g filter="url(#b12)" opacity=".8">${shape(rib(way, [70, 100, 110, 80, 40, 10], .3), '#ffd98a')}</g>`;
  return glow + edge(shape(rib(way, [46, 70, 76, 54, 24, 2], .3), '#ffcf6a') + shape(rib('778,842 676,748 516,710 340,756 212,858 124,996', [10, 26, 30, 20, 8, 1], 0), '#fff3c6') + ink('764,880 660,786 510,748 360,786', '#f2a24a', 11) + ink('660,716 530,676 400,700', '#ffe9ae', 7))
    + stars(9, 34, 60, 720, 690, 1040, '#fff3c6', 1.5) + bird(330, 620, 1.6, '#2b4a66') + bird(390, 590, 1.1, '#2b4a66') + bird(286, 660, 1, '#2b4a66')
    // the cliff
    + paint(shape('1140,1490! 900,1462 700,1452 520,1446 350,1462 250,1490! 262,1530 320,1560! 330,1620 380,1690! 396,1790 450,1960! 1140,1960!', '#3c6a66') + shape('250,1490! 320,1560! 330,1620 380,1690! 396,1790 450,1960! 560,1960! 520,1800 470,1660 420,1560! 330,1510', '#6f8f86') + [[420, 1580, 90], [470, 1680, 120], [560, 1620, 110], [690, 1640, 150], [820, 1600, 130], [930, 1660, 160]].map(([x, y, l], i) => ink(`${x},${y} ${x + 12},${y + l * .5} ${x + 4},${y + l}`, i % 2 ? '#29504f' : '#568079', 15)).join('') + shape('1140,1440! 900,1420 700,1416 520,1420 350,1444 240,1488! 300,1500 400,1484 520,1512 640,1480 760,1516 900,1486 1000,1520 1140,1500!', '#5f9a5a') + ink('270,1478 420,1440 640,1424 900,1430 1100,1446', '#b6cf72', 18))
    + edge(grass(41, 120, 260, 1100, 1452, 1500, 40, ['#2c6450', '#6aa457', '#a9c966']))
    + paint(oldPine(1090, 1480, 500, -1, ['#3c2c34', '#1b4a4c', '#2f6b56', '#7ba656'], 4) + leaves(1060, 1480, 120, 64, ['#1b4a4c', '#2f6b56', '#7ba656'], 9))
    + `<ellipse cx="560" cy="1470" rx="190" ry="16" fill="#1f4a42" opacity=".4"/><ellipse cx="820" cy="1478" rx="80" ry="10" fill="#1f4a42" opacity=".4"/>` + g(at(hero('cast', { tip: '#ffb83e' }), 196, 830, .74) + at(otter('wow'), 700, 1262, .37), '', 'filter="url(#figgrain)"')
    + paint(shape('-40,1960! -40,1740 120,1716 300,1760 480,1830 640,1870 820,1850 1120,1790! 1120,1960!', '#22504e')) + edge(grass(51, 120, -30, 1110, 1900, 1950, 130, ['#123a40', '#1b4a4c', '#2c6450'])) + edge(petals(6, 22, 40, 1060, 1050, 1800, ['#ffe08a', '#fff3c4', '#f2b0a0'], 8));
};
void fade; void hi; void lo; void path;
