// Master Bai, the Pale Scholar. He scrapes words off the world so that nothing can be lost again. Tall, courteous, worn out by grief.
// His scraper is Mo's brush with a blade where the bristles should be: the same pole, as tall as he is. All paper comes off it in one sweep.
// Page 900 x 900, ground y = 850, facing left toward the hero (draw with fx = -1 to turn him).
import { at, dryShape, form, g, hi, ink, line, lo, mix, paper, rib, shape, stroke } from './kit.mjs';
const C = { robe: '#ebe2d2', robeD: '#a99fb4', in: '#383749', inD: '#211f2c', skin: '#ead6c4', skinD: '#b08f96', hair: '#f6f2ea', hairD: '#b9b1c6', hat: '#2f2c39', hatD: '#171520', seal: '#c8402f', ash: '#8b8296', wood: '#6f5a55' };
const R = { dark: C.robeD, line: '#5f576c', ln: 2.4 }, S = { dark: C.skinD, line: '#6f4f5a', sh: [0, 0], flat: 1 }, n1 = v => Math.round(v * 10) / 10;
/** One lock of hair: root, length, how far the wind carries the tip, width. */
const lock = (x, y, l, b, w, c = C.hair, bow = 0) => form(rib(`${x},${y} ${n1(x + bow - b * .05)},${n1(y + l * .24)} ${n1(x + bow * .5 - b * .34 - w * .3)},${n1(y + l * .52)} ${n1(x + bow - b * .5 + w * .2)},${n1(y + l * .78)} ${n1(x - b - w * .3)},${n1(y + l)}`, [w * .7, w, w * .95, w * .55, 1], 0), c, { dark: C.hairD, line: '#857b95', sh: [-w * .28, 0], ln: 1.5, flat: 1 });

/** Long narrow face, three-quarter, facing right in local units; chin near (16,68). o.blow: how far the hair is carried back. */
export function scholarHead(mood = 'calm', o = {}) {
  const b = o.blow ?? 14, a = mood === 'angry', h = mood === 'hurt', L = '#2c2536', open = a ? .44 : h ? .8 : .42;
  // the lid is the heavy part: a full, folded shape that covers the top of the iris
  const eye = (x, y, k, t) => { const w = 11.5 * k, e = 10 * open, iy = h ? -.5 : 1, id = `b${Math.round(x)}${mood}`, q = `M${n1(-w)} 2C${n1(-w * .5)} ${n1(-e * .8)} ${n1(w * .5)} ${n1(-e * .9)} ${n1(w)} ${h ? 2 : 4}C${n1(w * .5)} ${n1(e * .7 + 4)} ${n1(-w * .5)} ${n1(e * .7 + 4)} ${n1(-w)} 2Z`;
    return at(shape(`${-w - 2},2! ${-w * .7},-10 ${w * .2},-13 ${w + 1},-6 ${w + 3},5! ${w * .5},${-e * .8} ${-w * .5},${-e * .7}`, mix(C.skin, C.skinD, .6)) + ink(`${-w - 1},-7 0,-14.5 ${w + 2},-6`, '#8f6a78', 2.2) + `<clipPath id="${id}"><path d="${q}"/></clipPath><path d="${q}" fill="#f4ece6"/><g clip-path="url(#${id})"><circle cx="${n1(2 * k)}" cy="${iy}" r="${n1(6.2 * k)}" fill="#62668a"/><circle cx="${n1(2 * k)}" cy="${iy}" r="${n1(3 * k)}" fill="#241f2e"/></g><circle cx="${n1(.2 * k)}" cy="${iy}" r="1.3" fill="#fff"/>`
      + ink(`${-w - 2},3 ${-w * .5},${n1(-e * .62)} ${w * .5},${n1(-e * .7)} ${w + 2},${h ? 3 : 5}`, L, 3.5) + line(`${-w * .5},${n1(e * .6 + 7)} ${w * .1},${n1(e * .6 + 9)} ${w * .8},${n1(e * .6 + 7)}`, mix(C.skin, C.skinD, .85), 1.8), x, y, 1, t); };
  const wing = (x, d, sag) => form(rib(`${x},-78 ${x + d * 74},${-90 - sag * .2} ${x + d * 150},${-84 + sag * .2} ${x + d * 216},${-70 + sag}`, [7, 13, 12, 5]), C.hat, { dark: C.hatD, line: '#0f0d16', sh: [0, -5], flat: 1 });
  return wing(-26, -1, h ? 40 : 0)
    // hair behind, both sides, in separate locks
    + [[-28, -40, 250, b * 2.6 + 18, 30, C.hairD, -14], [-34, -44, 215, b * 3.2 + 30, 26, C.hair, -18], [-22, -30, 236, b * 1.9 + 4, 24, C.hair, -6], [26, -30, 190, b * 1.5 - 14, 22, C.hairD, 14]].map(l => lock(...l)).join('')
    + form('-28,-34 -24,-60 4,-66 28,-58 38,-32 35,-13 40,2 37,18 31,36 25,53 16,68 7,68 -7,53 -20,30 -28,4', C.skin, { ...S, in: dryShape('-40,-76 50,-76 44,-44 12,-40 -12,-32 -18,-6 -20,14 -40,20', mix(C.skin, C.skinD, .8))
      // the cheekbone: one hard plane from ear to jaw
      + shape('-34,0! -18,16 -4,22 4,31! 1,44 6,56 14,72! -6,74 -34,44', mix(C.skin, C.skinD, .8)) + shape('34,20! 28,38 27,50 34,40', mix(C.skin, C.skinD, .6)) })
    + eye(-2, 0, 1, a ? 10 : -7) + eye(28, 1, .68, a ? -8 : 12)
    + (a ? ink('-18,-23 -2,-20 13,-8', L, 5.4) + ink('20,-8 28,-17 38,-20', L, 4.4) : ink('-16,-13 -2,-22 13,h'.replace('h', h ? -33 : -27), '#55495f', 4.4) + ink(`22,${h ? -32 : -27} 30,-24 38,-16`, '#55495f', 3.8))
    + line('22,7 30,18 22,22', '#8f6a72', 2.3) + (h ? shape('9,38 17,34 26,37 23,47 13,48', '#5a3244') : ink(a ? '8,40 17,37 27,41' : '9,41 18,39 28,42', '#6a4050', 3.4))
    // a long thin beard and the loose strands at the temples
    + lock(12, 65, 70, b * .8 + 4, 7) + lock(-25, -44, 178, b * 1.1 + 4, 20, C.hair, -9) + lock(-19, -46, 96, b * .5, 9, C.hair, 5) + lock(35, -38, 150, b * .8 - 12, 12, C.hair, 9)
    // black gauze hat
    + form('-40,-46 -36,-66 0,-73 36,-65 42,-44 8,-55', C.hat, { dark: C.hatD, line: '#0f0d16', sh: [-3, -6], flat: 1 }) + form('-34,-66 -33,-106 -14,-124 16,-124 33,-108 34,-64 0,-71', C.hat, { dark: C.hatD, line: '#0f0d16', sh: [-14, -3], flat: 1, in: ink('-22,-74 -22,-100 -8,-114', '#5a566e', 6) })
    + wing(30, 1, h ? -18 : 8);
}
/** The scraper, from butt a to blade b. */
export function scraper(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI, L = l - 46;
  return at(form(`-7,0 -8,${-L * .5} -7,${-L} 7,${-L} 8,${-L * .5} 7,0`, C.wood, { dark: lo(C.wood, .45), sh: [-5, 0], ln: 2, flat: 1, in: ink(`-3,-20 -4,${-L * .5} -3,${-L + 20}`, hi(C.wood, .3), 2.6) }) + [.24, .52, .8].map(t => ink(`-9,${-L * t} 0,${-L * t - 2} 9,${-L * t}`, lo(C.wood, .55), 4)).join('') + line('-9,6 -14,22 -7,38', C.ash, 3.5)
    + form(`-11,${-L + 10} 11,${-L + 10} 20,${-L - 8} 74,${-L - 18}! 78,${-L - 34}! -78,${-L - 34}! -74,${-L - 18}! -20,${-L - 8}`, C.in, { dark: C.inD, line: '#15131c', sh: [-8, -6], flat: 1 }) + form(`-76,${-L - 32}! 76,${-L - 32}! 86,${-l}! -86,${-l}!`, '#bcc6d2', { dark: '#8592a8', line: '#4e5468', sh: [-20, 0], ln: 2, flat: 1, in: shape(`-90,${-l + 7}! 90,${-l + 7}! 90,${-l - 4}! -90,${-l - 4}!`, '#f7f8f8') }), a[0], a[1], 1, r);
}
const grip = (x, y, r = 0, f = 1) => at(form('-15,-15 -2,-20 14,-17 19,-4 17,11 6,19 -10,16 -17,4', C.skin, { ...S, sh: [-3, -5], in: [-9, 0, 9].map(v => line(`1,${v} 17,${v + 1}`, C.skinD, 2)).join('') }) + form('-16,-4 -6,-13 9,-10 11,-4 -2,1 -12,6', C.skin, { ...S, sh: [-2, -3] }), x, y, 1, r, f);
const fingers = (x, y, r, f = 1) => at([['4,-4 14,-20 14,-44', 8], ['9,-2 23,-16 27,-38', 8], ['12,3 28,-7 36,-24', 7]].map(([p, w]) => form(rib(p, [w, w * .9, w * .4]), C.skin, { ...S, sh: [-2, -1], ln: 1.3 })).join('') + form('-12,-8 4,-11 16,0 13,12 -7,13', C.skin, { ...S, sh: [-3, -3] }) + form(rib('-4,-6 -6,-20 0,-33', [8, 7, 3]), C.skin, { ...S, sh: [-1, -1], ln: 1.3 }), x, y, 1, r, f);
const sweep = (p, w, o) => paper(p, w, { edgeC: '#7a7088', back: '#b3a8bd', shade: '#d6cbd0', n: 120, ...o });
const folds = l => l.map(([p, w, c = C.ash]) => ink(p, c, w)).join('');
const sash = (p, e) => form(rib(p, [32, 38, 32], .1), C.in, { dark: C.inD, line: '#15131c', sh: [-14, -10], flat: 1 }) + form(rib(e, [15, 20, 22, 12], 0), C.in, { dark: C.inD, line: '#15131c', sh: [-6, 0], flat: 1 });
const seal = (x, y, r) => at(`<rect x="-14" y="-14" width="28" height="28" rx="3" fill="none" stroke="${C.seal}" stroke-width="6"/>`, x, y, 1, r);
const collar = (a, b) => form(rib(b, [26, 30, 22], 0), mix(C.hair, C.hairD, .35), { dark: C.hairD, line: '#857b95', sh: [-6, -5], flat: 1 }) + form(rib(a, [28, 32, 26], 0), C.hair, { dark: C.hairD, line: '#857b95', sh: [-6, -5], flat: 1 });
const cuff = p => line(p, C.in, 12);

const poses = {
  // he waits, a little bent, the strip he has just lifted still curling off the blade
  calm: o => (o.bare ? '' : sweep('236,836 150,800 78,690 120,560 72,440 130,330 96,236', 104, { turns: 1.25, phase: -.35 }))
    + form('520,320 580,370 630,460 668,570 690,690! 640,700 590,650 548,560 520,450', mix(C.robe, C.robeD, .5), { ...R, dark: lo(C.robeD, .18), sh: [-12, -14], in: folds([['570,420 620,540 650,650', 7, lo(C.robeD, .1)]]) }) + fingers(676, 704, 168)
    + form('402,296 380,350 372,440 380,520 366,640 340,752 300,852! 372,838 444,856 520,840 610,858 700,844 800,862! 860,852! 784,792 704,716 640,616 598,520 574,430 552,350 524,304 464,280', C.robe, { ...R, sh: [-44, -12], in: shape('404,500 440,500 436,640 420,760 402,870 350,870 380,740 392,620', C.in) + folds([['500,520 540,660 640,800', 9], ['466,530 486,690 548,840', 8], ['560,500 610,630 720,770', 8], ['448,340 430,410 424,470', 7, mix(C.robe, C.robeD, .9)]]) })
    + collar('430,292 432,360 470,452', '512,300 480,372 446,420') + sash('376,486 456,500 566,482', '400,500 384,580 394,660 374,740') + seal(414, 498, -4)
    + scraper([346, 226], [224, 846]) + form('420,312 372,350 322,404 282,452 268,488! 296,560 330,632 372,690! 410,620 440,520 462,400 454,336', C.robe, { ...R, sh: [-24, -20], in: folds([['410,360 360,450 340,560', 9], ['432,400 400,500 380,610', 8]]) + cuff('272,486 300,560 332,630 370,686') }) + grip(296, 474, 12, -1)
    + form(rib('462,300 440,262', [44, 38], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('calm', { blow: 20 }), 424, 206, 1.2, 9, -1),
  // one stroke of the scraper, from the ground behind him over his head; everything he wears follows it
  angry: () => sweep('138,214 250,96 420,34 610,58 760,170 838,330 800,500 830,640', 150, { turns: 1.05, phase: -.4 })
    + form('540,350 620,350 706,390 790,470! 770,540 690,550 610,500 540,440', mix(C.robe, C.robeD, .5), { ...R, dark: lo(C.robeD, .18), sh: [-12, -14], in: folds([['570,390 660,420 750,490', 8, lo(C.robeD, .1)]]) })
    + form('432,330 404,384 402,460 386,540 340,640 272,746 186,846! 290,822 390,852 500,828 610,852 730,814 890,836! 812,740 720,646 650,548 612,450 588,366 548,316 484,300', C.robe, { ...R, sh: [-46, -14], in: shape('420,520 462,520 440,640 390,750 320,870 240,870 330,750 392,640', C.in) + folds([['520,530 580,680 720,810', 10], ['480,540 500,700 560,840', 9], ['580,500 660,630 800,760', 9], ['470,360 446,420 440,490', 7, mix(C.robe, C.robeD, .9)]]) })
    + collar('462,312 458,380 490,470', '540,318 510,384 474,440') + sash('396,506 476,522 590,500', '590,500 660,540 740,530 810,570') + seal(440, 520, -6)
    + scraper([598, 486], [126, 236]) + form('470,330 430,330 380,330 340,338! 356,400 410,470 480,530 560,560! 560,480 540,400 520,346', C.robe, { ...R, sh: [-20, -22], in: folds([['460,370 430,390 400,400', 8], ['490,400 490,460 520,520', 8]]) + cuff('340,342 362,402 412,468 482,528 556,556') }) + grip(332, 348, -62, -1) + grip(520, 444, -62, -1)
    + form(rib('490,318 462,276', [46, 40], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('angry', { blow: 62 }), 436, 224, 1.2, 12, -1),
  // colour has landed on him; the scraper slips
  hurt: () => sweep('300,842 220,800 140,836 60,812 20,846', 74, { turns: 1.1, phase: -.3 }) + scraper([118, 486], [420, 842])
    + form('590,330 650,380 700,470 716,590! 660,600 610,540 580,440', mix(C.robe, C.robeD, .5), { ...R, dark: lo(C.robeD, .18), sh: [-12, -14] }) + fingers(700, 606, 150)
    + form('470,306 436,360 424,440 436,520 440,640 428,750 396,848! 470,832 540,854 620,836 700,854 790,838 872,852! 800,770 738,670 700,560 680,460 650,370 606,318 540,290', C.robe, { ...R, sh: [-44, -12], in: shape('456,500 496,500 500,640 492,760 470,870 424,870 444,750 448,620', C.in) + folds([['560,520 610,660 700,800', 9], ['526,530 548,690 600,840', 8]])
      + [['540,400 590,420 640,440 690,500', [60, 78, 50, 4], ['#d98a2f', '#f5bd4a', '#fff0b0'], 3], ['570,590 620,610 660,650 690,720', [56, 70, 44, 4], ['#1f6a78', '#3f9fa8', '#b8e6df'], 5], ['486,640 530,650 560,690 590,760', [44, 56, 36, 4], ['#8f2a2b', '#cb4a31', '#f2a07a'], 7]].map(([p, w, c, k]) => stroke(p, w, c, { seed: k, wet: .6, hairs: 12, drops: 5, drop: 1 })).join('') })
    + collar('500,306 500,370 530,460', '586,312 556,380 516,430') + sash('432,490 520,506 656,488', '470,504 450,590 470,670 448,740') + seal(480, 504, -4)
    + form(rib('540,310 540,272', [44, 38], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('hurt', { blow: -26 }), 546, 214, 1.2, -14, -1)
    + form('500,330 450,330 402,300 372,256! 350,320 350,400 372,480 410,540! 460,500 500,440 520,380', C.robe, { ...R, sh: [-20, -20], in: folds([['480,360 430,370 396,400', 8], ['490,390 450,430 420,480', 7]]) + cuff('372,262 354,322 354,400 374,476 408,534') }) + fingers(376, 268, -6, -1),
};
export const scholar = (mood = 'calm', o = {}) => poses[mood](o);
void g;
