// Master Bai, the Pale Scholar. He scrapes words off the world so that nothing can be lost again. Tall, courteous, worn out by grief.
// His scraper is Mo's brush with a blade where the bristles should be: the same pole, as tall as he is. All paper comes off it in one sweep.
// Page 900 x 900, ground y = 850, facing left toward the hero (draw with fx = -1 to turn him).
import { at, dryShape, face, flow, form, g, hi, ink, line, lo, mix, paper, rib, shape, st, stroke } from './kit.mjs';
const C = { robe: '#ebe2d2', robeD: '#a99fb4', in: '#383749', inD: '#211f2c', skin: '#ead6c4', skinD: '#b08f96', hair: '#f6f2ea', hairD: '#b9b1c6', hat: '#2f2c39', hatD: '#171520', seal: '#c8402f', ash: '#8b8296', wood: '#6f5a55' };
const R = { dark: C.robeD, line: '#5f576c', ln: 2.4 }, S = { dark: C.skinD, line: '#6f4f5a', sh: [0, 0], flat: 1 }, n1 = v => Math.round(v * 10) / 10;
/** One lock of hair: root, length, how far the wind carries the tip, width. */
const lock = (x, y, l, b, w, c = C.hair, bow = 0) => form(rib(`${x},${y} ${n1(x + bow - b * .05)},${n1(y + l * .24)} ${n1(x + bow * .5 - b * .34 - w * .3)},${n1(y + l * .52)} ${n1(x + bow - b * .5 + w * .2)},${n1(y + l * .78)} ${n1(x - b - w * .3)},${n1(y + l)}`, [w * .7, w, w * .95, w * .55, 1], 0), c, { dark: C.hairD, line: '#857b95', sh: [-w * .28, 0], ln: 1.5, flat: 1 });

/** Long narrow face, three-quarter, facing right in local units; chin near (16,68). o.blow: how far the hair is carried back. */
const scholarHead0 = (mood = 'calm', o = {}) => {
  const b = o.blow ?? 14, a = mood === 'angry', h = mood === 'hurt', L = '#2c2536', open = a ? .4 : h ? .7 : .34;
  // the lid is the heavy part: a full, folded shape that covers the top of the iris
  const eye = (x, y, k, t) => { const w = 11.5 * k, e = 10 * open, iy = h ? -.5 : 1, id = `b${Math.round(x)}${mood}`, q = `M${n1(-w)} 2C${n1(-w * .5)} ${n1(-e * .8)} ${n1(w * .5)} ${n1(-e * .9)} ${n1(w)} ${h ? 2 : 4}C${n1(w * .5)} ${n1(e * .7 + 4)} ${n1(-w * .5)} ${n1(e * .7 + 4)} ${n1(-w)} 2Z`;
    return at(shape(`${-w - 2},2! ${-w * .7},-10 ${w * .2},-13 ${w + 1},-6 ${w + 3},5! ${w * .5},${-e * .8} ${-w * .5},${-e * .7}`, mix(C.skin, C.skinD, .6)) + ink(`${-w - 1},-7 0,-14.5 ${w + 2},-6`, '#8f6a78', 2.2) + `<clipPath id="${id}"><path d="${q}"/></clipPath><path d="${q}" fill="#f4ece6"/><g clip-path="url(#${id})"><circle cx="${n1(2 * k)}" cy="${iy}" r="${n1(6.2 * k)}" fill="#62668a"/><circle cx="${n1(2 * k)}" cy="${iy}" r="${n1(3 * k)}" fill="#241f2e"/></g><circle cx="${n1(.2 * k)}" cy="${iy}" r="1.3" fill="#fff"/>`
      + ink(`${-w - 2},3 ${-w * .5},${n1(-e * .62)} ${w * .5},${n1(-e * .7)} ${w + 2},${h ? 3 : 5}`, L, 3.5) + line(`${-w * .5},${n1(e * .6 + 7)} ${w * .1},${n1(e * .6 + 9)} ${w * .8},${n1(e * .6 + 7)}`, mix(C.skin, C.skinD, .85), 1.8), x, y, 1, t); };
  const wing = (x, d, sag) => form(rib(`${x},-78 ${x + d * 74},${-90 - sag * .2} ${x + d * 150},${-84 + sag * .2} ${x + d * 216},${-70 + sag}`, [7, 13, 12, 5]), C.hat, { dark: C.hatD, line: '#0f0d16', sh: [0, -5], flat: 1 });
  return wing(-26, -1, h ? 40 : 0)
    // hair behind, both sides, in separate locks
    + [[-28, -40, 250, b * 2.6 + 18, 30, C.hairD, -14], [-34, -44, 215, b * 3.2 + 30, 26, C.hair, -18], [-22, -30, 236, b * 1.9 + 4, 24, C.hair, -6], [26, -30, 190, b * 1.5 - 14, 22, C.hairD, 14]].map(l => lock(...l)).join('')
    + form('-28,-34 -24,-60 4,-66 28,-58 38,-32 34,-14 42,2 38,16 29,33 27,50 22,68 9,70 -7,56 -17,34 -28,6', C.skin, { ...S, in: dryShape('-40,-76 50,-76 44,-44 12,-40 -12,-32 -18,-6 -20,14 -40,20', mix(C.skin, C.skinD, .8))
      // the cheekbone: one hard plane from ear to jaw
      + shape('-34,0! -18,16 -4,22 4,31! 1,44 6,56 14,72! -6,74 -34,44', mix(C.skin, C.skinD, .8)) + shape('34,20! 28,38 27,50 34,40', mix(C.skin, C.skinD, .6)) })
    // age: the cheek falls in under the bone, the temple sinks, the lid hangs
    + shape('-20,20! -4,24 12,30! 8,46 -2,54 -14,38', mix(C.skin, C.skinD, 1)) + shape('36,18! 28,30 27,46! 32,36', C.skinD) + line('-4,16 6,24 9,36', '#8f6a72', 2.2) + line('-28,-8 -22,-14 -20,-24', C.skinD, 3) + line('-6,-44 8,-47 22,-43', C.skinD, 2.4) + line('-4,-37 10,-40 24,-36', C.skinD, 2.2)
    + eye(-2, 0, 1, a ? 10 : -9) + eye(28, 1, .68, a ? -8 : 12)
    + (a ? ink('-18,-23 -2,-20 13,-8', L, 5.4) + ink('20,-8 28,-17 38,-20', L, 4.4) : ink('-16,-13 -2,-22 13,h'.replace('h', h ? -33 : -27), '#55495f', 4.4) + ink(`22,${h ? -32 : -27} 30,-24 38,-16`, '#55495f', 3.8))
    + line('22,7 30,18 22,22', '#8f6a72', 2.3) + (h ? shape('9,38 17,34 26,37 23,47 13,48', '#5a3244') : ink(a ? '8,40 17,37 27,41' : '9,41 18,39 28,42', '#6a4050', 3.4))
    // one long beard, one shape, from ear to chin to chest
    + form(`-22,26! -12,46 2,58 12,52 24,53 31,46! 36,66 ${n1(32 - b * .1)},104 ${n1(22 - b * .5)},150 ${n1(8 - b)},204! ${n1(2 - b * .7)},150 ${n1(-10 - b * .3)},104 -20,62`, C.hair, { dark: C.hairD, line: '#857b95', sh: [-9, 0], ln: 1.8, flat: 1, in: line(`2,64 ${n1(4 - b * .2)},110 ${n1(2 - b * .7)},170`, C.hairD, 3) + line(`20,62 ${n1(20 - b * .2)},104 ${n1(10 - b * .7)},160`, C.hairD, 2.4) }) + form(rib('19,32 6,37 -2,52', [6, 9, 2], .3), C.hair, { dark: C.hairD, line: '#857b95', sh: [-2, -3], ln: 1.2, flat: 1 }) + form(rib('22,32 30,37 33,50', [5, 7, 2], .3), C.hair, { dark: C.hairD, line: '#857b95', sh: [-2, -3], ln: 1.2, flat: 1 })
    + lock(-25, -44, 178, b * 1.1 + 4, 20, C.hair, -9)
    // black gauze hat
    + form('-40,-46 -36,-66 0,-73 36,-65 42,-44 8,-55', C.hat, { dark: C.hatD, line: '#0f0d16', sh: [-3, -6], flat: 1 }) + form('-34,-66 -33,-106 -14,-124 16,-124 33,-108 34,-64 0,-71', C.hat, { dark: C.hatD, line: '#0f0d16', sh: [-14, -3], flat: 1, in: ink('-22,-74 -22,-100 -8,-114', '#5a566e', 6) })
    + wing(30, 1, h ? -18 : 8);
};
/** The fine part is the face, not the hat: a clear box tells the painter where it is. */
export const scholarHead = (m, o) => scholarHead0(m, o) + face('<rect x="-34" y="-50" width="80" height="112" fill="#fff" fill-opacity="0"/>', .9);
/** The scraper, from butt a to blade b. */
export function scraper(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI, L = l - 46;
  return at(form(`-7,0 -8,${-L * .5} -7,${-L} 7,${-L} 8,${-L * .5} 7,0`, C.wood, { dark: lo(C.wood, .45), sh: [-5, 0], ln: 2, flat: 1, in: ink(`-3,-20 -4,${-L * .5} -3,${-L + 20}`, hi(C.wood, .3), 2.6) }) + [.24, .52, .8].map(t => ink(`-9,${-L * t} 0,${-L * t - 2} 9,${-L * t}`, lo(C.wood, .55), 4)).join('') + line('-9,6 -14,22 -7,38', C.ash, 3.5)
    // an old plasterer's knife, ground down by use, bound on with cloth
    + form(`-46,${-L - 14}! 46,${-L - 14}! 78,${-l + 2}! 52,${-l - 3} 24,${-l + 4} -8,${-l - 2} -44,${-l + 5} -82,${-l}!`, '#9aa4b2', { dark: '#5f6a80', line: '#33384a', sh: [-26, 0], ln: 3, flat: 1, in: shape(`-90,${-l + 16} -40,${-l + 22} 20,${-l + 15} 90,${-l + 19}! 90,${-l - 12}! -90,${-l - 12}!`, '#e4e9ec') + ink(`-34,${-L - 20} -50,${-l + 30}`, '#c9d2da', 6) + ink(`20,${-L - 24} 34,${-L - 50}`, '#8a5a48', 7) + ink(`-10,${-L - 30} -4,${-L - 62}`, '#8a5a48', 5) })
    + form(`-18,${-L + 26} 18,${-L + 26} 30,${-L - 6} 54,${-L - 22}! -54,${-L - 22}! -30,${-L - 6}`, C.in, { dark: C.inD, line: '#15131c', sh: [-8, -6], flat: 1 }) + [0, 12, 24].map(v => ink(`-19,${-L + 24 - v} 0,${-L + 19 - v} 20,${-L + 25 - v}`, '#b9aFb4', 5)).join(''), a[0], a[1], 1, r);
}
/** A long old hand closed round the pole, knuckles and tendons showing. r: angle of the pole. */
const grip = (x, y, r = 0, f = 1) => at([-21, -7, 7, 20].map((v, i) => form(rib(`-10,${v} 8,${v - 3} 21,${v + 2} 14,${v + 9}`, [14, 15, 14, 9], .6), C.skin, { ...S, sh: [-2, -4], ln: 1.8 }) + line(`10,${v - 5} 15,${v - 3}`, C.skinD, 2)).join('') + form('-34,-14 -18,-29 0,-27 6,-10 4,12 -2,28 -20,28 -36,14', C.skin, { ...S, sh: [-6, -7], in: [-14, 0, 14].map(v => line(`-28,${v * .5} -4,${v}`, mix(C.skin, C.skinD, .7), 2.4)).join('') }) + form(rib('-14,-22 2,-36 18,-32', [14, 13, 8]), C.skin, { ...S, sh: [-2, -4], ln: 1.8 }), x, y, 1, r, f);
/** The same hand open: four long fingers and a thumb. */
const fingers = (x, y, r, f = 1, k = 1) => at([['-13,-16 -20,-44 -17,-70', 13], ['-3,-20 -5,-54 0,-82', 13], ['8,-18 12,-50 19,-76', 13], ['17,-10 28,-36 38,-56', 11]].map(([p, w]) => form(rib(p, [w, w * .92, w * .5]), C.skin, { ...S, sh: [-3, -2], ln: 1.8 })).join('') + form('-22,-16 0,-24 21,-14 20,10 9,28 -11,28 -22,10', C.skin, { ...S, sh: [-6, -6] }) + form(rib('-16,8 -36,-10 -40,-32', [15, 13, 7]), C.skin, { ...S, sh: [-3, -3], ln: 1.8 }), x, y, k, r, f);
const wrist = (p, w = [40, 32]) => form(rib(p, w), C.skin, { ...S, sh: [-7, -8], in: ink(p, mix(C.skin, C.skinD, .6), 5) });
/** Everything he lifts off the world: a torn strip, and the words that were on it, going out. words: [place 0 to 1, character, size, angle]. */
const sweep = (p, w, o) => { const c = flow(p, 120), { words = [], ...x } = o; return paper(p, w, { edgeC: '#7a7088', back: '#b3a8bd', shade: '#e0d6d8', n: 120, ...x })
  + words.map(([t, ch, k, r]) => { const [X, Y] = c[Math.round(t * 119)]; return at(g(st(ch, null, '#4a4560', 8), 'translate(-256 -256)'), n1(X), n1(Y), k, r); }).map((s2, i) => g(s2, '', `opacity="${n1(.62 - i * .1)}"`)).join('')
  + words.flatMap(([t], i) => [-1, 1].map(d => { const j = Math.round(Math.min(.97, t + .09) * 119), [X, Y] = c[j]; return ink(`${n1(X - 14)},${n1(Y + d * w * .12)} ${n1(X)},${n1(Y + d * w * .2)} ${n1(X + 12)},${n1(Y + d * w * .1)}`, '#4a4560', 6, `opacity="${n1(.4 - i * .07)}"`); })).join(''); };
const folds = l => l.map(([p, w, c = C.ash]) => ink(p, c, w)).join('');
const sash = (p, e) => form(rib(p, [32, 38, 32], .1), C.in, { dark: C.inD, line: '#15131c', sh: [-14, -10], flat: 1 }) + form(rib(e, [15, 20, 22, 12], 0), C.in, { dark: C.inD, line: '#15131c', sh: [-6, 0], flat: 1 });
const seal = (x, y, r) => at(`<rect x="-14" y="-14" width="28" height="28" rx="3" fill="none" stroke="${C.seal}" stroke-width="6"/>`, x, y, 1, r);
const collar = (a, b) => form(rib(b, [26, 30, 22], 0), mix(C.hair, C.hairD, .35), { dark: C.hairD, line: '#857b95', sh: [-6, -5], flat: 1 }) + form(rib(a, [28, 32, 26], 0), C.hair, { dark: C.hairD, line: '#857b95', sh: [-6, -5], flat: 1 });
const cuff = p => line(p, C.in, 12);

const mouthOf = p => shape(p, C.inD) + ink(p.split(' ').slice(0, 4).join(' '), '#57536a', 4);
const shoe = (x, y, r = 0) => at(form('-62,0! -66,-18 -44,-34 -12,-32 30,-44 46,-20 46,0!', C.hat, { dark: C.hatD, line: '#0f0d16', sh: [-4, -10], flat: 1, in: ink('-56,-4 -10,-6 44,-4', '#e8e2dc', 7) }), x, y, 1, r);
const back2 = mix(C.robe, C.robeD, .5), farR = { ...R, dark: lo(C.robeD, .18), sh: [-12, -14] };
const poses = {
  // bent over his work like a question mark, both hands on the pole, lifting one more word
  calm: o => (o.bare ? '' : sweep('196,838 104,812 52,716 92,604 44,490 84,372 62,262', 104, { turns: 1.15, phase: -.3, words: [[.2, '火', .15, -12], [.72, '水', .13, 10]] }))
    + form('450,330 390,316 336,312 314,330! 326,400 370,462 440,440', back2, farR)
    + shoe(338, 850) + form('404,330 440,272 520,244 604,270 662,350 690,450 700,560 724,680 776,780 862,850! 770,834 680,856 590,836 500,856 410,838 312,846! 334,760 346,668 398,566 402,440 388,384', C.robe, { ...R, sh: [-48, -16], in: shape('420,500 470,506 470,640 452,770 420,870 350,870 400,740 420,620', C.in) + folds([['356,664 400,640 452,650', 8], ['362,676 372,750 360,836', 9], ['540,520 590,660 700,800', 10], ['500,540 524,700 580,840', 8], ['610,480 650,620 760,780', 9], ['620,300 660,390 670,470', 8, mix(C.robe, C.robeD, .9)]]) })
    + collar('424,330 430,400 480,470', '500,290 482,380 446,440') + sash('402,508 500,538 688,492', '436,520 420,600 432,680 408,756') + seal(450, 524, 2)
    + scraper([330, 150], [206, 846]) + mouthOf('312,322 330,312 350,330 352,372 338,396 322,372') + wrist('346,352 314,326') + grip(301, 318, 11, -1)
    + form('540,300 470,330 392,384 318,420 290,446! 306,520 348,610 404,690! 450,620 490,540 540,460 580,380', C.robe, { ...R, sh: [-26, -24], in: folds([['520,350 430,440 390,560', 10], ['540,400 480,500 420,620', 9]]) + cuff('294,444 310,522 350,610 402,686') }) + mouthOf('294,446 312,522 352,610 402,686 398,610 366,520 330,446') + wrist('352,496 292,472') + grip(274, 470, 10, -1)
    + form(rib('500,300 440,262 396,262', [72, 56, 40], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('calm', { blow: 8 }), 388, 236, 1.2, -13, -1),
  // his whole weight goes into the blade; the page comes up over his head like a wave
  angry: () => sweep('92,800 24,690 54,500 170,340 340,190 540,112 730,160 880,90', 150, { turns: .95, phase: -.3, words: [[.24, '山', .22, 30], [.46, '木', .2, 52], [.64, '人', .16, 74]] })
    + form('520,390 440,410 340,500 284,560 290,604! 360,636 440,600 510,520', back2, { ...farR, in: folds([['480,430 400,500 340,570', 8, lo(C.robeD, .1)]]) }) 
    + shoe(300, 850) + form('470,370 520,310 604,300 676,356 716,450 738,560 786,680 850,780 900,852! 800,832 700,858 600,836 480,858 360,836 262,850! 276,770 284,670 376,610 440,560 446,460', C.robe, { ...R, sh: [-48, -18], in: shape('450,540 496,548 470,650 400,740 350,870 250,870 300,740 410,650', C.in) + folds([['292,668 340,636 400,640', 9], ['300,682 316,760 300,836', 9], ['560,560 640,690 800,820', 11], ['520,590 560,710 600,840', 9], ['640,520 720,660 860,810', 9], ['440,660 350,720 300,800', 9], ['690,410 706,490 720,560', 7, mix(C.robe, C.robeD, .9)]]) })
    + collar('490,370 490,430 530,500', '570,330 540,410 500,470') + sash('440,548 540,570 738,520', '738,520 800,560 860,530 896,560') + seal(490, 562, 4)
    + scraper([676, 262], [88, 808]) + mouthOf('284,560 288,604 308,618 342,612 352,576 318,552') + wrist('340,578 304,606', [40, 34]) + grip(290, 620, 47, -1)
    + form('640,350 560,370 480,390 424,420 404,452! 430,540 500,620 590,690! 640,610 670,520 690,420', C.robe, { ...R, sh: [-26, -26], in: folds([['610,400 520,460 490,560', 10], ['640,440 590,530 560,630', 9]]) + cuff('408,450 434,538 502,616 588,686') }) + mouthOf('410,450 436,538 504,614 584,680 560,596 510,510 452,448') + wrist('500,492 440,484') + grip(428, 494, 47, -1)
    + form(rib('560,350 490,320 440,318', [80, 62, 44], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('angry', { blow: 66 }), 420, 292, 1.2, -9, -1),
  // colour has landed on him: he bends back like a reed and the scraper falls
  hurt: () => sweep('230,846 160,800 90,838 20,800', 74, { turns: .9, phase: -.3, words: [[.3, '日', .09, 20]] }) + scraper([372, 420], [96, 838])
    + form('690,350 760,390 820,470 846,580! 790,600 730,550 690,460', back2, farR) + mouthOf('846,580 820,594 790,600 790,570 820,552 840,556') + wrist('814,562 822,606', [34, 28]) + fingers(826, 628, 158, 1, .8)
    + shoe(292, 842, 14) + form('590,360 620,310 690,296 744,340 752,430 724,530 690,620 694,720 738,800 800,852! 700,834 610,856 510,836 410,856 310,836 232,850! 330,770 410,680 462,580 510,480 556,410', C.robe, { ...R, sh: [-46, -14], in: shape('470,580 520,596 470,710 400,790 350,870 260,870 350,770 420,690', C.in) + folds([['600,600 600,710 650,840', 9], ['550,610 520,720 510,840', 8], ['720,400 712,480 680,570', 7, mix(C.robe, C.robeD, .9)]])
      + [['570,440 620,460 670,480 730,540', [60, 78, 50, 4], ['#d98a2f', '#f5bd4a', '#fff0b0'], 3], ['540,620 590,640 630,680 660,750', [56, 70, 44, 4], ['#1f6a78', '#3f9fa8', '#b8e6df'], 5], ['440,690 490,700 520,740 550,810', [44, 56, 36, 4], ['#8f2a2b', '#cb4a31', '#f2a07a'], 7]].map(([p, w, c, k]) => stroke(p, w, c, { seed: k, wet: .6, hairs: 12, drops: 5, drop: 1 })).join('') })
    + collar('606,360 590,430 600,500', '690,350 650,410 594,470') + sash('478,566 580,590 708,570', '500,580 440,640 430,710 380,760') + seal(524, 582, 8)
    + form(rib('664,340 664,300', [50, 42], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('hurt', { blow: -30 }), 676, 240, 1.2, 12, -1)
    + form('650,390 580,380 510,330 460,270! 420,330 420,420 450,510 500,580! 560,540 620,480 670,440', C.robe, { ...R, sh: [-22, -22], in: folds([['620,410 540,400 480,360', 9], ['630,440 560,470 510,520', 8]]) + cuff('460,276 424,334 424,420 452,508 498,574') }) + mouthOf('460,274 426,334 426,420 454,506 496,566 500,480 488,380') + wrist('466,392 450,300', [44, 32]) + fingers(446, 272, -10, -1, 1),
};
export const scholar = (mood = 'calm', o = {}) => poses[mood](o);
void g;
