// Dot, a river otter. Thick neck running into the body, short heavy forelegs, broad plain tail.
// Dot's paws are always wet with ink and leave dots wherever she goes. Page 600 x 600, ground y = 556, facing right.
import { at, curve, dryShape, face, form, hi, id, ink, line, lo, mix, rib, shape } from './kit.mjs';
export const F = { fur: '#8a573b', furD: '#593528', furL: '#a8754a', back: '#6d432f', cream: '#ecd6ae', creamD: '#c9a67c', ink: '#1c2236', inkL: '#4b5b82', nose: '#2f2029' };
const o = (sh = [-10, -16], x = {}) => ({ dark: F.furD, line: '#351f20', ln: 2.4, sh, ...x });

// The head is one skull in space, built from egg shapes and turned for every view, so that Dot is the same animal from all sides.
// Head space: x to her left, y down, z out of the face. Flat broad crown, low ears, wide whisker pads, eyes small and high, close to the nose.
const EGG = { skull: [[0, 0, 0], [64, 45, 56]], jaw: [[0, 20, 12], [57, 32, 50]], pad: [[0, 16, 46], [37, 24, 36]] };
export const rot = (yaw, nod) => { const a = yaw / 57.3, b = nod / 57.3, [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return ([x, y, z]) => { const X = x * ca + z * sa, Z = -x * sa + z * ca; return [X, y * cb - Z * sb, y * sb + Z * cb]; }; };
const f0 = v => +v.toFixed(1); export const list = ps => ps.map(([x, y]) => `${f0(x)},${f0(y)}`).join(' ');
/** How far the outline of a turned egg lies from (ox, oy) in direction (c, s). */
export function reach([C, R], t, ox, oy, c, s) {
  const [cx, cy] = t(C), ax = [t([R[0], 0, 0]), t([0, R[1], 0]), t([0, 0, R[2]])], q = (i, j) => ax.reduce((n, a) => n + a[i] * a[j], 0), A = q(0, 0), B = q(0, 1), D = q(1, 1), k = A * D - B * B, f = (x, y) => (D * x * x - 2 * B * x * y + A * y * y) / k;
  const dx = ox - cx, dy = oy - cy, a = f(c, s), b = (f(dx + c, dy + s) - f(dx, dy) - a) / 2, e = f(dx, dy) - 1, h = b * b - a * e; return h < 0 ? 0 : Math.max(0, (-b + Math.sqrt(h)) / a);
}
/** An eye as it lies on the skull: dark and round, a warm glint, and a lid of fur that does the acting. w: how much of it turns towards us. */
function eye(x, y, w, m, f = 1) {
  const r = m === 'wow' ? 11.5 : 10;
  if (m === 'happy') return at(ink('-12,5 -2,-5 11,3', F.nose, 5), x, y, 1, 0, w * f); if (m === 'sleepy') return at(ink('-12,-2 0,5 12,0', F.nose, 4.6), x, y, 1, 0, w * f);
  const lid = { sad: '-16,-16 16,-16 14,2 1,-4 -13,-8', sly: '-16,-16 16,-16 13,-1 0,-3 -13,-2', cross: '-16,-16 16,-16 13,-6 0,-3 -13,2' }[m], look = m === 'sly' ? 3 : m === 'cross' ? 1 : 0;
  return at(shape(`${-r - 5},2 ${-r * .5},${-r - 3} ${r * .7},${-r - 2} ${r + 5},1 ${r * .5},${r + 2} ${-r * .7},${r + 1}`, mix(F.fur, F.furD, .55)) + `<ellipse rx="${r}" ry="${r}" fill="#21141c"/><ellipse cx="${look}" cy="${r * .45}" rx="${r * .6}" ry="${r * .36}" fill="#6b3b26"/>` + (lid ? shape(lid, mix(F.fur, F.furD, .2)) + line(lid.split(' ').slice(2).join(' '), F.nose, 2.5) : '') + `<circle cx="${-3 + look}" cy="${lid ? 1 : -4}" r="${lid ? 2.6 : 3.6}" fill="#fffaf0"/>`, x, y, 1, 0, w * f);
}
/** The blot on Dot's brow: the dot stroke itself, first thing anyone learns to write. Ink never washes out of otter fur. */
const mark = (x, y, k = 1, r = 0, fx = 1) => at(shape('-13,-9 -3,-11 9,-3 14,8 5,11 -6,4', F.ink), x, y, k, r, fx);
/** Feeling sits in the ears (forward, or laid back), the whiskers (up or down), the lids and the mouth. Otters have no eyebrows. */
const MOOD = { idle: { ear: 0, w: 0 }, happy: { ear: 4, w: -8, open: 1 }, wow: { ear: 8, w: -14, open: .62, o: 1 }, sad: { ear: -16, w: 16, c: 15 }, sleepy: { ear: -4, w: 8, c: -1 }, sly: { ear: 2, w: -4, c: -5, one: 1 }, cross: { ear: -20, w: -10, c: 12 } };
function skull(m, yaw, nod = 0) {
  const t = rot(yaw, nod), M = MOOD[m], P2 = p => t(p).slice(0, 2), drop = (M.open ?? 0) * 17, eggs = [EGG.skull, EGG.jaw, EGG.pad, [[0, 29 + drop, 38], [27, 13, 33]]], [ox, oy] = t([0, 8, 18]);
  // Outline: the eggs melted together, with tufts where the cheek fur ends.
  const N = 60, ring = (k = 1, tuft = 1) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, c = Math.cos(a), s = Math.sin(a), d = eggs.map(e => reach(e, t, ox, oy, c, s)).reduce((n, v) => n + v ** 14, 0) ** (1 / 14), low = Math.max(0, s + .1) * (i % 3 === 0 ? 1 : i % 3 === 1 ? -.3 : 0), r = (d * k + tuft * low * 3.4); return [ox + c * r, oy + s * r, a]; });
  const edge = list(ring()), down = t([0, 1, 0]), side = [[-64, 30, -14], [-60, 22, 8], [-54, 12, 26], [-42, 8, 46], [-28, 1, 64], [0, 6, 84], [28, 1, 64], [42, 8, 46], [54, 12, 26], [60, 22, 8], [64, 30, -14]].map(t).filter(p => p[2] > -16);
  const a = side[0], z = side.at(-1), far = (p, dx) => [p[0] + dx + down[0] * 150, p[1] + down[1] * 150 + (down[1] < .5 ? 90 : 0)], bib = list([[a[0] - 30, a[1] + 6], ...side, ...(nod > 20 ? [[ox + 90, oy - 50], [ox + 170, oy + 60], [ox + 130, oy + 240]] : [[z[0] + 30, z[1] + 6], far(z, 60)]), far(a, -60)]);
  // Hair: short strokes that follow the skull back from the nose, in the colours of the body.
  const hairs = [[-30, -34, 22], [-12, -42, 12], [16, -42, 8], [36, -32, 18], [-48, -20, 10], [50, -18, 8], [-20, -28, 42], [24, -30, 38], [0, -24, 50], [-58, -2, 4], [58, 0, 2], [-44, 2, 34], [44, 2, 34]].map(([x, y, q], i) => { const p = t([x, y, q]), e = t([x * 1.22, y * 1.02 - 3, q - 26]); return p[2] > 4 ? ink(list([p, [(p[0] + e[0]) / 2 + 2, (p[1] + e[1]) / 2 - 2], e]), i % 3 ? F.furL : F.furD, i % 3 ? 5 : 4, 'opacity=".55"') : ''; }).join('');
  const ear = d => { const p = t([57 * d, -25, -8 + M.ear * .5]), turnOf = Math.max(.42, Math.abs(Math.cos((yaw + d * 24) / 57.3))); return [p[2], at(form('-12,13 -16,0 -9,-12 5,-12 13,-1 10,12', F.fur, { dark: F.furD, ln: 0, sh: [-3, -5], flat: 1, in: shape('-7,9 -9,-2 -2,-8 6,-3 5,8', mix(F.furD, F.nose, .25)) }), p[0] + M.ear * -.2 * d, p[1] - M.ear * .25, 1, d * (12 - M.ear), turnOf * d)]; }, ears = [ear(-1), ear(1)];
  const look = d => { const p = t([26.5 * d, -11, 49]), n = t([.34 * d, -.2, .92])[2]; return n > .16 ? eye(p[0], p[1], Math.min(1, .1 + n), m === 'sly' && d < 0 && Math.abs(yaw) < 30 ? 'idle' : m, d) : ''; };
  const near = yaw > 0 ? -1 : 1, pad = d => shape(list([[0, 8, 82], [13 * d, 3, 78], [29 * d, 5, 65], [37 * d, 14, 52], [33 * d, 26, 52], [18 * d, 31, 70], [3 * d, 25, 80]].map(t)), d === near ? '#f4e4c2' : '#e8d2a8');
  const nose = t([0, 1, 80]), nk = .62 + .38 * Math.cos(yaw / 57.3), tilt = P2([0, 30, 80]), stem = [P2([0, 11, 84]), P2([0, 21, 82])], c = M.c ?? 0;
  const lip = d => [[0, 21, 82], [8 * d, 27, 79], [20 * d, 27 + c * .3, 69], [31 * d, 20 + c + (M.one && d !== near ? 3 : 0), 54]], shown = d => d === near || Math.abs(yaw) < 32;
  const gape = drop ? shape(list([...(M.o ? [[-14, 24, 74], [0, 22, 81], [14, 24, 74], [13, 24 + drop, 68], [0, 29 + drop, 74], [-13, 24 + drop, 68]] : [[-31, 19, 54], [-18, 25, 70], [0, 21, 81], [18, 25, 70], [31, 19, 54], [23, 22 + drop, 58], [0, 31 + drop, 72], [-23, 22 + drop, 58]])].map(t)), '#5f2229') + (M.o ? '' : shape(list([[-16, 26 + drop * .7, 62], [0, 23 + drop * .7, 73], [16, 26 + drop * .7, 62], [0, 30 + drop * .94, 72]].map(t)), '#c9706a') + [-1, 1].map(d => shape(list([[6 * d, 24, 78], [11 * d, 25, 76], [8.5 * d, 31, 76]].map(t)).replace(/ ([^ ]+)$/, ' $1!'), '#fff6e0')).join('')) : '';
  const whisk = [[14, 60], [20, 62], [26, 58]].flatMap(([y, q], i) => [-1, 1].map(d => { const p = t([31 * d, y, q]), e = t([(86 - i * 5) * d, y + (i - .6) * 11 + M.w * .8, q - 16]); return p[2] > 6 ? line(list([p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 - 3 - M.w * .15], e]), '#fff3d8', 1.7) + `<circle cx="${f0(p[0] - 3 * d)}" cy="${f0(p[1])}" r="1.7" fill="${F.creamD}"/>` : ''; })).join('');
  const back = ears.filter(e => e[0] < 0).map(e => e[1]).join(''), fore = ears.filter(e => e[0] >= 0).map(e => e[1]).join(''), br = t([5, -37, 33]);
  const k = id('sk'), held = q => `<clipPath id="${k}${q.length}"><path d="${curve(list(ring(1, 0)))}"/></clipPath><g clip-path="url(#${k}${q.length})">${q}</g>`, fine = held(look(1) + look(-1)), muzzle = [pad(-near), pad(near)].join('');
  return back + form(edge, F.fur, { dark: F.furD, ln: 0, sh: [-7, -13], in: hairs + shape(bib, F.cream, 'filter="url(#drybrush)"') + dryShape(list([[a[0] - 30, a[1] + 30], ...[[-52, 34, 4], [-30, 42 + drop, 40], [0, 46 + drop, 52], [30, 42 + drop, 40], [52, 34, 4]].map(t), [z[0] + 30, z[1] + 30], far(z, 60), far(a, -60)]), F.creamD) + (br[2] > 0 ? mark(br[0], br[1], 1.05, -14 + yaw * .2, .55 + .45 * Math.cos(yaw / 57.3)) : '') }) + fore
    + face(fine, .9) + face(held(gape + muzzle) + [-1, 1].filter(shown).map(d => ink(list(lip(d).map(t)), F.nose, M.o ? 2.4 : 3.2)).join('') + line(list(stem), F.nose, 2.6)
      + at(form('-18,-2 -8,-9 8,-9 18,-2 14,8 3,14 -3,14 -14,8', F.nose, { dark: '#1a1018', line: '#1a1018', sh: [-3, -5], ln: 0, in: ink('-9,-4 0,-7 9,-4', '#8a7480', 3.2) + shape('-11,5 -6,3 -5,8', '#120a10') + shape('11,5 6,3 5,8', '#120a10') }), f0(nose[0]), f0(nose[1]), .92, f0(Math.atan2(tilt[0] - nose[0], tilt[1] - nose[1]) * -57.3 * .5), nk), .8) + whisk;
}
/** Three ways Dot holds the skull. Same head, other angle. */
export const otterHead = (m = 'idle') => skull(m, 39, { sad: 6, sly: -4, cross: -6, sleepy: -8 }[m] ?? 0), otterFront = (m = 'idle') => skull(m, 16, -2), otterUp = (m = 'wow') => skull(m, 33, 27);
const foot = (x, y, r = 0, k = 1, f = 1) => at(form('-22,-14 0,-19 20,-12 42,-4 50,5 38,8 42,15 26,16 8,13 2,18 -16,14', F.ink, { dark: '#0e1222', line: '#0e1222', sh: [-3, -7], flat: 1, in: ink('-12,-9 4,-13 20,-7', F.inkL, 5) + line('18,-2 36,4', F.inkL, 2) + line('10,3 28,11', F.inkL, 2) }), x, y, k, r, f);
/** A short strong leg that turns to ink at the wrist. wet: where on the limb the ink begins, as a shape. */
const limb = (p, w, wet, far) => form(rib(p, w, .5), far ? F.back : F.fur, { ...o([-9, -8]), dark: far ? lo(F.back, .3) : F.furD, flat: 1, in: dryShape(wet, F.ink) });
const tail = (p, w = [104, 72, 44, 3]) => form(rib(p, w, .3), F.fur, o([-6, -18]));
/** Dots Dot leaves: the first stroke anyone learns. */
export const dots = list => list.map(([x, y, k = 1, r = 0]) => at(shape('-11,-5 -2,-6 9,0 12,5 2,7 -7,3', F.ink), x, y, k * 1.35, r)).join('');
const body = (p, w, belly, bw, shine) => form(rib(p, w, .55), F.fur, o([-12, -26], { in: (belly ? form(rib(belly, bw, .5), F.cream, { dark: F.creamD, sh: [-10, -14], ln: 0 }) : '') + (shine ? shape(rib(shine, [20, 54, 30], 0), hi(F.fur, .1), 'filter="url(#drybrush)"') : '') }));

const poses = {
  // sat down in the middle of everything, head turned: what is that?
  idle: () => dots([[20, 560, .9, -8], [78, 566, .7, 6]]) + tail('190,486 120,540 40,540 -24,500') + foot(210, 545, 0, .95) + limb('330,390 300,470 306,540', [74, 62, 46], '240,486 380,500 380,580 240,580', true) + foot(304, 546, 0, .95)
    + body('176,492 232,434 308,378 362,302 384,214', [124, 176, 158, 128, 112], '440,250 420,330 380,410 330,470', [70, 74, 70, 60], '196,420 250,366 306,304') + form('160,520 168,458 214,426 264,440 288,490 272,540 220,556', F.fur, o([-12, -20])) + foot(262, 547, 0, 1.1)
    + limb('382,376 394,456 398,540', [82, 68, 50], '330,478 460,492 460,580 330,580') + foot(398, 546, 0, 1.08) + at(otterFront('idle'), 404, 178, 1.14, 5),
  // chest down, rump up, tail thrown: play with me
  happy: () => dots([[500, 380, 1, 30], [546, 412, .6, 60], [536, 340, .5, 10]]) + tail('150,366 84,296 76,206 126,138', [100, 74, 46, 3]) + limb('196,400 206,480 184,540', [92, 70, 46], '120,500 260,490 260,580 120,580', true) + foot(188, 546, 0, 1)
    + limb('380,470 450,500 500,470', [74, 58, 42], '452,420 560,420 560,560 462,540', true) + foot(512, 462, -28, .95) + body('166,404 246,380 320,426 378,470 408,440', [136, 172, 150, 130, 112], '230,476 310,506 380,530 430,500', [50, 60, 66, 60], '164,346 232,308 300,340')
    + form('130,440 140,380 186,350 236,366 262,420 246,478 196,500 150,486', F.fur, o([-12, -20])) + limb('210,450 240,500 220,542', [92, 70, 48], '140,512 300,502 300,590 140,590') + foot(226, 547, 0, 1.1) + limb('354,478 390,536 440,546', [80, 60, 44], '396,500 470,500 470,590 400,590') + foot(446, 547, 0, 1.08) + at(otterHead('happy'), 426, 404, 1.18, -18),
  // straight up like a post, neck as long as it goes, paws forgotten
  wow: () => tail('250,496 170,548 90,548 30,520') + foot(250, 547, 0, 1) + limb('318,290 290,344 306,384', [66, 54, 40], '240,356 360,350 360,420 240,420', true) + foot(312, 388, 64, .8)
    + body('264,500 282,420 308,320 332,224 344,140', [170, 166, 138, 118, 108], '392,190 380,280 362,380 346,500', [66, 74, 88, 96], '218,440 238,350 268,250') + form('210,520 218,456 260,428 306,446 326,496 308,544 256,556', F.fur, o([-12, -20])) + foot(304, 547, 0, 1.14)
    + limb('360,300 374,356 404,378', [76, 60, 42], '384,330 440,330 440,430 380,410') + foot(412, 388, 58, .88) + dots([[414, 466, .8, 80], [352, 560, .9, 0], [438, 562, .7, 10]]) + at(otterUp('wow'), 372, 112, 1.14, -4),
  // flat as a puddle, looking up from under the lids
  sad: () => tail('130,508 70,544 0,548 -36,536', [90, 60, 36, 3]) + limb('420,520 480,540 520,544', [60, 50, 40], '486,500 560,500 560,590 486,590', true) + foot(526, 548, 0, .9) + body('120,508 200,486 290,494 370,500 420,486', [104, 150, 136, 120, 104], '', 0, '130,456 200,424 290,432')
    + form('96,540 104,484 150,458 200,472 222,520 200,556 130,558', F.fur, o([-10, -18])) + foot(200, 549, 0, 1.05) + limb('340,510 390,542 440,546', [74, 58, 44], '400,500 470,500 470,590 400,590') + foot(448, 549, 0, 1.05) + at(otterHead('sad'), 438, 478, 1.14, 9),
  // curled like a snail shell: neck on the right, the long back over the top, the hip on the left, the tail round the front, and the chin laid down on it
  sleepy: () => { const L = { dark: F.furD, ln: 0 }, pale = mix(F.fur, F.furL, .25); return form('96,486 100,432 132,388 190,362 262,356 340,364 410,384 470,416 506,458 512,500 488,536 420,556 300,562 180,556 116,530', F.fur, { ...L, sh: [10, -34], in: ink('150,402 220,376 310,374 400,398', F.furL, 9) + ink('180,420 250,398 330,400', F.furL, 7) + ink('420,412 462,440 484,476', F.furL, 8) + ink('300,420 380,420 450,452', F.furL, 7) })
    + form('110,528 92,478 112,424 166,398 224,410 262,452 266,506 238,548 160,556', pale, { ...L, sh: [20, -26], in: ink('130,452 164,424 208,424', F.furL, 8) })
    + form(rib('114,462 92,496 112,526 180,542 280,544 370,538 436,522 476,500', [40, 66, 70, 66, 58, 46, 30, 4], .3), pale, { ...L, sh: [6, -18], in: ink('114,512 170,526 270,530 350,526', F.furL, 7) + ink('140,530 230,542 320,540', F.furD, 5) })
    + shape('296,470 290,420 320,388 372,376 428,392 460,436 462,496 420,520 330,516', mix(F.fur, F.furD, .7), 'filter="url(#drybrush)"') + foot(300, 512, -6, .92) + foot(420, 508, 186, .8, -1) + at(skull('sleepy', -24, -14), 372, 452, 1.16, 8); },
  // one long arch, all four feet gathered to spring
  run: () => dots([[20, 566, 1, 0], [-18, 560, .6, 10], [92, 570, .8, 0], [172, 566, .9, 4]]) + tail('176,372 104,346 40,370 -24,346', [104, 74, 46, 3]) + limb('210,390 200,460 150,500', [86, 62, 42], '90,466 176,452 190,540 90,540', true) + foot(146, 512, 40, .95) + limb('430,370 490,410 540,400', [70, 54, 38], '506,360 580,360 580,450 500,450', true) + foot(552, 394, -18, .92)
    + body('180,410 236,344 316,320 392,350 450,352', [128, 168, 158, 138, 112], '260,420 330,402 400,424 460,410', [44, 52, 62, 62], '180,342 246,272 330,256') + form('150,430 158,370 204,340 254,356 276,406 250,458 196,466', F.fur, o([-12, -20])) + limb('224,420 262,478 236,520', [92, 66, 46], '170,496 300,482 300,580 170,580') + foot(246, 530, 24, 1.08)
    + limb('398,384 430,450 480,470', [82, 60, 42], '442,410 520,420 520,520 430,520') + foot(492, 472, 4, 1.06) + at(otterHead('happy'), 472, 300, 1.14, -4),
  // low to the ground, creeping, an idea
  sly: () => dots([[36, 562, .9, 0], [96, 568, .7, 8]]) + tail('140,440 80,400 40,330 78,262', [96, 70, 44, 3]) + limb('170,470 160,520 130,542', [88, 64, 44], '80,510 210,502 210,590 80,590', true) + foot(138, 547, 0, 1) + limb('366,470 420,510 440,544', [70, 56, 40], '390,508 490,500 490,590 380,590', true) + foot(446, 547, 0, .95)
    + body('150,466 226,426 306,436 372,452 424,420', [118, 156, 138, 126, 110], '230,508 310,508 380,520 446,480', [30, 40, 50, 60], '150,400 220,362 306,374') + form('116,500 124,436 170,404 222,420 246,472 228,524 170,538', F.fur, o([-12, -20])) + limb('196,490 226,520 206,542', [80, 62, 46], '140,516 280,508 280,590 140,590') + foot(216, 547, 0, 1.1) + limb('338,470 340,514 326,542', [84, 64, 46], '270,508 400,504 400,590 270,590') + foot(336, 547, 0, 1.08) + at(otterHead('sly'), 444, 386, 1.16, 4),
  // back turned on it, arms folded into the chest, tail slapping
  cross: () => tail('230,500 160,500 110,450 96,372', [104, 74, 46, 3]) + foot(232, 547, 0, 1) + body('238,500 276,430 316,370 344,300 356,232', [160, 178, 156, 130, 112], '410,260 396,340 372,420 350,500', [66, 78, 84, 84], '216,420 252,352 292,290') + form('178,520 186,456 232,424 284,440 308,492 290,542 236,556', F.fur, o([-12, -20])) + foot(284, 547, 0, 1.12)
    + limb('356,346 396,392 440,372', [80, 62, 44], '410,330 480,330 480,440 404,430') + foot(446, 366, -40, .86) + at(otterHead('cross'), 352, 198, 1.16, -4, -1),
};
export const otter = (m = 'idle') => poses[m]();
void mix;
