// The companion: a river otter whose tail is a brush. Page 600 x 600, ground y = 560, facing right.
import { at, form, hi, ink, line, lo, mix, rib, shape } from './kit.mjs';
const F = { fur: '#96613f', furD: '#64402f', cream: '#f2dfba', creamD: '#d4b58a', ink: '#2b2a3a', red: '#cf4630' };
const opt = { dark: F.furD, line: '#3f2626' };

/** Head, centre of the skull at 0,0, about 110 wide. */
export function otterHead(mood = 'idle') {
  const eye = (x, k) => mood === 'happy' ? ink(`${x - 8 * k},-2 ${x},-10 ${x + 8 * k},-3`, '#2a1a20', 4.4) : mood === 'sleepy' ? ink(`${x - 8 * k},-6 ${x},-1 ${x + 8 * k},-6`, '#2a1a20', 4.2)
    : `<ellipse cx="${x}" cy="-6" rx="${(mood === 'wow' ? 7.4 : 6.2) * k}" ry="${mood === 'wow' ? 8.4 : 7}" fill="#2a1a20"/><circle cx="${x - 2 * k}" cy="-9" r="${2.3 * k}" fill="#fff"/><path d="M${x - 3 * k} -2.4Q${x} -.6 ${x + 3.4 * k} -2.8" stroke="#a8714c" stroke-width="1.8" fill="none" stroke-linecap="round"/>` + (mood === 'sad' ? line(`${x - 8 * k},${k > .9 ? -17 : -20} ${x + 8 * k},${k > .9 ? -20 : -17}`, F.furD, 3.4) : '');
  return form('-44,-24 -54,-38 -44,-50 -28,-46 -24,-32', F.fur, { ...opt, sh: [-3, -4], in: shape('-42,-28 -47,-38 -40,-43 -32,-38', '#c98a70') })
    + form('28,-40 34,-52 48,-50 50,-38 42,-28', mix(F.fur, F.furD, .4), { ...opt, sh: [-3, -4] })
    + form('-52,2 -50,-24 -30,-46 2,-52 32,-46 52,-24 58,0 54,20 38,36 8,44 -24,40 -44,26', F.fur, { ...opt, sh: [-4, -10], in: shape('-52,16 -30,10 -8,14 2,2 20,-6 40,-2 48,8 62,6 60,40 10,52 -40,46', F.cream) + shape('-46,36 -20,34 8,38 40,30 60,14 60,60 -40,60', F.creamD) + ink('-36,-26 -14,-40 10,-43', hi(F.fur, .3), 6) })
    + eye(0, 1) + eye(37, .84) + (mood === 'happy' || mood === 'wow' ? shape('14,24 24,27 36,23 32,34 24,37 17,33', '#7d2f30') + shape('19,32 25,31 31,32 25,36', '#e2847a') : '')
    + form('14,4 24,0 35,3 36,10 26,17 15,12', '#3a2630', { dark: '#22141d', sh: [-2, -3], ln: 0 }) + `<ellipse cx="21" cy="5" rx="4" ry="1.8" fill="#8a6a70"/>`
    + (mood === 'sad' ? ink('15,29 24,24 34,28', '#4a2a28', 3) : ink('25,16 25,22 14,27 6,23', '#4a2a28', 2.8) + ink('25,16 25,22 35,26 42,21', '#4a2a28', 2.8))
    + ['-4,16 -24,13 -44,15', '-4,21 -22,23 -40,30', '46,14 62,8 76,8', '46,19 62,20 74,25'].map(p => line(p, '#fff6e0', 1.7)).join('');
}
const webbed = (x, y, r = 0, f = 1, k = 1) => at(form('-16,-10 2,-13 20,-4 40,0 45,7 36,9 42,14 32,16 20,13 8,15 -14,12', mix(F.fur, F.furD, .35), { ...opt, sh: [-2, -6], in: line('18,2 34,4', F.furD, 2) + line('14,9 30,11', F.furD, 2) }), x, y, k, r, f);
const paw = (s, back) => form(rib(s, [34, 30, 25]), back ? mix(F.fur, F.furD, .5) : F.fur, { ...opt, sh: [-5, -7] });
const fingers = (x, y, r) => at([[-7, -11], [0, -13], [7, -10]].map(([a, b]) => line(`${a * .5},0 ${a},${b}`, F.furD, 4.6)).join(''), x, y, 1, r);
/** Tail along a path, ending in a real brush: cord, ferrule, ink. */
function tail(s, tx, ty, r, k = 1) {
  return form(rib(s, [62, 52, 38, 28, 22]), F.fur, { ...opt, sh: [-7, -10], in: '' }) + at(form('-13,6 13,6 14,-8 -14,-8', F.red, { dark: '#98291f', sh: [-5, -4] }) + form('-14,-8 -27,-34 -22,-68 -4,-100 10,-124! 18,-92 25,-58 25,-32 14,-8', F.cream, { dark: F.creamD, sh: [-10, 0], in: shape('-40,-46 -18,-38 -4,-50 8,-38 24,-46 40,-40 40,-140 -40,-140', F.ink) + ink('-13,-54 -13,-76 -2,-98', '#5a6484', 6) }), tx, ty, k, r);
}
const cord = (s, x, y) => form(rib(s, [9, 11, 9]), F.red, { dark: '#98291f', sh: [-2, -3] }) + form(`${x - 9},${y} ${x},${y - 9} ${x + 9},${y} ${x},${y + 10}`, '#5fb89a', { dark: '#2f7f70', sh: [-3, -4] });
export function otter(mood = 'idle') {
  if (mood === 'sleepy') return tail('250,520 180,548 100,540 62,500 70,452', 74, 440, 14, .9)
    + form('200,540 180,490 200,430 260,398 330,400 400,430 440,490 436,540 400,562 240,562', F.fur, { ...opt, sh: [-12, -18], in: ink('230,440 280,414 340,414', hi(F.fur, .25), 10) }) + webbed(260, 548, 0, 1, .9)
    + form(rib('430,500 420,540 380,554', [40, 34, 26]), F.fur, { ...opt, sh: [-5, -7] }) + form(rib('300,420 250,450 240,500', [20, 26, 18]), lo(F.fur, .12), { ln: 0, sh: [0, 0] }) + at(otterHead('sleepy'), 410, 470, 1.4, 10);
  const up = mood === 'happy' || mood === 'wow', run = mood === 'run';
  if (run) return tail('200,430 140,410 90,370 62,320 74,270', 78, 262, 18, .95)
    + paw('230,440 190,490 150,512', true) + webbed(140, 520, 28, -1, .9) + paw('420,410 470,450 510,452', true) + webbed(516, 452, -12, 1, .8)
    + form(rib('200,440 260,396 340,392 420,400 462,360', [84, 124, 118, 104, 78]), F.fur, { ...opt, sh: [-8, -22], in: shape('200,500 260,452 340,446 430,440 480,386 520,420 440,500 300,520', F.cream) + ink('230,390 300,356 380,362', hi(F.fur, .25), 10) })
    + paw('250,450 250,500 210,528', false) + webbed(214, 538, 10, 1, .95) + paw('430,430 462,490 510,500', false) + webbed(510, 506, -6, 1, .85) + cord('424,376 444,400 480,398', 462, 412) + at(otterHead('happy'), 478, 318, 1.34, -4);
  const sad = mood === 'sad', hx = sad ? 352 : 356, hy = sad ? 216 : 184;
  return tail(sad ? '262,500 190,540 120,548 70,540 40,520' : '262,496 196,544 120,540 66,484 78,410', sad ? 30 : 82, sad ? 516 : 400, sad ? -70 : 14)
    + webbed(250, 548, 0, 1, 1.05) + paw(up ? '300,320 240,300 200,244' : '298,330 262,370 272,410', true) + (up ? fingers(196, 236, -24) : '')
    + form(rib(`${hx - 8},${hy + 20} ${sad ? 334 : 340},270 316,340 288,420 272,496`, [92, 96, 122, 156, 146]), F.fur, { ...opt, sh: [-16, -8], in: form(rib(`${hx + 30},${hy + 40} 366,282 350,350 332,430 318,520`, [54, 60, 76, 92, 76]), F.cream, { dark: F.creamD, sh: [-12, -2], ln: 0 }) + ink('262,390 268,330 288,272', hi(F.fur, .25), 11) })
    + form('232,500 250,456 296,444 338,468 350,512 332,548 262,552', F.fur, { ...opt, sh: [-10, -12] }) + webbed(310, 548, 0, 1, 1.12)
    + cord(`${hx - 54},${hy + 66} ${hx - 10},${hy + 92} ${hx + 38},${hy + 78}`, hx + 2, hy + 98) + at(otterHead(mood), hx, hy, 1.52, sad ? 10 : up ? -8 : -3)
    + paw(up ? '352,318 420,318 462,262' : sad ? '340,330 358,378 352,420' : '350,324 396,346 418,308', false) + (up ? fingers(466, 254, 24) : sad ? fingers(352, 426, 180) : fingers(422, 300, 16));
}
void lo;
