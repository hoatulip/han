// The hero: a calligrapher's apprentice. Drawn from joints, so every pose is the same person.
// Page is 900 x 900, ground at y = 840, about five and a half heads tall, facing right unless flipped.
import { at, curve, form, g, hi, ink, line, lo, mix, move, rib, shape, P } from './kit.mjs';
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
const fist = (x, y, r, s = 1) => at(form('-13,-9 -3,-14 9,-11 14,-1 12,10 2,14 -10,11 -15,2', C.skin, { dark: C.skinD, line: '#8a4a3c', sh: [-3, -4], in: line('-2,-10 4,-4 2,2', '#b06a54', 1.8) + line('4,-10 10,-3 8,4', '#b06a54', 1.8) + line('-9,3 0,6 8,8', '#b06a54', 1.6) }), x, y, s, r);
const palm = (x, y, r, s = 1, f = 1) => at([['-2,-8 -6,-22 -8,-34', 8], ['3,-9 4,-25 5,-39', 8.4], ['8,-7 13,-21 17,-33', 8], ['11,-2 21,-11 27,-20', 7]].map(([p, w]) => form(rib(p, [w, w, w * .7]), C.skin, { dark: C.skinD, line: '#8a4a3c', sh: [-2, -2], ln: 1.4 })).join('') + form('-9,-9 2,-13 12,-7 13,6 4,14 -8,11 -12,0', C.skin, { dark: C.skinD, line: '#8a4a3c', sh: [-3, -4] }) + form(rib('-8,4 -17,-4 -21,-14', [9, 8, 6]), C.skin, { dark: C.skinD, line: '#8a4a3c', sh: [-2, -2], ln: 1.4 }), x, y, s, r, f);
/** The great brush. (x,y) is the grip, angle 0 points the tip straight up. up = length above the grip, dn = below. */
export function brush(x, y, r, up = 210, dn = 150, tip = '#2b2a3a', k = 1) {
  return at(form(rib(`0,${dn} 2,0 0,${-up}`, [11, 13, 14]), C.wood, { dark: lo(C.wood, .35), sh: [-5, 0], in: line(`-3,${dn - 10} -2,${-up + 20}`, hi(C.wood, .45), 2.2) }) + form(rib(`0,${dn - 4} 0,${dn + 8}`, [15, 12]), C.red, { dark: C.redD, sh: [-5, 0] }) + line(`0,${dn + 8} -4,${dn + 26} 3,${dn + 40}`, C.redD, 3)
    + form(`-9,${-up + 6}! 9,${-up + 6}! 13,${-up - 22}! -13,${-up - 22}!`, C.cream, { dark: C.creamD, sh: [-7, 0] }) + form(rib(`-10,${-up - 6} 10,${-up - 6}`, [6, 6], 0), C.red, { dark: C.redD, sh: [0, -3], ln: 1 })
    + form(`-13,${-up - 20} -25,${-up - 52} -20,${-up - 88} -2,${-up - 126} 8,${-up - 150}! 18,${-up - 112} 25,${-up - 72} 25,${-up - 46} 13,${-up - 20}`, tip, { dark: lo(tip, .45), sh: [-9, 0], in: ink(`-13,${-up - 36} -16,${-up - 66} -5,${-up - 104}`, hi(tip, .35), 6) }), x, y, k, r);
}
const shoe = (a, r, f = 1) => at(form('-15,-16 10,-18 20,-7 42,0 50,10 46,17 -14,17 -20,2', C.shoe, { dark: lo(C.shoe, .4), sh: [-2, -7], in: shape('-24,11 56,11 56,22 -24,22', C.cream) + line('6,-16 14,-2 26,-2', hi(C.shoe, .35), 2.4) }), a[0], a[1], 1, r, f);
function leg(hip, knee, ankle, r, back, f = 1) {
  const c = back ? mix(C.pants, C.pantsD, .6) : C.pants, k2 = mid(knee, ankle, .46);
  const wrap = [.5, .64, .78, .92].map(t => mid(knee, ankle, t)), a = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]) * 180 / Math.PI - 90;
  return form(rib(`${pt(mid(knee, ankle, .38))} ${pt(ankle)}`, [34, 25], .3), back ? C.creamD : C.cream, { dark: back ? mix(C.creamD, '#8a7a7a', .5) : C.creamD, sh: [-8, 0], in: wrap.map(w => at(line('-22,-5 0,4 22,-3', '#a98a64', 2), w[0], w[1], 1, a)).join('') }) + shoe(ankle, r, f)
    + form(rib(`${pt(hip)} ${pt(mid(hip, knee))} ${pt(knee)} ${pt(k2)}`, [56, 62, 52, 46], .5), c, { dark: lo(c, .35), sh: [-13, -5], in: ink(`${knee[0] - 16},${knee[1] - 14} ${knee[0] + 2},${knee[1] - 4} ${knee[0] + 20},${knee[1] - 12}`, lo(c, .5), 4) });
}
function sleeve(sh, el, wr, back, flare = 74) {
  const c = back ? mix(C.coat, C.coatD, .7) : C.coat, a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), cuff = mid(el, wr, .62), ux = Math.cos(a), uy = Math.sin(a);
  const fore = form(rib(`${pt(mid(el, wr, .4))} ${pt(wr)}`, [28, 20], .4), C.cream, { dark: C.creamD, sh: [-5, -5], in: [.66, .76, .86].map(t => { const m = mid(el, wr, t); return line(`${m[0] - uy * 16},${m[1] + ux * 16} ${m[0] + uy * 16},${m[1] - ux * 16}`, '#a98a64', 1.8); }).join('') });
  const b = rib(`${pt([sh[0] - (el[0] - sh[0]) * .06, sh[1] - (el[1] - sh[1]) * .06])} ${pt(mid(sh, el, .55))} ${pt(el)} ${pt(cuff)}`, [46, 50, 52, flare], .01), drop = [cuff[0] - ux * 4, cuff[1] - uy * 4 + flare * .42];
  return fore + form(b, c, { dark: lo(c, .36), sh: [-10, -12], in: ink(`${pt(mid(sh, el, .8))} ${el[0] + 6},${el[1] + 6} ${pt(mid(el, cuff, .8))}`, lo(c, .5), 5) + (C.clean || back ? '' : [[.5, 14, 9], [.72, 4, 6], [.62, 24, 5]].map(([t, d, r]) => { const m = mid(el, cuff, t); return `<circle cx="${m[0] - uy * d}" cy="${m[1] + ux * d}" r="${r}" fill="#25324a"/>`; }).join('')) })
    + at(form(rib(`0,${-flare * .52} 0,${flare * .52}`, [9, 11, 9], .6), C.sash, { dark: lo(C.sash, .32), sh: [-3, -3] }), cuff[0], cuff[1], 1, a * 180 / Math.PI);
}
/** Joints per pose. Left/right are screen sides: b = back arm/leg (drawn first), f = front. */
const poses = {
  idle: { head: [462, 262, 3], neck: [450, 322], sB: [492, 350], sF: [410, 360], waist: [442, 478], hipB: [466, 520], hipF: [424, 526], kB: [472, 656], kF: [404, 664], aB: [462, 802], aF: [352, 808], rB: 0, rF: -2, eB: [552, 424], wB: [574, 350], eF: [358, 440], wF: [404, 500], mood: 'calm', wind: 12,
    brush: [576, 344, 5, 150, 470], handF: 'fist', hem: [[348, 620], [398, 644], [462, 634], [526, 612]], scarf: '444,330 398,346 344,344 292,384 240,374 190,418', scarfW: [30, 42, 46, 52, 36, 4] },
  walk: { head: [476, 268, 4], neck: [462, 328], sB: [500, 356], sF: [424, 362], waist: [446, 478], hipB: [466, 520], hipF: [430, 522], kB: [404, 650], kF: [528, 636], aB: [286, 740], aF: [556, 800], rB: 52, rF: -10, eB: [556, 440], wB: [608, 496], eF: [372, 444], wF: [352, 520], mood: 'calm', wind: 26,
    back: [420, 440, -38, 210, 190], handF: 'fist', handB: 'palm', hem: [[340, 604], [404, 640], [480, 634], [552, 606]], scarf: '452,338 400,338 340,318 272,344 206,322 140,346', scarfW: [30, 42, 48, 54, 38, 4] },
  cast: { head: [512, 282, 8], neck: [490, 338], sB: [536, 352], sF: [446, 376], waist: [440, 490], hipB: [456, 540], hipF: [420, 536], kB: [330, 650], kF: [566, 640], aB: [204, 780], aF: [574, 806], rB: 24, rF: 0, eB: [626, 300], wB: [680, 214], eF: [352, 400], wF: [272, 346], mood: 'fierce', wind: 44,
    brush: [684, 206, 32, 90, 250], tip: '#ff8a3a', handF: 'palm', hem: [[296, 592], [372, 650], [490, 650], [590, 596]], scarf: '478,346 420,352 356,300 276,300 206,248 110,262', scarfW: [32, 46, 54, 62, 44, 4] },
  hurt: { head: [410, 300, -16], neck: [420, 356], sB: [466, 372], sF: [384, 388], waist: [462, 496], hipB: [488, 536], hipF: [446, 540], kB: [560, 652], kF: [440, 668], aB: [628, 790], aF: [392, 810], rB: -14, rF: 8, eB: [548, 424], wB: [578, 356], eF: [420, 470], wF: [484, 408], mood: 'shut', wind: -22,
    brush: [590, 352, 62, 130, 190], handF: 'palm', hem: [[396, 640], [456, 660], [540, 640], [596, 606]], scarf: '426,362 480,346 540,300 612,296 668,252 730,262', scarfW: [30, 42, 48, 50, 34, 4] },
  cheer: { head: [456, 218, -6], neck: [452, 278], sB: [498, 300], sF: [414, 306], waist: [450, 424], hipB: [474, 468], hipF: [426, 468], kB: [556, 556], kF: [372, 580], aB: [524, 690], aF: [300, 680], rB: 30, rF: 36, eB: [566, 236], wB: [570, 142], eF: [336, 262], wF: [322, 176], mood: 'joy', wind: 20,
    brush: [572, 134, 10, 60, 220], tip: '#ffc14a', handF: 'palm', hem: [[336, 546], [404, 590], [490, 588], [576, 540]], scarf: '444,288 396,300 340,340 280,338 226,390 166,400', scarfW: [30, 44, 50, 54, 36, 4], air: 1 },
};
export function hero(pose = 'idle', o = {}) {
  const p = { ...poses[pose], ...o }, rot = p.head[2];
  const scarf = form(rib(p.scarf, p.scarfW, 0), C.red, { dark: C.redD, sh: [-4, -16], in: ink(p.scarf, hi(C.red, .22), 9, 'transform="translate(0 -9)"') });
  const torso = [[p.sF[0] - 18, p.sF[1] + 6], [p.sF[0] + 6, p.sF[1] - 20], [p.neck[0], p.neck[1] - 8], [p.sB[0] - 4, p.sB[1] - 18], [p.sB[0] + 16, p.sB[1] + 6], [p.waist[0] + 46, p.waist[1] - 50], [p.waist[0] + 42, p.waist[1] + 8], [p.waist[0] - 42, p.waist[1] + 10], [p.waist[0] - 46, p.waist[1] - 46]];
  const pts = a => a.map(pt).join(' '), h = p.hem, w = p.waist;
  const skirt = `${w[0] - 42},${w[1] - 6} ${w[0]},${w[1] - 12} ${w[0] + 43},${w[1] - 6} ${mid([w[0] + 46, w[1]], h[3], .5).map((v, i) => v + (i ? -4 : 12))} ${pt(h[3])}! ${mid(h[3], h[2])[0]},${mid(h[3], h[2])[1] + 2} ${pt(h[2])}! ${mid(h[2], h[1])[0]},${h[2][1] - 34} ${pt(h[1])}! ${mid(h[1], h[0])[0]},${mid(h[1], h[0])[1] + 2} ${pt(h[0])}! ${mid([w[0] - 46, w[1]], h[0], .5).map((v, i) => v + (i ? -4 : -12))}`;
  const coatIn = ink(`${w[0] - 14},${w[1]} ${mid(w, h[1], .5)} ${h[1][0] + 18},${h[1][1] - 20}`, lo(C.coat, .5), 6) + ink(`${w[0] + 20},${w[1]} ${mid(w, h[2], .6)} ${h[2][0] + 14},${h[2][1] - 24}`, lo(C.coat, .5), 5);
  const collar = form(rib(`${p.sF[0] + 16},${p.sF[1] - 18} ${p.neck[0] - 6},${p.neck[1] + 46} ${w[0] + 24},${w[1] - 18}`, [14, 16, 15], 0), C.cream, { dark: C.creamD, sh: [-4, -4], ln: 1.4 }), collar2 = form(rib(`${p.sB[0] - 14},${p.sB[1] - 18} ${p.neck[0] + 14},${p.neck[1] + 34} ${p.neck[0] + 2},${p.neck[1] + 56}`, [13, 14, 10], 0), C.creamD, { dark: lo(C.creamD, .2), sh: [-4, -4], ln: 1.4 });
  const hand = (k, x, y, el) => { const a = Math.atan2(y - el[1], x - el[0]) * 180 / Math.PI; return k === 'palm' ? palm(x + Math.cos(a / 57.3) * 8, y + Math.sin(a / 57.3) * 8, a + 90, 1.05) : fist(x + Math.cos(a / 57.3) * 7, y + Math.sin(a / 57.3) * 7, a, 1.05); };
  const neck = form(rib(`${p.neck[0] + 2},${p.neck[1] + 20} ${mid(p.neck, p.head, .5)}`, [34, 27], 0), mix(C.skin, C.skinD, .8), { dark: C.skinD, sh: [-5, 0], line: '#8a4a3c' });
  const satchel = '';
  const body = (p.back ? brush(...p.back, C.hair) : '') + scarf + leg(p.hipB, p.kB, p.aB, p.rB, true) + sleeve(p.sB, p.eB, p.wB, true) + (p.brush ? brush(...p.brush, p.tip ?? C.hair) : '') + hand(p.brush ? 'fist' : p.handB ?? 'fist', ...p.wB, p.eB)
    + leg(p.hipF, p.kF, p.aF, p.rF, false) + form(skirt, C.coat, { dark: C.coatD, sh: [-16, -8], in: coatIn + line(pts(h.slice(0, 2)), C.sash, 9) + line(pts(h.slice(2)), C.sash, 9) })
    + form(torso.map(pt).join(' '), C.coat, { dark: C.coatD, sh: [-20, -4], in: ink(`${w[0] + 30},${w[1] - 6} ${w[0] + 6},${w[1] - 34} ${w[0] - 20},${w[1] - 48}`, lo(C.coat, .5), 5) + ink(`${w[0] - 38},${w[1] - 4} ${w[0] - 22},${w[1] - 26} ${w[0] - 2},${w[1] - 34}`, lo(C.coat, .5), 4) })
    + neck + collar2 + collar + form(rib(`${w[0] - 47},${w[1] - 4} ${w[0]},${w[1] + 6} ${w[0] + 46},${w[1] - 5}`, [30, 33, 30], .2), C.sash, { dark: lo(C.sash, .32), sh: [-12, -9], in: ink(`${w[0] - 40},${w[1]} ${w[0]},${w[1] + 9} ${w[0] + 40},${w[1]}`, lo(C.sash, .5), 3.4) })
    + form(rib(`${w[0] - 20},${w[1] + 8} ${w[0] - 34 - p.wind * .4},${w[1] + 48} ${w[0] - 30 - p.wind * .9},${w[1] + 92}`, [14, 18, 20], 0), C.sash, { dark: lo(C.sash, .32), sh: [-5, -3] }) + form(`${w[0] - 32},${w[1] - 8} ${w[0] - 12},${w[1] - 10} ${w[0] - 8},${w[1] + 10} ${w[0] - 28},${w[1] + 14}`, hi(C.sash, .15), { dark: lo(C.sash, .32), sh: [-4, -5] })
    + sleeve(p.sF, p.eF, p.wF, false, 80)
    + form(rib(`${p.sF[0] + 4},${p.sF[1] - 12} ${p.neck[0] - 4},${p.neck[1] + 12} ${p.neck[0] + 22},${p.neck[1] + 10} ${p.sB[0] - 8},${p.sB[1] - 20}`, [26, 36, 34, 24]), C.red, { dark: C.redD, sh: [-6, -12], in: ink(`${p.sF[0] + 12},${p.sF[1] - 10} ${p.neck[0]},${p.neck[1] + 20} ${p.sB[0] - 14},${p.sB[1] - 14}`, C.redD, 5) })
    + at(head(p.mood, { wind: p.wind }), p.head[0], p.head[1] - 6, 1.2, rot) + hand(p.handF, ...p.wF, p.eF);
  void curve; void move; void P; void satchel; void g;
  return body;
}
