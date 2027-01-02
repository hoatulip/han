// Head-and-shoulders portraits, 300 x 300, each on its own painted ground. Also Jing and the Moon Weaver.
import { J, jingHead, V, weaverHead } from './faces.mjs';
import { F, otterFront, otterHead, otterUp } from './otter.mjs';
import { C as MO, heads } from './mo.mjs';
import { scholarHead } from './scholar.mjs';
import { at, dryShape, form, hi, ink, line, lo, mix, paper, rib, shape } from './kit.mjs';
import { cumulus, disc, halo, mist, paint, sky, stars, streaks } from './land.mjs';
import { guardians } from './guardians.mjs';

const ground = (a, b, x = '') => sky([[0, a], [1, b]], 300, 300) + x;
/** Shoulders in a crossed collar coat; (x,y) is the pit of the neck. */
const bust = (C, o = {}) => form('20,330 34,262 72,226 118,210 150,204 184,212 226,232 258,270 270,330', C.coat, { dark: C.coatD, sh: [-26, -12], in: ink('70,330 78,284 96,256', lo(C.coat, .45), 7) + ink('226,330 220,290 206,262', lo(C.coat, .45), 7) + (o.in ?? '') })
  + form(rib('138,246 132,214 142,180', [48, 42, 40], 0), C.skinD, { dark: lo(C.skinD, .18), sh: [-6, 0], line: '#8a4a3c' }) + form(rib('186,208 176,250 148,292', [24, 28, 26], 0), C.creamD, { dark: lo(C.creamD, .2), sh: [-5, -5] }) + form(rib('96,210 126,262 174,330', [26, 30, 30], 0), C.cream, { dark: C.creamD, sh: [-6, -6] });
// Mo: a different drawing of the head for each mood, and the wet sleeve hanging over the near shoulder.
const moHead = { idle: [heads.level, 138, 150, 1.5, -2], happy: [heads.laugh, 134, 156, 1.44, -6], wow: [() => heads.up({ open: 1, eye: { open: 1.12 } }), 134, 158, 1.48, -4], sad: [heads.down, 140, 150, 1.5, 8], sleepy: [() => heads.level({ shut: 1 }), 140, 158, 1.5, 13] };
export const mo = m => { const [h, x, y, k, r] = moHead[m], coat = { dark: MO.coatD, line: '#14323f' }; return ground('#8fcbd0', '#f6e2ae', paint(halo(70, 60, 200, '#fff6cf', .9) + streaks(4, 4, 0, 30, 300, 80, '#fff6dc', .6)))
  + paper('112,246 64,226 20,250 -40,226', 62, { face: MO.red, back: MO.redD, shade: mix(MO.red, MO.redD, .5), edgeC: '#571a22', turns: 1.3, phase: .4 })
  + form('92,330 96,262 118,232 160,222 206,230 246,254 268,290 276,330', MO.coat, { ...coat, sh: [-20, -12], in: form(rib('196,232 184,280 150,336', [22, 24, 22], 0), MO.cream, { dark: MO.creamD, sh: [-6, -5], ln: 1.4 }) + ink('236,270 232,300 240,330', MO.coatD, 8) })
  + form('128,232 92,226 54,250 26,290 8,340 120,340 128,290', MO.coat, { ...coat, sh: [-18, -12], in: ink('92,250 66,290 52,336', MO.coatD, 9) + dryShape('-10,306 40,316 90,300 130,320 130,360 -10,360', MO.ink) })
  + form(rib('98,226 130,256 176,254 214,224', [34, 48, 46, 32]), MO.red, { dark: MO.redD, line: '#571a22', sh: [-8, -16], in: ink('104,232 140,262 200,240', MO.redD, 7) }) + at(h(), x, y, k, r); };
const dotHead = { idle: -6, happy: -12, wow: -14, sad: 10, sleepy: 12, sly: 3, cross: 4 };
export const dot = m => ground('#bfe0c4', '#f3e3ae', paint(halo(220, 60, 190, '#fff8d6', .9))) + form('-10,340 6,262 34,206 74,166 140,160 190,196 212,260 222,340', F.fur, { dark: F.furD, ln: 0, sh: [-22, -22], in: form('118,170 196,176 232,260 236,350 150,350 138,260', F.cream, { dark: F.creamD, sh: [-14, -10], ln: 0 }) })
  + (m === 'wow' || m === 'happy' ? form(rib('214,340 232,300 254,280', [64, 52, 42]), F.fur, { dark: F.furD, flat: 1, sh: [-8, -8], in: dryShape('210,306 290,300 290,250 210,250', F.ink) }) : '') + (m === 'idle' ? at(otterFront(m), 148, 140, 1.44, 4) : m === 'wow' ? at(otterUp(m), 136, 166, 1.44, 0) : m === 'happy' ? at(otterFront(m), 150, 138, 1.44, -9) : m === 'cross' ? at(otterHead(m), 172, 138, 1.5, -4, -1) : at(otterHead(m), 130, 138, 1.5, dotHead[m]));
/** Jing's coat and a plum cloth wound twice round the neck. Shoulders change with the mood: [left height, right height, neck x, head x, y, tilt]. */
const JP = { idle: [0, 0, 150, 152, 152, 3], happy: [16, -16, 146, 150, 154, 12], wow: [-20, -22, 158, 168, 156, 10], sad: [22, 26, 150, 142, 176, -13], sleepy: [14, 24, 148, 138, 178, -17] };
export const jing = m => { const [l, r, n, x, y, t] = JP[m], co = { dark: J.coatD }, P = { dark: J.plumD, line: '#3a1230', flat: 1 }; return ground('#8f9fb6', '#ece6da', paint(streaks(7, 6, 0, 20, 300, 200, '#f2f0ea', .5)))
  + form(`6,330 ${22 - l * .2},${276 + l} 64,${242 + l} 116,232 180,232 234,${244 + r} ${272 + r * .2},${280 + r} 290,330`, J.coat, { ...co, sh: [-26, -12], in: ink(`78,330 80,${300 + l * .4} 98,272`, lo(J.coat, .4), 8) + ink(`226,330 224,${300 + r * .4} 206,272`, lo(J.coat, .4), 8) + ink(`40,${282 + l} 70,${262 + l} 100,256`, J.coatD, 7) })
  + form(rib(`${n},262 ${n + 2},222 ${n + 4},190`, [52, 44, 40], 0), J.skinD, { dark: lo(J.skinD, .18), sh: [-6, 0], line: '#6f4440' })
  + form(rib(`${n + 62},${236 + r * .4} ${n + 20},${226 + r * .3} ${n - 30},${226 + l * .3} ${n - 60},${244 + l * .4}`, [22, 42, 42, 20]), mix(J.plum, J.plumD, .45), { ...P, sh: [-6, -12] })
  + at(jingHead(m), x, y, 1.3, t, -1)
  // the near turn of the cloth comes up over the jaw when Jing hides in it
  + form(rib(`${n - 72},${240 + l * .6} ${n - 30},${270 + l * .2} ${n + 26},${272 + r * .2} ${n + 74},${238 + r * .6}`, [30, 50, 52, 28]), J.plum, { ...P, sh: [-10, -18], in: ink(`${n - 56},${244 + l * .5} ${n - 14},${264 + l * .2} ${n + 40},${260 + r * .3}`, J.plumD, 6) + ink(`${n - 40},${270 + l * .2} ${n},284 ${n + 30},${282 + r * .2}`, J.plumD, 5) + ink(`${n - 50},${252 + l * .4} ${n - 10},${278 + l * .2} ${n + 20},${276 + r * .2}`, J.plumL, 6) })
  + form(`${n + 40},${262 + r * .4} ${n + 74},${252 + r * .5} ${n + 84},${290 + r * .2} ${n + 70 + r * .4},350! ${n + 28},350! ${n + 44},304`, J.plum, { ...P, sh: [-10, -6], in: ink(`${n + 60},${276 + r * .3} ${n + 60},310 ${n + 48},350`, J.plumD, 6) }); };
const WP = { idle: [0, 0, 150, 150, 184, -3], happy: [10, -12, 148, 146, 188, -11], wow: [-16, -16, 146, 138, 188, -7], sad: [22, 20, 152, 162, 204, 13], sleepy: [18, 12, 152, 164, 204, 17] };
export const weaver = m => { const [l, r, n, x, y, t] = WP[m]; return ground('#16235a', '#6670b4', stars(5, 40, 0, 300, 0, 200, '#fdf2cf', 1.3) + paint(halo(150, 60, 190, '#fbeec0', .4)))
  + form(`10,330 ${24 + l * .2},${288 + l} 62,${262 + l} 116,252 184,252 242,${264 + r} ${274 - r * .2},${298 + r} 290,330`, V.coat, { dark: V.coatD, sh: [-24, -14], in: stars(8, 30, 10, 290, 240, 300, V.thread, 1.2) }) + form(rib(`${n},274 ${n},244 ${n + 4},214`, [48, 42, 40], 0), V.skinD, { dark: lo(V.skinD, .2), sh: [-5, 0], flat: 1 })
  + at(weaverHead(m), x, y, 1.1, t) + form(rib(`${n - 84},${270 + l * .7} ${n - 30},${300 + l * .2} ${n + 30},${298 + r * .2} ${n + 82},${266 + r * .7}`, [30, 40, 42, 28]), V.shawl, { dark: V.shawlD, sh: [-8, -16], flat: 1, in: line(`${n - 76},${280 + l * .7} ${n - 28},${306 + l * .2} ${n + 30},${306 + r * .2} ${n + 80},${274 + r * .7}`, V.thread, 2.6) + ink(`${n - 60},${272 + l * .6} ${n - 20},${292 + l * .2} ${n + 30},${288 + r * .2}`, V.shawlD, 5) }); };
export const bai = m => ground('#7f8ea6', '#d9d4cf', paint(streaks(3, 7, 0, 10, 300, 260, '#f0ebe2', .45))) + form('10,330 30,272 78,238 130,222 186,226 240,250 280,290 296,330', '#ece4d4', { dark: '#b3aabb', line: '#6f6679', sh: [-26, -10], in: ink('70,330 84,290 110,262', '#8f8798', 7) })
  + form(rib('158,250 156,214 160,180', [44, 38, 36], 0), '#b08f96', { dark: lo('#b08f96', .2), sh: [-5, 0], line: '#6f5f72' }) + form(rib('108,222 142,266 190,330', [24, 28, 28], 0), '#f4f0ea', { dark: '#bdb6c6', line: '#7f768a', sh: [-6, -6] }) + form(rib('206,224 184,258 152,290', [24, 26, 22], 0), '#d9d3dc', { dark: '#a9a1b4', line: '#7f768a', sh: [-5, -5] })
  + at(scholarHead(m === 'wow' ? 'hurt' : m === 'sad' ? 'angry' : 'calm'), ...({ wow: [166, 146, 1.34, 13], sad: [144, 168, 1.44, -9] }[m] ?? [152, 158, 1.34, -4]), -1);
/** Guardians are cropped from their own big picture: [x, y, width] of the crop on the 1000 x 900 page. */
const crop = { w1: [290, 170, 440], w2: [230, 60, 400], w3: [110, 60, 440], w4: [20, 350, 440], w5: [70, 50, 380] }, calmCrop = { w1: [290, 170, 440], w2: [350, 30, 400], w3: [110, 50, 440], w4: [220, 100, 440], w5: [240, 10, 380] };
export const guard = (w, m) => { const [x, y, k] = (m === 'calm' ? calmCrop : crop)[w], z = 300 / k; return ground(...({ w1: ['#a9d3c8', '#f3e6b4'], w2: ['#3b4a80', '#e89a5c'], w3: ['#3a2858', '#a84a5c'], w4: ['#123c42', '#3f8a78'], w5: ['#7fc4e0', '#f4f0dc'] })[w]) + at(guardians[w](m), -x * z, -y * z, z); };
export const who = { mo, dot, jing, weaver, bai };
void hi; void line; void cumulus; void disc; void mist;
