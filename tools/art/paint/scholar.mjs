// The Pale Scholar: he scrapes words off the world so nothing can be lost again. Tall, courteous, hollow.
// Page 900 x 900, facing left by default toward the hero (draw with fx = -1 to turn him).
import { at, form, hi, ink, line, lo, mix, rib, rng, shape, paper } from './kit.mjs';
const C = { robe: '#ece4d4', robeD: '#b3aabb', in: '#3b3947', inD: '#25222f', skin: '#eadfd6', skinD: '#b9a9b4', hair: '#f4f0ea', hairD: '#bdb6c6', hat: '#2f2c39', seal: '#c8402f', ash: '#8f8798' };
const R = { dark: C.robeD, line: '#6f6679' };
/** Long narrow face, three-quarter, facing right in local units; chin near (16,66). */
export function scholarHead(mood = 'calm') {
  const narrow = mood === 'angry' ? .55 : mood === 'hurt' ? 1.5 : .78, L = '#3a3242';
  const eye = (x, k) => `<path d="M${x - 11 * k} 2Q${x} ${-7 * narrow} ${x + 11 * k} 0Q${x + 1} ${5 * narrow} ${x - 11 * k} 2Z" fill="#fbf8f2"/><circle cx="${x + 2.4 * k}" cy="-.6" r="${3.8 * k}" fill="#8f93a8"/><circle cx="${x + 2.6 * k}" cy="-.6" r="${1.7 * k}" fill="#2a2433"/>` + ink(`${x - 14 * k},4 ${x - 4 * k},${-5 * narrow} ${x + 5 * k},${-5.4 * narrow} ${x + 13 * k},-1`, L, 4.4) + line(`${x - 9 * k},-11 ${x},-13 ${x + 8 * k},-11`, '#a08f9f', 1.6);
  const b = mood === 'angry' ? [-16, -11, -17] : mood === 'hurt' ? [-20, -26, -25] : [-22, -25, -21];
  const wing = (y, x, d) => form(rib(`${x},${y} ${x + d * 100},${y - 12} ${x + d * 225},${y + 4}`, [7, 12, 4]), C.hat, { dark: '#191722', line: '#0f0d16', sh: [0, -5] });
  return wing(-74, -28, -1)
    // long hair falling behind
    + form('-34,-44 -46,0 -52,60 -70,130 -62,190 -84,250! -40,214 -30,150 -14,90 -14,20', C.hair, { dark: C.hairD, line: '#7f768a', sh: [-9, -4], in: ink('-40,10 -46,80 -58,150', C.hairD, 4) + ink('-28,40 -32,110 -46,180', C.hairD, 3) })
    + form('-30,-34 -24,-62 6,-68 30,-58 38,-30 35,-10 38,6 33,26 27,48 14,66 4,64 -10,46 -24,22 -31,0', C.skin, { dark: C.skinD, line: '#6f5f72', sh: [0, 0], in: shape('-34,-70 40,-70 42,-38 10,-34 -12,-24 -20,6 -22,30 -40,20', C.skinD) + shape('-26,16 -8,42 8,54 20,52 30,40 20,76 -10,70 -40,30', C.skinD) + shape('-10,12 2,22 8,40 0,38 -10,26', mix(C.skin, C.skinD, .55)) + shape('36,10 30,20 28,34 36,30', mix(C.skin, C.skinD, .55)) })
    + eye(2, 1) + eye(28, .7) + ink(`-14,${b[0]} 0,${b[1]} 13,${b[2] + (mood === 'angry' ? 8 : 0)}`, C.ash, 4) + ink(`21,${b[2] + (mood === 'angry' ? 8 : 0)} 29,${b[1] + 2} 36,${b[0]}`, C.ash, 3.4)
    + line('22,-2 27,18 21,22', '#a08f9f', 2) + (mood === 'hurt' ? shape('10,38 18,35 24,38 20,45 13,45', '#5a3a48') : ink(mood === 'angry' ? '8,40 16,37 25,39' : '8,38 17,40 26,36', '#6a4658', 3.2))
    + line('6,50 8,58 7,72', C.hairD, 2.4)
    // hair at the temple, then the black gauze hat
    + form('-34,-46 -22,-50 -16,-28 -20,10 -14,60 -22,110! -32,60 -34,10 -38,-20', C.hair, { dark: C.hairD, line: '#7f768a', sh: [-5, -2] })
    + form('-40,-48 -36,-66 0,-72 36,-64 42,-46 8,-54', C.hat, { dark: '#191722', line: '#0f0d16', sh: [-3, -6] }) + form('-34,-66 -32,-104 -14,-122 16,-122 32,-106 34,-64 0,-70', C.hat, { dark: '#191722', line: '#0f0d16', sh: [-12, -3], in: ink('-22,-72 -22,-98 -8,-112', '#5a566e', 6) })
    + wing(-74, 32, 1);
}
/** Torn paper strips and blank pages drifting off him. */
const scraps = (seed, n, x0, y0, w, h) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = x0 + r() * w, y = y0 + r() * h, s = 5 + r() * 15, a = r() * 180; return at(form(`${-s},${-s * .5}! ${s},${-s * .7}! ${s * .9},${s * .6}! ${-s * .8},${s * .5}!`, '#f6f0e2', { dark: '#cfc6cf', line: '#8f8798', sh: [-2, -3], ln: 1 }), x, y, 1, a); }).join(''); };
/** Long-fingered hand. */
const hand = (x, y, r, f = 1) => at([['4,-4 14,-20 16,-42', 7], ['9,-2 22,-16 28,-36', 7], ['12,3 27,-7 36,-22', 6.4]].map(([p, w]) => form(rib(p, [w, w * .9, w * .4]), C.skin, { dark: C.skinD, line: '#6f5f72', sh: [-2, -1], ln: 1.3 })).join('') + form('-10,-8 4,-10 15,0 12,11 -6,12', C.skin, { dark: C.skinD, line: '#6f5f72', sh: [-3, -3] }) + form(rib('-4,-6 -4,-18 2,-30', [7, 6, 3]), C.skin, { dark: C.skinD, line: '#6f5f72', sh: [-1, -1], ln: 1.3 }), x, y, 1, r, f);
/** A scraper for lifting ink off paper: a stubby wooden handle and a short, broad, round-ended blade, with curls of shaved paper. */
const knife = (x, y, r) => at(form('-9,46 9,46 11,20 8,-8 -8,-8 -11,20', '#a8703f', { dark: '#6b4030', line: '#4a2c2c', sh: [-6, 0], in: line('-10,30 10,30', '#cf4630', 5) }) + form('-9,-6! 9,-6! 11,-18! 21,-26! 23,-74! -23,-74! -21,-26! -11,-18!', '#c3ccd6', { dark: '#8c97aa', line: '#4e5468', sh: [-12, 0] }) + shape('-23,-76! 23,-76! 23,-70! -23,-70!', '#f4f6f8'), x, y, 1, r);
export function scholar(mood = 'calm', o = {}) {
  const a = mood === 'angry', h = mood === 'hurt';
  // facing left: body is drawn mirrored for the head only
  const robe = '396,300 372,356 352,430 340,520 322,620 296,720 268,800 236,856! 286,838 318,856! 344,824 376,852! 410,826 452,858! 486,826 530,850! 560,820 620,846! 604,760 586,660 572,560 560,450 548,360 524,300 460,276';
  return scraps(4, 16, 120, 500, 660, 360)
    // blank scroll unrolling around him
    + (o.bare ? '' : paper(a ? '600,340 720,260 830,330 790,460 680,540 690,680 830,720 890,640' : '600,430 690,380 790,430 780,560 680,640 700,760 820,800 890,740', 96, { turns: 2.3, phase: .5 }))
    // back sleeve, hanging, hand behind
    + form(a ? '520,310 600,300 680,262 742,210! 760,300 748,400 700,470 640,420 560,410' : '524,312 580,360 628,430 660,520! 680,600 640,664 590,640 556,540 530,430', mix(C.robe, C.robeD, .5), { ...R, dark: lo(C.robeD, .18), sh: [-12, -14], in: ink(a ? '560,350 640,350 700,300' : '570,400 600,480 620,580', C.ash, 6) })
    + (a ? hand(748, 214, 30) : '')
    + form(robe, C.robe, { ...R, sh: [-46, -10], in: ink('470,500 450,640 410,800', C.ash, 7) + ink('520,520 520,660 540,810', C.ash, 7) + ink('380,520 356,660 310,810', mix(C.robe, C.robeD, .8), 6) + shape('436,300 500,300 492,420 470,560 462,700 470,870 440,870 430,700 436,540', C.in) + shape('470,300 500,300 492,420 470,560 462,700 470,870 458,870 450,700 458,540', C.inD) })
    // crossed collars, sash, and the empty seal
    + form(rib('410,292 440,350 486,420', [30, 32, 30], 0), C.hair, { dark: C.hairD, line: '#7f768a', sh: [-6, -5] }) + form(rib('512,290 490,340 462,388', [30, 32, 26], 0), mix(C.hair, C.hairD, .4), { dark: C.hairD, line: '#7f768a', sh: [-6, -5] })
    + form(rib('352,470 450,486 566,468', [34, 38, 34], .1), C.in, { dark: C.inD, line: '#15131c', sh: [-16, -10] }) + form(rib('420,486 412,560 396,650 404,730', [16, 18, 20, 22], 0), C.in, { dark: C.inD, line: '#15131c', sh: [-6, 0] }) + at(`<rect x="-15" y="-15" width="30" height="30" rx="3" fill="none" stroke="${C.seal}" stroke-width="6.5"/>`, 430, 486, 1, -4)
    // neck, head turned left
    + form(rib('462,300 456,250', [46, 38], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f5f72', sh: [-6, 0] }) + at(scholarHead(mood), 452, a ? 206 : h ? 216 : 202, 1.18, a ? 8 : h ? -12 : 4, -1)
    // front sleeve: a long falling bell, one fine hand, the scraper
    + (h ? form('400,306 360,330 330,380 372,420! 352,520 380,620! 430,560 452,460 440,360', C.robe, { ...R, sh: [-16, -16], in: ink('400,380 410,470 396,560', C.ash, 6) }) + hand(372, 352, 20, -1)
      : knife(a ? 176 : 232, a ? 226 : 372, a ? -38 : -14) + hand(a ? 186 : 236, a ? 244 : 388, a ? -36 : -18, -1)
        + form(a ? '412,300 340,274 268,246 206,232 196,262! 214,340 232,440 258,520! 320,470 380,420 440,380' : '410,304 350,340 292,370 252,376 246,410! 252,500 262,600 282,690! 340,610 396,500 444,390', C.robe, { ...R, sh: [-20, -20], in: ink(a ? '390,320 310,330 244,330' : '396,350 330,420 288,520', C.ash, 7) + ink(a ? '400,360 330,400 272,450' : '410,400 350,500 306,600', C.ash, 6) + line(a ? '198,262 214,340 232,440 258,518' : '248,410 254,500 264,600 284,688', C.in, 13) }))
    + scraps(9, 9, 180, 560, 520, 290);
}
void hi;
