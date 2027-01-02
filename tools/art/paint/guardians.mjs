// Six guardians: large, old, troubled, never evil. Page 1000 x 900, ground y = 860. mood: 'asleep' | 'troubled' | 'calm'
import { at, curve, face, form, hi, id, ink, line, lo, lose, mix, move, P, paper, path, rib, rng, shape, tag } from './kit.mjs';
import { disc, edge, falls, grass, halo, lantern, leaves, mist, paint, pavilion, pines, stars } from './land.mjs';
import { crane, ember, ladle, tabby } from './beasts.mjs';
import { scholar } from './scholar.mjs';

const n1 = v => Math.round(v * 10) / 10;
/** Brush cuts inside a shape, running downhill. */
const cuts = (seed, n, x0, x1, y0, y1, a, b, k = 1) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = (26 + r() * 46) * k, s = (r() - .5) * 22; return ink(`${n1(x)},${n1(y)} ${n1(x + s)},${n1(y + l * .5)} ${n1(x + s * .6)},${n1(y + l)}`, r() < .5 ? a : b, 5 + r() * 8, `opacity="${n1(.3 + r() * .4)}"`); }).join(''); };
function rock(p, c, seed, o = {}) { o = { ...o, n: Math.round((o.n ?? 16) * .45), k: (o.k ?? 1) * 1.7 }; const q = P(p), X = q.map(a => a.x), Y = q.map(a => a.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return form(p, c, { dark: lo(c, .32), sh: o.sh ?? [-(x1 - x0) * .16, -(y1 - y0) * .07], ln: 3, in: cuts(seed, o.n ?? 16, x0, x1, y0, y1, lo(c, .34), hi(c, .28), o.k ?? 1) + (o.in ?? '') }); }
const G = ['#2c5e48', '#4f8f52', '#9cc45e'], stone = '#7d9a92';

/** Grandpa Moss: a mountain who fell asleep. Shoulders and head are 山; woods grow on him and a stream runs through his beard. */
export function moss(mood = 'asleep') {
  const t = mood === 'troubled', c = mood === 'calm', dk = '#2b4145', warm = mix(stone, '#b4b894', .4), r = rng(4);
  // woods draped over a summit: clumps follow both flanks down and thin out
  const drape = (x, y, w, h, seed, n = 9) => { const q = rng(seed); let out = ''; const L = []; for (let i = 0; i < n; i++) { const t2 = Math.sqrt(q()), e = w * t2 * .5; L.push([x + (q() * 2 - 1) * e, y + h * t2 * (.75 + q() * .25), 30 + 26 * t2]); } L.sort((a1, b1) => a1[1] - b1[1]); for (const [X, Y, R] of L) out += leaves(X, Y, R * 1.15, R * .72, X > x + w * .18 ? ['#234a45', '#35705a', '#5d9a58'] : G, seed + Math.round(X), { n: 6, k: 2 }); return out; };
  const ledge = (x, y, w, s2 = 1) => ink(`${x},${y} ${x + w * .5},${y + 10 * s2} ${x + w},${y + 4}`, lo(stone, .4), 7, 'opacity=".55"') + ink(`${x + 4},${y - 7} ${x + w * .45},${y + 2 * s2} ${x + w * .9},${y - 4}`, hi(stone, .35), 6, 'opacity=".7"');
  // caves for eyes: awake, something warm burns far back in them
  const eye = (x, s2) => t ? shape(`${x - 54},352! ${x - 26},338 ${x + 26},338 ${x + 54},354! ${x + 34},392 ${x},402 ${x - 34},390`, '#1b2c34') + halo(x + 6 * s2, 368, 34, '#ffb64a', .7) + disc(x + 6 * s2, 368, 11, '#ffc860') + disc(x + 4 * s2, 365, 5, '#fff2c0') + ink(`${x - 58},352 ${x - 10},342 ${x + 56},356`, lo(stone, .34), 12) : c ? ink(`${x - 50},378 ${x},342 ${x + 50},376`, '#1b2c34', 20) : ink(`${x - 50},354 ${x},386 ${x + 50},356`, '#1b2c34', 19) + ink(`${x - 30},404 ${x},414 ${x + 28},405`, lo(stone, .3), 7);
  const body = rock('40,880! 62,700 74,560 104,470! 118,400 150,340! 178,286! 214,324 232,392! 268,436 310,520! 372,560 430,640 440,880!', stone, 3, { n: 24 }) + rock('590,880! 596,640 650,540! 690,500 724,420! 764,360 786,300! 820,262! 856,300 872,372! 902,440 912,540! 944,640 966,880!', mix(stone, '#5f8a90', .25), 5, { n: 24 })
    + ledge(110, 500, 120) + ledge(150, 620, 150) + ledge(760, 470, 110) + ledge(800, 610, 110)
    + drape(182, 290, 190, 190, 2) + drape(822, 268, 190, 200, 6)
    + rock('280,890! 286,700 302,600! 316,500 318,440! 338,360 352,300! 378,214 404,160! 440,104 506,58! 556,92 590,150! 628,214 642,300! 668,380 672,440! 700,520 706,620! 728,740 732,890!', warm, 7, { n: 30, sh: [-96, -30] })
    + drape(504, 62, 250, 176, 9, 12)
    + edge(pines(4, [[150, 372, 104], [200, 340, 130], [244, 420, 84]], '#1f4a42', '#4f8f62') + pavilion(836, 330, 1.05) + pines(9, [[462, 118, 74], [548, 112, 88], [586, 170, 66]], '#1f4a42', '#4f8f62'))
    ;
  return lose(body, t ? ['30,420 130,300 220,430 250,600 190,900 20,900', '440,20 620,20 640,190 560,150 500,190', '840,560 980,520 990,900 870,900 900,760'] : [])
    // the brow is an overhang; the nose a buttress
    + form('338,364 356,314 420,300 482,318 512,336 544,316 600,294 648,306 674,348 654,376 600,352 548,366 512,386 470,370 410,362 364,388', lo(warm, .16), { dark: lo(warm, .42), sh: [-4, -16], ln: 0 }) + eye(424, 1) + eye(592, -1)
    + rock('486,334! 528,330! 546,396 574,446! 556,478 520,486 480,478 454,456! 476,404', hi(warm, .2), 8, { n: 5, sh: [-26, -10], k: .5 })
    // Nothing here is a face on a mountain: two caves under an overhang, a buttress between them, and the cleft where the river comes out. You see him when you look twice.
    + edge(pines(14, [[372, 318, 52], [402, 306, 70], [640, 312, 58], [668, 330, 44]], '#1f4a42', '#4f8f62')) + leaves(388, 322, 50, 20, G, 3, { n: 7, k: 1.8 }) + leaves(648, 326, 46, 18, G, 5, { n: 7, k: 1.8 })
    + [[372, 560, 84, 60, 11], [352, 660, 76, 70, 12], [392, 770, 70, 56, 13], [660, 566, 80, 56, 14], [686, 664, 70, 66, 15], [652, 776, 70, 56, 16]].map(([x, y, a, b, q]) => leaves(x, y, a, b, x > 500 ? ['#234a45', '#35705a', '#5d9a58'] : G, q, { n: 12, k: 2 })).join('')
    + (c ? ink('436,500 512,530 592,498', dk, 14) : t ? ink('442,528 480,508 530,506 590,532', dk, 14) : ink('462,514 512,506 566,514', dk, 12)) + ink('470,548 512,556 560,546', lo(stone, .3), 8)
    + falls(5, [['430,600 424,690 452,770 440,880', [50, 62, 60, 60]], ['600,600 604,690 578,770 590,880', [50, 60, 58, 60]], ['512,610 506,690 520,790 512,884', [64, 80, 80, 84]], ['470,600 462,690 486,780 474,880', [20, 36, 40, 46]], ['556,600 566,690 540,780 554,880', [20, 36, 40, 46]]]) + leaves(446, 592, 86, 30, G, 33, { n: 9, k: 2 }) + leaves(584, 592, 86, 30, G, 34, { n: 9, k: 2 }) + leaves(514, 604, 60, 26, G, 35, { n: 8, k: 2 }) + mist(512, 862, 180, 40, '#f4fbf2', .95) + mist(512, 760, 90, 18, '#f4fbf2', .45)
    // hands
    + rock('84,884! 92,800 124,744! 176,716 240,722 292,752! 318,812 322,884!', hi(stone, .08), 12, { n: 10 }) + ink('164,740 156,800 166,866', lo(stone, .5), 9) + ink('228,738 230,800 240,866', lo(stone, .5), 9) + rock('700,884! 700,806 732,754! 796,726 868,738 912,776! 934,836 936,884!', hi(stone, .08), 14, { n: 10 }) + ink('776,750 766,810 774,866', lo(stone, .5), 9) + ink('846,748 848,808 856,866', lo(stone, .5), 9)
    + [[120, 740, 64, 24], [880, 756, 60, 24], [40, 880, 90, 40], [190, 890, 110, 34], [350, 894, 130, 40], [500, 900, 130, 36], [650, 896, 130, 38], [820, 890, 120, 38], [960, 880, 90, 42]].map(([x, y, rx, ry], i) => leaves(x, y, rx, ry, G, 40 + i, { n: 6, k: 2 })).join('')
    + (c ? edge(grass(91, 70, 40, 330, 838, 872, 30, ['#f6b0a8', '#ffe9a8', '#9cc45e', '#fff3e0']) + grass(92, 70, 690, 960, 838, 872, 30, ['#f6b0a8', '#ffe9a8', '#9cc45e', '#fff3e0'])) : '')
    + tag('724,452 770,486 830,480 884,440', 800, 482, 1.1, 2, t ? '' : '山') + face('<rect x="350" y="320" width="320" height="230" fill="#fff" fill-opacity="0"/>', .8);
}

/** Master Bai at the end: the same man, with one sweep of paper over the whole sky. */
export function baiBoss(mood = 'troubled') {
  const c = mood === 'calm';
  return mist(500, 868, 460, 36, '#c9cbe0', .5) + at(scholar(c ? 'calm' : 'angry'), 50, 8, 1);
}
export const guardians = { w1: moss, w2: ember, w3: ladle, w4: tabby, w5: crane, w6: baiBoss };
void paint;
