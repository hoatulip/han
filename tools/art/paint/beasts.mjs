// Guardians 2 to 5, each from one line of action. Page 1000 x 900, ground y = 860, facing left toward Mo.
// mood: 'troubled' | 'calm'. The two moods are two drawings, not one face swapped.
import { at, dryShape, face, flow, form, hi, ink, line, lo, lose, mix, rib, rng, shape, stroke, tag } from './kit.mjs';
import { list, reach, rot } from './otter.mjs';
import { disc, fire, halo, leaves } from './land.mjs';
const n1 = v => Math.round(v * 10) / 10;
const pool = (x, y, w, c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${n1(w * .09)}" fill="${c}" opacity=".45"/>`;

// ---------- w2, Auntie Ember: bent around the last light in the village ----------
const E = { skin: '#eab48a', skinD: '#b9685a', hair: '#3b2c40', hairD: '#231a2c', hairL: '#6d5570', wine: '#9a3f4c', wineD: '#5c2540', cream: '#f2dcb0', creamD: '#c29a72' };
const skinO = { dark: E.skinD, line: '#6f3438', ln: 2.4, flat: 1 };
/** A hand with four fingers and a thumb. Palm at 0,0, fingers along -y. curl bends them to the right. */
const hand = (x, y, r, f = 1, k = 1, curl = 14) => at([[-15, -44, 15], [-5, -52, 16], [7, -50, 16], [18, -40, 14]].map(([a, b, w]) => form(rib(`${a * .8},-8 ${a},${b * .55} ${a + curl},${b}`, [w, w, w * .6]), E.skin, { ...skinO, sh: [-3, -2] })).join('') + form('-22,-14 0,-20 22,-12 22,10 10,26 -12,26 -24,10', E.skin, { ...skinO, sh: [-6, -6] }) + form(rib('-16,8 -32,-6 -30,-26', [17, 15, 9]), E.skin, { ...skinO, sh: [-3, -3] }), x, y, k, r, f);
/** One of two cupped hands, seen from the side: heel at the wrist, four fingers that curl up one behind the other, the thumb along the rim. f 1: fingers on the left. */
const cup = (x, y, f, col) => { const o2 = { ...skinO, dark: lo(col, .24), ln: 2 }; return at([[-30, -38, 15], [-42, -28, 16], [-50, -14, 16], [-50, 2, 15]].map(([a, b, w]) => form(rib(`-6,18 ${a * .8},${b * .3 + 16} ${a - 4},${b}`, [20, w, w * .62]), col, { ...o2, sh: [-3, -4] })).join('') + form('-34,6 -12,18 16,10 46,-6 66,2 62,28 36,42 4,46 -24,34', col, { ...o2, sh: [-6, -9] }) + form(rib('34,4 12,-8 -10,-26', [20, 16, 9]), col, { ...o2, sh: [-3, -4] }), x, y, 1.16, 0, f); };
function emberHead(c) {
  const H = { dark: E.hairD, line: '#1a1220', sh: [-8, -8], flat: 1 }, sk = mix(E.skin, E.skinD, .8);
  return form('-34,26 -56,4 -58,-36 -34,-70 4,-78 -6,-24 -18,20', E.hair, H)
    + form('-34,-22 -22,-48 10,-57 36,-44 44,-20 42,-3 48,12 45,30 34,45 18,54 2,51 -18,39 -32,18 -38,0', E.skin, { ...skinO, sh: [0, 0], in: shape('-46,-60 54,-60 50,-34 18,-42 -10,-32 -22,-10 -26,14 -46,20', sk) + shape('-36,16 -16,34 4,46 20,49 36,40 30,66 -30,60', sk) + `<ellipse cx="-2" cy="22" rx="13" ry="7" fill="#e0664a" opacity=".42"/><ellipse cx="41" cy="18" rx="6" ry="6" fill="#e0664a" opacity=".42"/>` })
    + (c ? ink('-10,0 2,-10 14,-1', E.hairD, 5) + ink('25,-3 33,-11 42,-4', E.hairD, 4.4) : ink('-10,0 2,7 15,3', E.hairD, 5.4) + ink('-9,2 -15,8', E.hairD, 2.6) + ink('25,1 33,6 42,0', E.hairD, 4.6)) + ink(c ? '-14,-20 1,-27 15,-21' : '-14,-13 1,-21 15,-24', E.hair, 5.4) + ink(c ? '25,-22 34,-27 43,-20' : '24,-25 33,-23 42,-15', E.hair, 4.6)
    + line('27,6 33,18 26,22', '#a8584c', 2.6) + (c ? shape('10,30 24,34 38,27 34,39 24,43 14,39', '#7d2f30') + shape('13,31 24,34 36,29 32,34 22,36', '#fff3e0') : ink('15,35 24,32 35,34', '#7d3a3a', 3.6)) + line('-12,12 -18,16', '#b9685a', 2) + line('8,26 4,34', '#b9685a', 2)
    + form('-28,4 -41,-2 -43,10 -37,22 -27,20', E.skin, { ...skinO, sh: [0, 0], in: ink('-30,7 -37,8 -33,16', E.skinD, 2.6) }) + line('-37,22 -38,34', '#e8b54a', 3) + disc(-38, 39, 5.5, '#cf4630')
    + form('-36,8 -56,-14 -54,-48 -26,-78 14,-80 42,-60 50,-26 36,-42 12,-50 -12,-44 -24,-26 -29,0', E.hair, { ...H, in: ink('-38,-34 -16,-62 16,-66', E.hairL, 7) + ink('-20,-24 2,-44 26,-46', E.hairD, 4) });
}
/** One garment from collar to floor: pleats at the shoulder open into the ribs of a tall paper lantern, lit from inside. */
function lanternRobe(p, pleats, ribs, glow, c) {
  const pa = c ? '#ee7f38' : '#8e4450';
  return form(p, pa, { dark: lo(pa, .36), line: '#4c2434', ln: 3.2, sh: [-46, -18], in: (c ? dryShape(glow[0], '#f9a94a') + dryShape(glow[1], '#ffd872') + dryShape(glow[2], '#fff2bc') : dryShape(glow[0], '#a8554e') + dryShape(glow[1], '#c8785a')) + pleats.map(r => ink(r, lo(pa, .38), 9, 'opacity=".75"')).join('') + ribs.map(r => ink(r, lo(pa, c ? .26 : .36), 6, 'opacity=".7"')).join('') })
    + form('356,846 560,872 760,846! 738,884 560,900 380,884!', '#4a2c3c', { dark: '#2a1a2c', line: '#1f1224', sh: [-8, -12], flat: 1 }) + [-70, 0, 70].map(x => ink(`${560 + x},884 ${562 + x},898 ${557 + x},912`, '#cf4630', 10)).join('');
}
const bun = (x, y, r, sm) => at(form('-34,16 -42,-18 -20,-44 16,-44 40,-20 36,14 8,30 -18,28', E.hair, { dark: E.hairD, line: '#1a1220', sh: [-10, -10], flat: 1, in: ink('-20,4 -18,-22 8,-28 20,-6 2,6', E.hairL, 6) }) + line('-56,26 52,-32', '#cf4630', 7) + line('-50,20 46,-32', '#f08a5c', 2), x, y, 1, r) + sm;
/** The mouth of a wide sleeve, seen a little from inside. */
const cuff = (x, y, w, r) => at(`<ellipse rx="${n1(w * .2)}" ry="${n1(w * .53)}" fill="${E.creamD}"/><ellipse cx="-2" cy="-1" rx="${n1(w * .2)}" ry="${n1(w * .52)}" fill="${E.cream}"/><ellipse cx="${n1(w * .02)}" rx="${n1(w * .13)}" ry="${n1(w * .42)}" fill="${E.wineD}"/>`, x, y, 1, r);
const pleatsOf = q => q.map(([a, b]) => `${a},330 ${n1(a + (b - a) * .3)},470 ${n1(a + (b - a) * .72)},640 ${b},848`), RIBS = ['384,560 560,590 740,558', '362,640 560,676 764,638', '350,722 560,760 778,720', '352,798 560,836 772,796'];
export function ember(mood = 'troubled') {
  if (mood === 'calm') return pool(560, 900, 290, '#3a2440') + halo(560, 660, 420, '#ffc060', .5)
    + form(rib('640,340 740,320 820,232', [90, 128, 176], 0), '#c85a3c', { dark: E.wineD, line: '#4c2434', sh: [-14, -16], flat: 1, in: ink('660,336 740,320 800,262', E.wineD, 8) }) + cuff(820, 232, 176, -52) + form(rib('812,244 850,170', [44, 34]), E.skin, { ...skinO, sh: [-6, -6] }) + hand(858, 146, 20, 1, .98, 8)
    + lanternRobe('480,310 556,284 640,306 684,380 716,480 756,600 780,730 764,848! 560,874 356,848! 342,730 364,600 406,480 438,380', pleatsOf([[500, 400], [530, 490], [560, 560], [592, 636], [624, 722]]), RIBS, ['430,430 560,470 700,430 760,640 760,860 360,860 360,640', '440,560 560,540 690,560 720,720 690,870 430,870 400,720', '490,640 560,620 640,640 660,740 630,840 500,840 466,740'], true)
    + form(rib('486,316 548,400 600,470', [26, 34, 24], 0), E.cream, { dark: E.creamD, sh: [-7, -7], flat: 1 }) + form(rib('630,318 590,390 548,436', [26, 32, 22], 0), mix(E.cream, E.creamD, .4), { dark: E.creamD, sh: [-7, -7], flat: 1 })
    + form(rib('500,340 380,370 276,300', [100, 142, 190], 0), '#d9663c', { dark: E.wineD, line: '#4c2434', sh: [-16, -18], flat: 1, in: ink('470,360 370,378 310,330', E.wineD, 8) }) + cuff(276, 300, 190, 222) + form(rib('286,310 240,226', [46, 36]), E.skin, { ...skinO, sh: [-7, -7] }) + hand(230, 204, -26, -1, 1.02, 10)
    + form(rib('564,300 556,240', [54, 50], 0), E.skinD, { ...skinO, dark: lo(E.skinD, .2), sh: [-6, 0] }) + bun(626, 100, 8, '') + face(at(emberHead(true), 552, 196, 1.38, -4, -1), .8) + tag('', 574, 470, 1.15, 2, '好') + fire(224, 160, 130, 6, .1) + halo(224, 110, 120, '#ffe08a', .5);
  // the whole village is dark but for what she holds
  const fig = lanternRobe('470,300 540,262 620,284 676,360 712,470 752,600 780,730 764,848! 560,874 356,848! 342,730 360,610 396,500 432,400', pleatsOf([[500, 400], [540, 490], [570, 560], [606, 640], [640, 726]]), RIBS, ['420,440 560,520 700,440 740,640 740,860 380,860 360,640', '440,600 560,580 680,600 700,720 670,870 450,870 420,720'], false);
  return pool(560, 900, 290, '#1f1a3c') + form(rib('470,350 384,404 330,462', [70, 104, 128], 0), lo(E.wine, .2), { dark: E.wineD, line: '#3c1830', sh: [-12, -14], flat: 1 })
    + lose(fig, ['620,560 720,520 800,600 820,900 600,900 560,780 640,690', '330,760 420,800 440,900 330,900'])
    + form(rib('560,330 536,284 500,226', [86, 66, 56], 0), E.skinD, { ...skinO, dark: lo(E.skinD, .2), sh: [-6, 0] })
    + form(rib('604,290 552,334 528,400 560,470', [22, 32, 34, 26], 0), E.cream, { dark: E.creamD, sh: [-7, -7], flat: 1 }) + bun(566, 118, 30, '') + [['604,120 652,156 640,216 668,258', 22], ['580,150 614,200 596,250 612,284', 16]].map(([p, w]) => form(rib(p, [w * .7, w, w * .6, 1], 0), E.hair, { dark: E.hairD, line: '#1a1220', sh: [-4, -2], ln: 1.6, flat: 1 })).join('') + face(at(emberHead(false), 484, 192, 1.38, 13, -1), .8)
    + halo(262, 410, 190, '#ffb04a', .7) + cup(224, 486, 1, mix(E.skin, E.skinD, .25)) + fire(264, 478, 124, 3, -.08)
    + form(rib('576,330 540,470 420,540', [104, 156, 184], 0), E.wine, { dark: E.wineD, line: '#3c1830', sh: [-20, -20], flat: 1, in: ink('580,370 536,480 450,530', E.wineD, 10) + ink('540,400 494,470 430,500', E.wineD, 7) }) + cuff(420, 540, 184, 168) + form(rib('430,536 340,520', [50, 38]), E.skin, { ...skinO, sh: [-7, -9] }) + cup(306, 512, -1, E.skin) + tag('', 600, 560, 1.15, -4, '');
}

// ---------- w3, Captain Ladle: a river carp, all one twist, flinging soup ----------
const L = { o: '#dd5b33', d: '#8c2a3c', l: '#f59a55', cream: '#f6dfb6', creamD: '#cfa07c', iron: '#3a3f55', ironD: '#20243a', ironL: '#6b7392' };
const fishO = { dark: L.d, line: '#3f1428', ln: 3.4 };
function carpHead(c) {
  // from the side, snout to the right: blunt, heavy lipped, with a plate over the gill
  return form('-96,86 -112,20 -96,-54 -44,-98 20,-104 74,-76 108,-34 128,4 126,34 108,50 96,74 60,98 0,112 -60,110', L.o, { ...fishO, sh: [-18, -30], in: shape('-110,120 -60,76 0,70 50,54 96,30 140,30 130,120', L.cream) + dryShape('-110,140 -50,100 10,98 70,80 130,40 140,140', L.creamD) + ink('-60,-70 -4,-90 48,-74', L.l, 13) })
    + ink('-44,-60 -18,-14 -30,46 -62,92', L.d, 11) + ink('-70,-50 -48,-8 -58,40 -86,80', lo(L.o, .12), 7)
    + form('92,26 124,2 146,10 148,28 132,40 104,42', L.cream, { dark: L.creamD, line: '#3f1428', sh: [-4, -8], flat: 1 }) + form(c ? '84,44 110,48 136,40 128,58 102,64' : '84,48 106,52 128,46 136,62 112,76 88,68', L.cream, { dark: L.creamD, line: '#3f1428', sh: [-4, -8], flat: 1 }) + (c ? ink('86,46 62,42 50,26', '#3f1428', 6) : shape('92,40 128,38 130,50 108,54 92,50', '#5a1a28') + ink('88,46 66,56 56,70', '#3f1428', 6))
    + line('108,46 104,86 74,120', L.cream, 8) + line('124,46 134,84 118,128', L.cream, 7)
    + (c ? ink('20,-18 44,-36 68,-20', '#2a1020', 10) : disc(44, -18, 22, '#3f1428') + disc(44, -18, 18, '#f7e6c0') + disc(50, -15, 11.5, '#c98a2c') + disc(50, -15, 7, '#1f1020') + disc(46, -20, 3, '#fff') + form('12,-18 22,-48 54,-50 78,-22 60,-28 38,-30', L.o, { ...fishO, sh: [-4, -6], ln: 2.4, flat: 1 })) + ink(c ? '16,-44 42,-60 70,-44' : '10,-40 40,-58 78,-30', '#5a1a28', c ? 9 : 13);
}
const ladleTool = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[0] - a[0], a[1] - b[1]) * 57.3; return at(form(`-9,0 -10,${-l * .5} -8,${-l + 20} 8,${-l + 20} 10,${-l * .5} 9,0`, '#9a6440', { dark: '#5b3a32', sh: [-6, 0], flat: 1 }) + form(`-20,${-l - 6} -12,${-l + 34} 30,${-l + 52} 84,${-l + 42} 112,${-l + 6} 110,${-l - 22}! 44,${-l - 12}! -22,${-l - 26}!`, L.iron, { dark: L.ironD, line: '#12152a', sh: [-10, -18], ln: 3, flat: 1, in: ink(`-4,${-l + 6} 18,${-l + 36} 50,${-l + 40}`, L.ironL, 7) }) + `<ellipse cx="44" cy="${-l - 18}" rx="66" ry="12" fill="${L.ironL}" transform="rotate(2 44 ${-l - 18})"/><ellipse cx="44" cy="${-l - 16}" rx="52" ry="7" fill="#f2b04c"/>`, a[0], a[1], 1, r); };
const scales = (pts, k = 1) => pts.map(([x, y, r, s = 1]) => at(`<path d="M-20 -6Q-18 16 0 18Q18 16 20 -6" fill="none" stroke="${L.d}" stroke-width="5" stroke-linecap="round" opacity=".65"/>`, x, y, s * k, r)).join('');
const fin = (p, ribs, back) => form(p, back ? mix(L.o, L.d, .45) : L.o, { ...fishO, sh: [-12, -18], flat: 1, in: ribs.map(q => ink(q, back ? L.d : lo(L.o, .3), 7)).join('') });
const pot = c => form('52,716 372,706 394,736 378,820 318,868 120,868 54,824 34,738', L.iron, { dark: L.ironD, line: '#12152a', sh: [-34, -18], ln: 3.4, in: ink('70,764 74,820 116,852', L.ironL, 11) }) + `<ellipse cx="212" cy="718" rx="172" ry="34" fill="${L.ironL}"/><ellipse cx="212" cy="724" rx="150" ry="24" fill="${c ? '#7fb85c' : '#e0963c'}"/>` + ink('110,722 170,712 230,722', c ? '#c3e07e' : '#ffd27a', 9) + (c ? leaves(250, 726, 50, 10, ['#2c5e48', '#4f8f52', '#9cc45e'], 4, { n: 8 }) : '');
const steam = (x, y, h, s, w = 1) => stroke(`${x},${y} ${x - 30 * w},${y - h * .28} ${x + 26 * w},${y - h * .55} ${x - 14 * w},${y - h * .8} ${x + 20 * w},${y - h}`, [16, 40, 34, 24, 3], ['#8a6a8c', '#d9b8b8', '#fff0dc'], { seed: s, wet: .5, hairs: 9, drops: 0, n: 50, press: 0 });
/** The broth he swims in: one wide current round his body, steam coming off it. */
const broth = (p, w, s, c = ['#a8452c', '#e8923c', '#ffdf92']) => stroke(p, w, c, { seed: s, wet: .75, hairs: 14, drops: 5, drop: .5, n: 90 });
const whisker = p => form(rib(p, [13, 12, 8, 1], 0), L.cream, { dark: L.creamD, line: '#3f1428', sh: [-2, -4], ln: 1.6, flat: 1 });
export function ladle(mood = 'troubled') {
  const c = mood === 'calm', SC = [[520, 360, -60], [580, 400, -62], [500, 430, -58], [566, 470, -64], [630, 450, -70], [520, 510, -72], [590, 540, -80], [656, 520, -86], [576, 610, -100], [650, 600, -104], [710, 620, -116], [660, 680, -124], [740, 690, -134]];
  const body = form(rib('400,270 490,336 550,450 572,590 664,706 790,720 884,640', [200, 268, 300, 280, 206, 126, 62], 0), L.o, { ...fishO, sh: [-34, -44], in: form(rib('330,330 410,410 446,520 462,650 570,780 740,790 870,690', [110, 150, 170, 160, 120, 60, 10], 0), L.cream, { dark: L.creamD, sh: [-18, -18], ln: 0 }) + scales(SC, 1.25) + ink('500,270 610,370 680,500', L.l, 16) });
  const tail = c ? fin('850,660 880,540 840,420 880,300! 950,380 990,500 966,600! 1010,660 1000,770 920,850! 900,760 880,710', ['880,640 900,520 896,400', '890,660 950,600 970,520', '890,690 950,740 950,810']) : fin('850,670 920,600 950,500 1000,440! 1014,540 1000,620 970,670! 1000,740 980,820 900,870! 890,780 876,720', ['890,650 950,590 980,510', '890,680 940,680 980,670', '890,700 930,760 930,820']);
  const back = fin('540,240 620,150 760,130 860,190! 820,240 850,300! 800,330 810,400! 740,400 690,360', ['570,250 680,180 800,190', '630,310 720,270 800,290', '680,350 740,340 780,380'], true);
  const near = c ? fin('560,520 480,500 380,530 300,620! 360,624 350,680! 420,660 440,710! 530,660 600,600', ['550,540 450,540 350,600', '560,570 470,600 390,660', '570,600 500,640 450,690']) : fin('550,470 600,400 670,370 750,380! 726,424 770,456! 724,486 734,532! 656,536 596,530', ['570,480 630,420 720,400', '590,500 660,464 740,460', '600,516 660,506 720,512']);
  const head = h => face(at(carpHead(c), ...h, -1), .8), cord = h => tag(c ? '300,384 380,420 470,396 540,310' : '296,392 380,432 474,410 548,324', c ? 404 : 406, c ? 428 : 440, 1.1, 6, c ? '鱼' : '');
  if (c) return pool(540, 890, 420, '#1b1230') + broth('940,800 800,880 560,870 330,840 120,800 40,700', [60, 110, 130, 120, 90, 16], 6) + tail + back + body + head([330, 230, 1.12, 2]) + whisker('196,262 130,300 110,390 60,430') + whisker('230,290 190,360 200,440 160,500') + cord()
    + ladleTool([470, 640], [150, 560]) + near + broth('1000,850 860,800 700,860 520,830 330,880 170,850', [20, 70, 96, 90, 70, 10], 9, ['#c8602c', '#f6b048', '#fff0b4']) + steam(210, 800, 210, 3) + steam(780, 800, 190, 5, .8);
  const pale = ['420,560 540,600 620,800 480,900 380,800', '880,420 1030,400 1030,900 900,900 930,700 890,600', '700,110 880,150 880,330 760,420 740,260'];
  return pool(540, 890, 420, '#1b1230') + broth('884,196 800,76 640,16 450,30 280,90 150,210 90,330', [60, 104, 92, 70, 76, 50, 14], 6) + lose(tail + back + body, pale) + head([330, 246, 1.14, 10]) + whisker('196,300 120,290 80,350 20,340') + whisker('232,322 180,380 190,450 130,490') + cord()
    + ladleTool([596, 460], [838, 232]) + near + fin('420,520 340,520 260,570 220,650! 276,640 280,692! 336,664 360,706! 420,650 450,590', ['410,550 330,570 270,620', '420,580 360,610 320,660']) + broth('990,860 860,810 700,868 520,838 330,884 150,850', [16, 60, 84, 80, 60, 8], 9);
}

// ---------- w4, Granny Tabby: the wood has grown into her fur ----------
const T = { f: '#8c8371', fL: '#b3a68a', d: '#4a4a4c', s: '#3b3a3e', moss: '#5c7f54', mossD: '#2f5a4c', mossL: '#a3b86a', cream: '#e9dcc0', creamD: '#b4a288', line: '#262a33' };
const fur = (x = {}) => ({ dark: T.d, ln: 0, ...x });
/** Hair that follows a line: short strokes hanging off it, in the colours given. d: how far they fall. */
const pelt = (seed, l, n, d, cols, w = 7) => { const r = rng(seed), q = flow(l, 60); return Array.from({ length: n }, () => { const k = Math.floor(r() * 58), [x, y] = q[k], [X, Y] = q[k + 1], a = Math.atan2(Y - y, X - x), o = r() * d[0], h = d[1] * (.6 + .8 * r()), u = x + Math.cos(a) * 6 * r(), v = y + o; return ink(`${n1(u)},${n1(v)} ${n1(u + Math.cos(a + .7) * h * .5)},${n1(v + Math.sin(a + .7) * h * .5)} ${n1(u + Math.cos(a + 1.1) * h)},${n1(v + Math.sin(a + 1.1) * h)}`, cols[Math.floor(r() * cols.length)], w * (.6 + .7 * r()), 'opacity=".8"'); }).join(''); };
const MOSS = [T.moss, T.mossL, T.mossD], HAIR = [T.fL, T.d, T.f];
const EGGS = [[[0, 0, 0], [63, 52, 54]], [[0, 22, 14], [52, 32, 48]], [[0, 22, 44], [26, 18, 24]]];
/** Her head is built like Dot's: egg shapes in space, turned. Broad and low, small deep eyes, a ruff that turns to moss. */
function catHead(c, yaw = 34, nod = 0) {
  const t = rot(yaw, nod), [ox, oy] = t([0, 6, 14]), N = 72, near = yaw > 0 ? -1 : 1, S = ps => list(ps.map(t));
  const ring = Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, cs = Math.cos(a), sn = Math.sin(a), d = EGGS.map(e => reach(e, t, ox, oy, cs, sn)).reduce((n, v) => n + v ** 12, 0) ** (1 / 12), ruff = Math.max(0, sn * .9 + .15 - Math.max(0, cs * (yaw > 0 ? 1 : -1)) * .7); return [ox + cs * (d + ruff * (i % 4 === 0 ? 26 : i % 4 === 1 ? 7 : 2)), oy + sn * (d + ruff * (i % 4 === 0 ? 26 : i % 4 === 1 ? 7 : 2))]; });
  const ear = d => { const q = [[60 * d, -16, -6], [58 * d, -58, -10], [50 * d, -92, -8], [34 * d, -74, 2], [16 * d, -46, 12]].map(t), m = [(q[0][0] + q[4][0]) / 2, (q[0][1] + q[4][1]) / 2], in2 = q.map(p => [m[0] + (p[0] - m[0]) * .66, m[1] + (p[1] - m[1]) * .7]); return form(list(q.map((p, i) => p)).replace(/ ([^ ]+) ([^ ]+)$/, ' $1 $2'), T.f, fur({ sh: [-7, -4], flat: 1, in: shape(list(in2), mix(T.d, '#7a4a44', .4)) + [0, 1, 2].map(i => ink(list([[m[0] + (i - 1) * 9, m[1] + 4], [m[0] + (i - 1) * 8 + 2, m[1] - 16], [m[0] + (i - 1) * 12, m[1] - 34]]), i % 2 ? T.mossL : T.cream, 6)).join('') })); };
  const eye = d => { const p = t([25 * d, -4, 47]), w = t([.3 * d, -.05, .95])[2]; if (w < .2) return ''; const k = Math.min(1, w + .12);
    return at(c ? ink('-19,-3 -2,7 18,-4', T.line, 6.5) : shape('-25,2 -12,-15 10,-16 25,-1 12,14 -10,15', mix(T.d, T.line, .5)) + shape('-20,2 -10,-8 8,-9 20,0 9,10 -9,11', '#e8b44a') + shape('-20,2 -10,-8 8,-9 20,0 8,-3 -8,-2', '#a86a2c') + `<ellipse cx="${-3}" cy="1" rx="5.4" ry="8.6" fill="#14161f"/>` + disc(-6, -3, 2.8, '#fff6dc') + shape('-27,-2 -14,-18 11,-19 28,-4 10,-9 -10,-8', T.f), p[0], p[1], .92, d * 7, k * d); };
  const stripe = (ps, w) => ink(S(ps), T.s, w), nose = t([0, 12, 69]), pad = d => shape(S([[0, 17, 67], [10 * d, 13, 66], [23 * d, 18, 55], [25 * d, 29, 47], [13 * d, 36, 56], [1 * d, 31, 64]]), d === near ? T.cream : mix(T.cream, T.creamD, .35));
  const lip = d => ink(S([[0, 28, 66], [6 * d, 33 , 64], [15 * d, 34 + (c ? -3 : 3), 57], [23 * d, 31 + (c ? -5 : 8), 49]]), T.line, 3.4);
  return [ear(-near), form(list(ring), T.f, fur({ sh: [-10, -16], in: shape(S([[-70, 34, -10], [-44, 22, 34], [-22, 14, 56], [0, 20, 66], [22, 14, 56], [44, 22, 34], [70, 34, -10]]) + ' 120,160 -120,160', mix(T.cream, T.f, .25), 'filter="url(#drybrush)"')
      + [[[0, -50, 12], [1, -38, 36], [0, -22, 50]], [[13, -48, 12], [15, -36, 34], [12, -22, 48]], [[-13, -48, 12], [-15, -36, 34], [-12, -22, 48]]].map((p, i) => stripe(p, i ? 10 : 12)).join('') + [[[64, 2, 2], [54, 4, 26], [44, 9, 38]], [[60, 18, 6], [52, 18, 26], [42, 20, 36]], [[-64, 2, 2], [-54, 4, 26], [-44, 9, 38]], [[-60, 18, 6], [-52, 18, 26], [-42, 20, 36]]].map(p => stripe(p, 9)).join('')
      + ring.filter((_, i) => i % 2 === 0 && i < N / 2 + 8).map(([x, y], i) => ink(list([[ox + (x - ox) * .66, oy + (y - oy) * .66], [ox + (x - ox) * .86 + 3, oy + (y - oy) * .84], [x, y]]), i % 3 ? MOSS[i % 2] : T.cream, 8, 'opacity=".85"')).join('') })),
    ear(near), face(eye(-1) + eye(1) + pad(-near) + pad(near) + (c ? '' : '') + lip(near) + (Math.abs(yaw) < 30 ? lip(-near) : '') + at(shape('-10,-5 0,-8 10,-5 6,4 0,8 -6,4', '#8a4f4c') + ink('-6,-4 0,-5 6,-4', '#c98d80', 2.4) + line('0,8 0,16', T.line, 3), nose[0], nose[1], 1, 0, .6 + .4 * Math.cos(yaw / 57.3)), .9),
    [[20, 50], [26, 50], [31, 46]].flatMap(([y, z], i) => [-1, 1].map(d => { const p = t([22 * d, y, z]), e = t([(92 - 6 * i) * d, y - 6 + i * 12, z - 18]); return p[2] > 4 ? line(list([p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 - 6], e]), '#f4ecd6', 2.2) : ''; })).join('')].join('');
}
const toes = (x, y, k = 1, f = 1) => at(form('-64,16 -66,-6 -46,-26 -10,-34 30,-30 50,-8 50,16', T.cream, fur({ dark: T.creamD, sh: [-5, -13], flat: 1, in: ink('-38,-8 -40,4 -36,16', T.creamD, 6) + ink('-12,-10 -14,4 -10,16', T.creamD, 6) + pelt(4, '0,-34 30,-30 50,-10', 9, [6, 22], [T.f, T.fL], 7) })), x, y, k, 0, f);
const WOOD = ['#1d4a45', '#3f7558', '#8fae60'];
const sapling = (x, y, h, r = 0) => at(form(rib(`0,6 4,${-h * .5} 0,${-h}`, [13, 8, 4]), '#4a3a3c', { dark: '#2a2430', sh: [-3, 0], ln: 0, flat: 1 }) + line(`3,${-h * .55} ${h * .16},${-h * .8}`, '#4a3a3c', 4) + leaves(-4, -h, h * .36, h * .28, WOOD, Math.round(x), { n: 9, k: 1.5 }) + leaves(h * .18, -h * .8, h * .2, h * .16, WOOD, Math.round(x) + 1, { n: 6, k: 1.5 }), x, y, 1, r);
const clump = l => l.map(([x, y, a, b], i) => leaves(x, y, a, b, WOOD, 30 + i, { n: 9, k: 1.9 })).join('');
const glowcap = (x, y, k, lit2) => (lit2 ? halo(x, y - 20 * k, 44 * k, '#8ff0d0', .55) : '') + at(form('-5,0 -4,-20 4,-20 5,0', '#e8dcc4', { dark: '#a89a90', sh: [-3, 0], ln: 0, flat: 1 }) + form('-22,-16 -14,-34 2,-40 18,-32 24,-16 0,-12', lit2 ? '#a8f0d4' : '#7a8f96', { dark: lit2 ? '#4fb8a8' : '#4f6470', sh: [-5, -6], ln: 0, flat: 1 }), x, y, k);
export function tabby(mood = 'troubled') {
  const S = (l, w = 24) => l.map(p => ink(p, T.s, w, 'opacity=".85"')).join(''), part = (p, w, x = {}) => form(rib(p, w, .5), x.c ?? T.f, fur({ sh: [-16, -14], flat: 1, ...x }));
  if (mood === 'calm') { const back = '486,380 560,396 640,452 706,540 752,650 770,760 764,850'; return pool(540, 864, 340, '#08202a')
    // sitting: one line from the ears down the back and round into the tail
    + form('392,866 380,740 396,600 430,480 486,384 560,392 640,450 706,540 752,650 772,770 750,866', T.f, fur({ sh: [-44, -24], in: pelt(3, back, 90, [120, 60], [...HAIR, ...MOSS], 11) + S(['690,540 640,570 604,620', '734,650 680,670 640,710', '752,750 700,764 664,800'], 24) + pelt(5, back, 60, [44, 50], MOSS, 12) }))
    + sapling(640, 462, 128, 14) + sapling(712, 560, 88, 26) + clump([[600, 424, 54, 26], [668, 496, 48, 32], [728, 600, 40, 42], [560, 398, 40, 20]]) + glowcap(690, 560, 1.2, 1) + glowcap(748, 690, 1, 1) + glowcap(610, 440, .9, 1)
    + form('540,866 520,780 566,706 644,696 706,752 720,866', hi(T.f, .1), fur({ sh: [-22, -26], in: pelt(7, '540,760 600,704 690,740', 34, [90, 46], HAIR, 9) + S(['640,716 660,760 656,800', '690,748 700,784 690,820'], 18) })) + toes(566, 850, 1.05)
    + part('446,560 436,720 430,842', [110, 84, 70]) + toes(424, 850, .92) + part('520,580 512,730 500,842', [100, 80, 68], { c: hi(T.f, .06), in: S(['470,700 514,712 552,702', '470,760 508,772 544,764'], 10) }) + toes(492, 850, .92)
    + form('396,430 470,470 560,440 590,540 560,600 540,690! 512,640 486,720! 460,640 430,670! 404,560', T.cream, fur({ dark: T.creamD, sh: [-14, -22], flat: 1, in: pelt(8, '410,480 480,500 570,470', 30, [140, 54], [T.creamD, T.cream, T.mossL], 9) }))
    + part('724,812 620,846 480,852 392,834', [72, 78, 64, 20], { sh: [-8, -20], in: S(['664,800 660,836 668,880', '590,810 586,844 592,880', '514,816 510,846 516,880'], 20) }) + tag('410,452 462,500 530,494 580,436', 480, 502, 1.05, 4, '心') + form('412,330 480,300 556,330 586,420 560,452 520,470 480,476 440,464 404,430', mix(T.f, T.fL, .25), fur({ sh: [-16, -20], flat: 1, in: pelt(15, '410,360 480,380 560,360', 44, [90, 50], [...HAIR, ...MOSS, T.cream], 10) })) + at(catHead(true, -20, -10), 480, 322, 1.5, 0); }
  // stalking: nose at the ground, blades above the head, the spine sinks and rises again to the hip, the tail carries it on
  const spine = '318,470 372,410 430,396 496,440 570,490 650,486 724,432 800,420 866,476';
  const tl = part('840,500 930,560 984,480 950,370 900,280 930,180 1000,150', [70, 70, 64, 56, 50, 40, 6], { sh: [-12, -10], in: S(['980,540 950,510 920,500', '1010,440 970,440 940,452', '970,340 930,350 900,362', '930,240 900,250 870,262'], 20) });
  const body = form('262,560 300,486 366,412 432,394 496,438 570,488 650,484 726,430 802,420 868,474 892,570 872,672 800,716 700,700 600,680 500,690 420,716 330,700 276,640', T.f, fur({ sh: [-34, -46], in: shape('380,760 420,660 520,640 620,636 720,668 700,760', mix(T.cream, T.f, .35), 'filter="url(#drybrush)"') + pelt(3, spine, 130, [210, 58], [...HAIR, T.fL], 11) + S(['690,452 690,520 664,590', '760,430 766,510 742,600', '830,452 836,530 806,620', '870,540 850,610 812,660', '600,496 604,556 588,606', '524,466 530,530 516,590'], 24) + pelt(5, spine, 120, [64, 60], MOSS, 13) }));
  const hip = form('664,720 676,600 724,520 800,496 866,540 888,630 864,724 790,768 712,772', hi(T.f, .07), fur({ sh: [-26, -40], in: pelt(9, '690,560 780,506 870,560', 50, [170, 54], HAIR, 10) + S(['780,540 800,600 786,660', '846,570 854,630 832,690'], 22) }));
  return pool(510, 864, 430, '#08202a') + lose(tl, ['880,120 1040,120 1030,330 860,340'])
    + part('350,620 372,730 420,830', [92, 70, 56], { c: lo(T.f, .24) }) + toes(410, 842, .84) + part('800,640 850,740 890,826', [110, 74, 54], { c: lo(T.f, .24) }) + toes(880, 842, .84)
    + lose(body + hip, ['720,470 820,420 900,480 890,620 810,700 740,640'])
    + part('724,730 800,764 786,836', [100, 70, 56], { c: hi(T.f, .07) }) + toes(760, 848, 1.02)
    + clump([[420, 408, 56, 26], [366, 444, 44, 30], [480, 440, 40, 22], [770, 424, 52, 22], [566, 490, 34, 16]]) + sapling(424, 404, 136, -10) + sapling(372, 436, 86, -20) + sapling(778, 420, 104, 12) + glowcap(500, 462, 1.1) + glowcap(716, 448, 1.1) + glowcap(626, 496, .8)
    // the near foreleg reaches: elbow back, wrist loose, weight coming onto it
    + form('330,520 400,470 462,520 470,610 430,690 372,700 326,640', hi(T.f, .07), fur({ sh: [-16, -40], in: pelt(11, '340,530 400,478 466,540', 40, [150, 50], HAIR, 10) + pelt(12, '340,500 400,466 460,510', 26, [40, 44], MOSS, 11) })) + part('414,650 370,742 268,772 190,816', [104, 78, 62, 54], { c: hi(T.f, .07), in: S(['340,700 372,740 410,752', '280,730 300,770 330,800'], 18) }) + toes(162, 840, 1.06)
    + form('196,520 250,452 330,440 384,500 376,600 330,660! 300,620 282,690! 250,640 214,676! 196,600', mix(T.f, T.fL, .3), fur({ sh: [-20, -24], in: pelt(13, '220,500 290,452 376,510', 60, [170, 58], [...HAIR, ...MOSS, T.cream], 11) })) + tag('214,610 262,664 330,656 384,566', 288, 664, 1, 8, '') + at(catHead(false, -36, -6), 216, 560, 1.36, -6);
}

// ---------- w5, Stationmaster Crane: a signal with feathers ----------
const K = { w: '#f6f2e8', wd: '#9aa9c8', k: '#262b42', kl: '#56608a', coat: '#2c4a74', coatD: '#172a4c', gold: '#e6b04a', red: '#cf4630' };
const bird = (x = {}) => ({ dark: K.wd, line: '#4a5678', ln: 2.8, ...x });
/** A group of feathers fanned from a line of roots. Long tapered ones first, then two shorter rows laid over their roots. from, to: [x, y, angle, length]. */
const fan = (from, to, n, w, col, o = {}) => [[1, 1.5, .82, 0], [.66, 1.3, .8, .07], [.4, 1.1, .8, .14]].slice(0, o.rows ?? 3).map(([far, many, fat, up], row) => { const N = Math.round(n * many), c0 = row ? mix(col, col === K.k ? K.kl : '#ffffff', .12 * row) : col; return Array.from({ length: N }, (_, i) => { const t = o.flip ? 1 - i / (N - 1) : i / (N - 1), q = k => from[k] + (to[k] - from[k]) * t, l = q(3) * far * (1 + (o.mid ?? .1) * Math.sin(Math.PI * t) + .05 * Math.sin(i * 2.4)), W = w * fat;
  return at(form(rib(`0,0 ${n1(l * .35)},${n1(-l * (o.bow ?? .05))} ${n1(l * .72)},${n1(-l * (o.bow ?? .05) * .5)} ${n1(l)},${n1(l * (o.droop ?? .05))}`, [W * .6, W, W * .86, 3], .2), c0, { dark: lo(c0, .2), line: lo(c0, .34), ln: 1.1, sh: [-2, -W * .2], flat: 1, in: (o.tip && !row ? dryShape(`${n1(l * .6)},${-w * 2} ${n1(l * 1.2)},${-w * 2} ${n1(l * 1.2)},${w * 2} ${n1(l * .68)},${w * 2}`, o.tip) : '') + line(`${n1(l * .2)},${n1(-l * .03)} ${n1(l * .8)},${n1(-l * (o.bow ?? .05) * .4)}`, lo(c0, .22), 1.6) }), q(0), q(1), 1, n1(q(2) + 2.5 * Math.sin(i * 3.1) + up * 20)); }).join(''); }).join('');
function craneHead(c) {
  return form('28,-10 84,-4 150,10! 84,12 30,12', '#c99c4c', { dark: '#8a6234', line: '#4a3424', sh: [0, -7], ln: 2.2, flat: 1 }) + form('-34,26 -42,-4 -28,-32 2,-42 28,-30 38,-8 30,14 6,26 -12,36', K.w, bird({ sh: [-6, -10], flat: 1 })) + dryShape('-30,-22 0,-40 28,-28 30,-14 8,-20 -12,-8', K.red) + shape('-10,10 10,6 30,8 20,24 -4,34 -26,34', K.k)
    + (c ? ink('2,-4 13,-13 24,-5', K.k, 6) : disc(14, -5, 7.6, K.k) + disc(12, -8, 2.5, '#fff') + ink('0,-16 14,-17 28,-8', K.k, 5.4))
    + form(rib('-24,-28 -48,-42 -72,-40 -96,-54', [12, 11, 7, 1], 0), K.k, { dark: '#11142a', sh: [-2, -3], ln: 0, flat: 1 }) + form(rib('-28,-18 -50,-24 -70,-18 -88,-24', [11, 10, 6, 1], 0), K.k, { dark: '#11142a', sh: [-2, -3], ln: 0, flat: 1 });
}
const leg = (p, toesAt, r) => form(rib(p, [24, 15, 18, 12, 13]), K.k, { dark: '#11142a', line: '#11142a', sh: [-4, 0], flat: 1, in: '' }) + at(['-4,0 -34,8 -62,12', '-2,0 -10,12 -28,20', '0,0 20,6 34,6'].map(q => line(q, K.k, 9)).join(''), ...toesAt, 1, r);
const lamp = (x, y, col, r = 0, k = 1) => at(line('0,-44 0,-20', '#4a3a34', 4) + form('-16,-22 16,-22 12,-32 -12,-32', K.k, { ln: 0, sh: [0, 0], flat: 1 }) + form('-22,-20 22,-20 26,26 -26,26', col, { dark: lo(col, .3), line: '#1c2036', sh: [-8, -4], flat: 1 }) + disc(-3, 3, 11, hi(col, .7)) + form('-28,26 28,26 24,38 -24,38', K.k, { ln: 0, sh: [0, 0], flat: 1 }), x, y, k, r);
/** Where other birds have a tail, Crane has weather: long feathers that turn to cloud. */
const train = (l, c) => l.map(([p, w], i) => form(rib(p, [w * .8, w, w * 1.05, w * .7, 2], 0), mix(c, '#8fa6c8', i * .14), { dark: '#8a9cc0', line: '#6f82aa', sh: [-4, -w * .26], ln: 1.8, flat: 1 })).join('');
export function crane(mood = 'troubled') {
  const c = mood === 'calm';
  const neck = p => form(rib(p, [128, 84, 56, 48, 54]), K.w, bird({ sh: [-14, -8], in: '' }));
  const plumes = (x, y) => fan([x, y, 18, 170], [x - 50, y + 40, 66, 130], 6, 42, K.k, { droop: .16 });
  if (c) return pool(560, 864, 260, '#3a5f86')
    + train([['680,520 790,560 880,520 960,560 1030,530', 74], ['690,580 800,640 900,610 980,660 1040,640', 66], ['660,630 770,710 870,700 940,750 1010,740', 54]], '#f4f6fa') + fan([610, 380, -44, 300], [540, 450, 26, 220], 6, 60, mix(K.w, K.wd, .35), { tip: K.k })
    + leg('600,620 604,690 612,744 606,800 604,850', [604, 852], 0) + leg('540,620 530,690 528,744 520,800 514,850', [514, 852], 0)
    + plumes(700, 540) + form('416,470 446,396 520,364 614,396 696,478 746,560 704,636 600,668 496,646 430,572', K.w, bird({ sh: [-30, -34], in: '' }))
    + neck('470,470 470,370 510,280 480,200 440,160') + dryShape('500,300 470,240 450,190 430,190 440,250 478,320', K.k)
    // the near wing opens low and wide: this way, please
    + fan([330, 500, 190, 250], [230, 520, 152, 260], 4, 62, K.k, { bow: -.04, droop: -.02 }) + fan([500, 530, 110, 170], [320, 510, 168, 200], 6, 62, K.w, { bow: -.05 }) + form(rib('540,450 450,490 340,500 240,480', [120, 106, 80, 30]), K.w, bird({ sh: [-10, -28], flat: 1, in: ink('500,486 410,512 310,508', K.wd, 9) }))
    + tag('416,384 456,410 500,404 528,376', 462, 412, 1.05, 2, '回') + face(at(craneHead(true), 436, 142, 1.24, 4, -1), .9) + halo(206, 560, 130, '#8fe0a0', .5) + lamp(206, 560, '#4fa864', 6, 1.5);
  return pool(560, 864, 240, '#3a5f86')
    + lose(train([['700,520 800,590 880,580 950,650 1020,650', 70], ['690,590 780,680 850,690 910,760 980,770', 60], ['650,640 720,730 780,750 820,820 890,836', 50]], '#e4e9f2'), ['780,540 1060,560 1060,900 740,900 820,690'])
    + fan([700, 480, 4, 210], [620, 540, 52, 170], 5, 58, mix(K.w, K.wd, .4), { tip: K.k })
    + leg('600,620 680,668 740,700 700,760 676,792', [674, 794], -46) + leg('540,620 556,690 566,742 560,800 556,850', [556, 852], 0)
    + plumes(700, 556) + form('400,486 426,408 500,372 604,400 690,482 744,566 700,640 600,670 490,646 416,578', K.w, bird({ sh: [-30, -34] }))
    + neck('452,480 470,380 410,300 330,270 262,226') + dryShape('440,330 380,290 310,262 262,214 276,262 340,306 410,340', K.k)
    // the near wing thrown straight up: stop
    + lose(fan([700, 150, -96, 150], [716, 210, -8, 290], 6, 62, K.k, { bow: -.05, flip: 1 }) + fan([700, 190, 4, 280], [560, 400, 40, 230], 7, 68, K.w, { bow: -.05 }) + form(rib('500,460 560,360 650,250 704,130', [128, 112, 84, 38]), K.w, bird({ sh: [-24, -8], flat: 1, in: ink('530,440 590,340 670,230', K.wd, 9) })), ['690,-30 1010,-30 1010,260 860,230 800,120 690,90'])
    + tag('398,404 430,432 476,428 510,396', 438, 436, 1.05, 6, '') + face(at(craneHead(false), 250, 196, 1.28, 8, -1), .9) + halo(640, 150, 130, '#ff9a7a', .5) + lamp(640, 150, K.red, -6, 1.5);
}
