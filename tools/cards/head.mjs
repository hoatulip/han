// The face used on the people cards. First drawn by the art lane; kept here so that judged cards do not change when the cast is redesigned.
import { at, curve, form, g, hi, ink, line, lo, mix, move, rib, shape, P } from '../art/paint/kit.mjs';
export const pal = { skin: '#f0c19a', skinD: '#d2906f', hair: '#2b2a3a', hairL: '#4d5570', coat: '#2f7580', coatD: '#1f5162', cream: '#f4e6c6', creamD: '#d3b98f', sash: '#e3ab45', pants: '#3a4258', pantsD: '#272c44', red: '#cf4630', redD: '#98291f', shoe: '#5b3a32', wood: '#8a5a38' };
let C = pal;
/** Draw someone else with the same hand: swaps the colours while fn runs. */
export const as = (colours, fn) => { const keep = C; C = { ...pal, ...colours }; try { return fn(); } finally { C = keep; } };
const pt = a => `${a[0]},${a[1]}`, mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Three-quarter head, chin near (18,50). Local units, about 116 tall without the hair knot. */
export function head(mood = 'calm', o = {}) {
  const wind = o.wind ?? 0, L = '#3a2030', style = o.style ?? 'mo', [iA, iB] = o.iris ?? ['#4a2f2c', '#9a6238'], H = C.hair, HD = lo(C.hair, .38), HL = C.hairL;
  const eye = (x, y, k, far) => {
    if (mood === 'shut') return ink([[x - 11 * k, y - 1], [x - 2 * k, y + 5], [x + 9 * k, y + 1]].map(pt).join(' '), L, 4.4);
    if (mood === 'joy') return ink([[x - 11 * k, y + 4], [x - 1 * k, y - 6], [x + 9 * k, y + 3]].map(pt).join(' '), L, 4.6);
    const h = mood === 'wide' ? 1.14 : mood === 'fierce' ? .84 : 1;
    return `<ellipse cx="${x}" cy="${y + 1}" rx="${9.6 * k}" ry="${9.6 * h}" fill="#fffaf0"/><ellipse cx="${x + 1.6}" cy="${y + .8}" rx="${6 * k}" ry="${8.8 * h}" fill="${iA}"/><ellipse cx="${x + 1.6}" cy="${y + 4.6 * h}" rx="${4.4 * k}" ry="${4 * h}" fill="${iB}"/><ellipse cx="${x + 1.8}" cy="${y + .6}" rx="${2.9 * k}" ry="${4.4 * h}" fill="#1d1626"/><circle cx="${x - .6 * k}" cy="${y - 3.4 * h}" r="${2.5 * k}" fill="#fff"/>`
      + ink([[x - 12 * k, y + 1], [x - 8 * k, y - 7 * h], [x + 1, y - 10 * h], [x + 9 * k, y - 6 * h], [x + (far ? 9 : 12) * k, y - 2]].map(pt).join(' '), L, 5)
      + line([[x - 6 * k, y + 10 * h], [x + 1, y + 11.2 * h], [x + 6 * k, y + 9.6 * h]].map(pt).join(' '), '#a8644c', 1.3);
  };
  const by = mood === 'fierce' ? 3 : mood === 'wide' ? -5 : 0, tilt = mood === 'fierce' ? 5 : mood === 'hurt' || mood === 'shut' ? -4 : 0;
  const mouth = mood === 'joy' ? shape('14,27 24,30 35,26 32,37 24,40 17,36', '#7d2f30') + shape('19,35 25,33 31,35 27,39 21,39', '#e2847a') : mood === 'wide' ? shape('22,29 27,27 31,30 30,37 25,39 22,35', '#7d2f30')
    : mood === 'shut' ? ink('19,33 25,29 32,33', L, 3) : mood === 'fierce' ? ink('18,31 26,30 33,28', L, 3.2) : ink('18,29 25,32.4 33,28.6', L, 3);
  const kid = style !== 'weaver', face = kid ? '-35,-30 -31,-52 4,-60 34,-50 45,-26 44,-8 47,8 46,24 36,38 20,45 2,43 -16,34 -30,20 -36,2' : '-34,-30 -30,-52 4,-60 34,-50 44,-26 42,-10 45,4 42,20 34,38 20,50 6,47 -12,36 -26,20 -34,2';
  const tail = (dx, dy, w) => `${-26 + dx * 0},-58 ${-44 - wind * .5},${-76 + dy} ${-62 - wind},${-76 + dy * 1.6}`;
  const hd = { dark: HD, sh: [-4, -6] };
  const behind = style === 'mo' ? form(rib(`-28,-60 ${-50 - wind * .4},-82 ${-80 - wind * .9},${-78 - wind * .1} ${-104 - wind * 1.2},${-56 - wind * .25}`, [16, 34, 30, 2], 0), H, { dark: HD, sh: [-4, -9], in: ink(`-44,-80 ${-66 - wind * .7},-84 ${-92 - wind},-70`, HL, 7) }) + form('-40,-20 -46,-44 -32,-68 0,-78 30,-70 46,-46 44,-26 20,-44 -10,-40 -22,-12 -30,26 -40,20', H, { dark: HD, sh: [-3, -4] })
    : style === 'jing' ? form('-44,34 -52,10 -50,-34 -34,-64 0,-76 32,-68 48,-42 46,-20 20,-44 -10,-40 -18,0 -14,44! -30,48', H, hd) + form('-18,-70 -22,-92 -8,-104 8,-96 8,-76', H, hd) + form(rib('-22,-74 -6,-80 10,-77', [10, 12, 10], 0), C.cream, { dark: C.creamD, sh: [-2, -4] }) + form(rib('-20,-76 -40,-72 -52,-54', [7, 10, 5], 0), C.cream, { dark: C.creamD, sh: [-2, -3] })
    : form('-36,-60 -58,-30 -66,30 -78,96 -66,150 -40,170 -20,110 0,60 -10,-40', H, { dark: HD, sh: [-10, -6], in: ink('-50,-20 -56,50 -62,130', HL, 8) + ink('-30,10 -40,80 -46,150', HD, 5) }) + form('26,-60 50,-40 54,10 62,70 56,120! 40,80 36,20 30,-20', H, { dark: HD, sh: [-5, -5] }) + form('-30,-58 -34,-86 -12,-104 14,-98 24,-76 10,-64', H, hd);
  const front = style === 'mo' ? form('-36,-34 -28,-62 2,-76 32,-68 46,-44 46,-24! 38,-36 30,-44! 30,-32 26,-20! 16,-34 10,-46! 4,-30 -8,-16! -8,-30 -10,-40! -20,-24 -22,-6 -20,26! -30,20 -44,40! -43,6 -41,-14', H, { dark: HD, sh: [-4, -5], in: shape('-26,-50 -4,-64 22,-62 34,-50 18,-56 -2,-56 -22,-40', HL) }) + form(rib('-34,-52 -26,-58 -19,-65', [15, 17, 15], 0), C.red, { dark: C.redD, sh: [-3, -4] }) + form(rib(`-30,-60 ${-48 - wind * .3},-50 ${-58 - wind * .5},-34`, [5, 8, 3], 0), C.red, { dark: C.redD, sh: [-1, -2] })
      + (o.clean ? '' : shape('25,13 31,11 34,15 29,18 24,17', '#3b3a52', 'opacity=".75"') + ink('-19,26 -12,31 -4,31', '#3b3a52', 7, 'opacity=".5"'))
    : style === 'jing' ? form('-44,-26 -34,-60 0,-76 34,-66 48,-40 46,-20! 40,-30 30,-32 18,-29 4,-27 -10,-25! -18,-20 -20,0 -18,44! -34,46 -44,34! -46,0', H, { dark: HD, sh: [-4, -6], in: shape('-28,-48 -6,-62 22,-60 38,-48 20,-54 -2,-53 -24,-38', HL) + line('4,-58 6,-42 4,-28', HD, 2) + line('20,-58 22,-44 20,-30', HD, 2) })
    : form('-44,-16 -36,-58 0,-76 32,-68 46,-42 47,-16! 42,-34 26,-48! 8,-44 -12,-28 -24,-4 -26,30! -38,16', H, { dark: HD, sh: [-5, -6], in: shape('-30,-46 -8,-62 20,-62 36,-52 18,-55 -4,-52 -26,-34', HL) }) + line('-4,16 4,18 11,16', '#b98a88', 1.5) + line('27,15 33,16 39,14', '#b98a88', 1.5) + form('-26,-84 -10,-118 18,-122 34,-104! 14,-108 0,-98 -6,-78', '#f6e0a0', { dark: '#d3a75a', sh: [-3, -4] });
  return behind + form(face, C.skin, { dark: C.skinD, line: '#8a4a3c', sh: [0, 0], in: shape('-40,-60 50,-60 50,-26 30,-28 12,-32 -8,-26 -18,-8 -22,14 -40,10', mix(C.skin, C.skinD, .75)) + shape('-34,10 -18,26 4,40 22,46 30,46 20,56 -10,52 -36,30', mix(C.skin, C.skinD, .6)) + `<ellipse cx="2" cy="19" rx="9" ry="5" fill="#e88a6c" opacity=".38"/><ellipse cx="38" cy="17" rx="5" ry="4.4" fill="#e88a6c" opacity=".38"/>` })
    + eye(5, kid ? 4 : 2, kid ? 1.14 : 1, false) + eye(33.5, kid ? 3 : 1, kid ? .86 : .74, true)
    + ink(`-7,${-17 + by - tilt * .5} 4,${-22 + by} 16,${-18 + by + tilt}`, H, 4.6) + ink(`26,${-18 + by + tilt} 34,${-21 + by} 41,${-17 + by - tilt * .4}`, H, 4)
    + line('27,13 30,16.5 26,18', '#b06a54', 2) + mouth + front;
}
