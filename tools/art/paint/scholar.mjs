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
  const b = o.blow ?? 14, a = mood === 'angry', h = mood === 'hurt', L = '#2c2536', open = a ? .3 : h ? .95 : .2;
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
/** A long old hand closed round the pole: one fist, the fingers cut by lines, the thumb laid along the wood. r: angle of the pole; the arm comes from the left. */
const grip = (x, y, r = 0, f = 1) => at(form('-40,-10 -26,-24 -6,-31 12,-32 25,-27 31,-17 30,-8 33,0 31,10 31,18 27,27 14,31 -4,31 -24,26 -40,14', C.skin, { ...S, sh: [-5, -9], in: shape('-44,24 -20,16 0,20 14,36 -40,40', mix(C.skin, C.skinD, .7)) + [-15, 1, 16].map(v => ink(`0,${v + 2} 16,${v - 1} 34,${v + 2}`, '#8f6a72', 3.4)).join('') + [-23, -7, 8, 23].map(v => ink(`4,${v - 4} 12,${v - 6} 20,${v - 4}`, '#f6e8da', 3)).join('') + line('-34,-4 -16,-10 -2,-10', mix(C.skin, C.skinD, .8), 2.2) + line('-34,6 -16,4 -4,6', mix(C.skin, C.skinD, .8), 2.2) }) + form(rib('-18,-20 -4,-38 14,-48', [17, 15, 9]), C.skin, { ...S, sh: [-3, -5], ln: 1.8 }), x, y, 1.06, r, f);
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
/** Cloth in two tones: shadow shapes that hang from where the body holds it (shoulder, elbow, belt, knee), never ruled lines. */
const hang = l => l.map(([p, k = .62]) => dryShape(p, mix(C.robe, C.robeD, k))).join('');
const poses = {
  // bent over his work like a question mark, both hands on the pole, lifting one more word
  calm: o => (o.bare ? '' : sweep('196,838 104,812 52,716 92,604 44,490 84,372 62,262', 104, { turns: 1.15, phase: -.3, words: [[.2, '火', .15, -12], [.72, '水', .13, 10]] }))
    + scraper([330, 150], [206, 846])
    // far arm: dark mouth of the sleeve, the arm out of it, then the sleeve over both
    + shape('352,306 318,316 312,350 330,398 372,420', C.inD) + wrist('372,366 332,332 310,324', [44, 38, 32]) + form('470,300 410,292 346,304! 340,350 356,400 398,470! 440,480 470,420', back2, { ...farR, flat: 1, in: hang([['440,330 380,370 400,470 450,440', .95]]) }) + grip(300, 318, 11, -1)
    + shoe(652, 850) + shoe(372, 850)
    // ribs, belt, seat, knee, hem: the robe lies on a bent old body
    + form('404,336 436,276 520,246 600,268 652,336 664,420 642,500! 690,552 722,636 748,750 812,848! 740,838 676,852 604,836 520,852 440,836 340,848! 350,770 346,706 372,640 406,576 414,510! 398,450 392,390', C.robe, { ...R, sh: [-34, -12], in: shape('424,500 470,506 452,600 404,690 410,770 396,870 330,870 340,760 336,690 392,610', C.in) + shape('410,690 420,690 424,780 408,860 396,860 408,770', '#57536a')
      + hang([['600,262 660,330 676,430 650,510 600,500 620,420 590,340', .8], ['476,520 520,520 540,600 500,690 484,770 500,860 440,860 446,770 436,700 480,620', .55], ['560,520 600,520 640,640 690,760 720,860 620,860 600,740 566,620', .7], ['660,540 700,560 730,660 760,780 820,860 760,860 720,760 690,650', .9], ['516,470 560,440 620,450 640,490 580,500', .7]]) })
    + collar('424,336 434,404 478,474', '500,290 484,380 446,440') + sash('404,506 500,534 654,494', '436,520 416,600 430,680 404,756') + seal(450, 522, 2)
    // near arm: shoulder, elbow under the cloth, forearm on the pole; the sleeve hangs from the wrist
    + shape('322,440 286,462 290,530 330,622 398,700 420,640', C.inD) + wrist('396,520 330,490 290,474', [54, 44, 34]) + form('548,292 480,316 412,370 352,414 312,436! 322,510 356,610 412,700! 452,660 482,590 530,500 580,400', C.robe, { ...R, sh: [-16, -14], in: hang([['566,330 520,420 440,470 420,560 430,690 470,640 500,560 560,460', .75], ['420,392 380,440 366,520 384,610 400,600 388,520 410,450', .5]]) + ink('316,440 326,512 360,610 412,694', C.in, 10) }) + grip(274, 470, 10, -1)
    + form(rib('500,300 440,262 396,262', [72, 56, 40], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('calm', { blow: 8 }), 388, 236, 1.2, -13, -1),
  // his whole weight goes into the blade: back leg straight, front knee under him, both arms locked; the page comes up over his head like a wave
  angry: () => sweep('92,800 24,690 54,500 170,340 340,190 540,112 730,160 880,90', 150, { turns: .95, phase: -.3, words: [[.24, '山', .22, 30], [.46, '木', .2, 52], [.64, '人', .16, 74]] })
    + scraper([676, 262], [88, 808])
    + shape('330,520 286,548 280,596 306,640 372,650', C.inD) + wrist('400,566 340,592 300,612', [50, 42, 34]) + form('540,380 452,420 360,496 306,540! 306,590 330,634 372,654! 450,620 530,540', back2, { ...farR, flat: 1, in: hang([['520,430 430,500 372,580 380,650 450,600 520,520', .95]]) }) + grip(286, 622, 47, -1)
    + shoe(822, 850, 10) + shoe(330, 850)
    + form('470,372 516,314 604,300 676,352 712,436 712,500 690,540! 742,590 786,670 840,770 904,846! 820,830 740,852 640,826 560,800 500,820 440,850 372,838 288,850! 296,780 290,716 330,650 400,610 436,560! 446,460', C.robe, { ...R, sh: [-30, -14], in: shape('446,540 496,548 480,620 410,670 372,730 372,870 270,870 284,760 276,700 330,640', C.in) + shape('364,730 380,726 384,790 366,860 352,860', '#57536a')
      + hang([['640,310 700,380 724,480 690,540 640,530 668,450 640,370', .85], ['500,560 540,566 520,640 450,690 430,760 440,860 390,860 386,740 420,670', .5], ['560,560 620,560 700,660 800,760 860,850 760,850 680,770 600,670', .7], ['690,540 740,580 800,690 910,850 860,840 780,720', .95], ['540,570 570,600 600,720 600,820 540,800 560,700', .6]]) })
    + collar('490,370 490,430 530,500', '570,330 540,410 500,470') + sash('440,546 540,572 704,530', '704,530 780,566 850,540 890,566') + seal(490, 562, 4)
    + shape('436,420 404,446 410,520 470,610 580,704 590,620', C.inD) + wrist('560,520 490,498 440,490', [58, 46, 36]) + form('646,340 570,362 500,386 436,412! 440,500 498,606 592,700! 640,616 680,520 700,420', C.robe, { ...R, sh: [-18, -16], in: hang([['690,400 640,440 580,520 570,620 590,690 650,600 690,500', .8], ['560,400 510,450 500,530 530,620 552,620 530,530 560,460', .5]]) + ink('438,420 446,504 506,608 590,692', C.in, 10) }) + grip(424, 496, 47, -1)
    + form(rib('560,350 490,320 440,318', [80, 62, 44], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('angry', { blow: 66 }), 420, 292, 1.2, -9, -1),
  // colour has landed on him: he bends back like a reed, both arms fly up and the scraper falls
  hurt: () => sweep('230,846 160,800 90,838 20,800', 74, { turns: .9, phase: -.3, words: [[.3, '日', .09, 20]] }) + scraper([372, 420], [96, 838])
    // far arm, thrown back from its shoulder; the long sleeve streams from it
    + shape('842,300 874,316 896,372 880,430 840,420', C.inD) + wrist('810,366 858,330 878,290', [46, 38, 30]) + fingers(890, 262, 22, 1, .86)
    + form('676,350 720,326 776,342 840,310! 872,372 880,440 866,520 838,590! 810,540 772,500 724,470 690,440', back2, { ...farR, flat: 1, in: hang([['700,380 780,400 850,350 870,440 840,580 810,500 740,450', .95]]) + ink('842,316 872,376 878,446 864,520 840,582', C.in, 9) })
    + shoe(292, 842, 14) + shoe(640, 850)
    + form('590,360 622,314 690,300 744,340 750,420 716,500 696,560! 716,630 712,710 740,790 806,850! 716,834 640,854 540,834 440,852 340,834 232,850! 320,776 372,700 430,640 476,570! 510,480 556,410', C.robe, { ...R, sh: [-30, -12], in: shape('478,570 526,590 500,680 430,760 390,870 260,870 350,770 410,680', C.in)
      + hang([['700,310 750,360 752,440 710,540 660,560 690,460 700,380', .85], ['540,600 580,604 560,700 500,780 480,860 420,860 440,770 520,690', .5], ['610,606 660,600 670,700 700,780 740,860 640,860 620,760', .7], ['680,570 712,620 712,710 740,800 810,860 760,860 700,780', .9]])
      + [['570,440 620,460 670,480 730,540', [60, 78, 50, 4], ['#d98a2f', '#f5bd4a', '#fff0b0'], 3], ['540,620 590,640 630,680 660,750', [56, 70, 44, 4], ['#1f6a78', '#3f9fa8', '#b8e6df'], 5], ['440,690 490,700 520,740 550,810', [44, 56, 36, 4], ['#8f2a2b', '#cb4a31', '#f2a07a'], 7]].map(([p, w, c, k]) => stroke(p, w, c, { seed: k, wet: .6, hairs: 16, drops: 4, drop: .7, press: 0 })).join('') })
    + collar('606,360 590,430 600,500', '690,350 650,410 594,470') + sash('474,566 580,592 700,566', '500,580 440,640 430,710 380,760') + seal(524, 582, 8)
    + form(rib('664,340 664,300', [50, 42], 0), C.skinD, { dark: lo(C.skinD, .2), line: '#6f4f5a', sh: [-6, 0], flat: 1 }) + at(scholarHead('hurt', { blow: -30 }), 676, 240, 1.2, 12, -1)
    // near arm up between him and the light: the sleeve slides down to the elbow
    + shape('500,262 452,262 414,330 418,420 470,440', C.inD) + wrist('500,390 466,330 450,284', [56, 46, 34]) + form('650,384 590,372 530,330 492,270! 454,340 448,430 470,520 512,588! 566,548 620,486 672,440', C.robe, { ...R, sh: [-16, -16], in: hang([['650,410 590,420 540,390 500,330 490,420 510,570 560,540 620,480', .7]]) + ink('490,278 456,344 452,430 474,518 512,580', C.in, 10) }) + fingers(444, 258, -10, -1, 1.04),
};
export const scholar = (mood = 'calm', o = {}) => mood === 'hurt' ? at(poses.hurt(o), -36, 0) : poses[mood](o);
void g;
