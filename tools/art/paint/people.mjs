// Head-and-shoulders portraits, 300 x 300, each on its own painted ground. Also Jing and the Moon Weaver.
import { as, head } from './hero.mjs';
import { F, otterHead } from './otter.mjs';
import { C as MO, heads } from './mo.mjs';
import { scholarHead } from './scholar.mjs';
import { at, dryShape, form, hi, ink, line, lo, mix, paper, rib, shape } from './kit.mjs';
import { cumulus, disc, halo, mist, paint, sky, stars, streaks } from './land.mjs';
import { guardians } from './guardians.mjs';

export const jingPal = { hair: '#2f3340', hairL: '#5b6478', coat: '#c9ccd0', coatD: '#8f97a6', cream: '#fbf8f0', creamD: '#c9c8d4', skin: '#f2cdb0', skinD: '#cf9a86', red: '#7f8ba0', redD: '#5a657c', sash: '#6f7f94', clean: 1 };
export const weaverPal = { hair: '#b9b4d8', hairL: '#e6e2f6', coat: '#4a4a94', coatD: '#2e2c66', skin: '#ecc8b4', skinD: '#c08c92', cream: '#f4ead0', creamD: '#cdbfae', clean: 1 };
const ground = (a, b, x = '') => sky([[0, a], [1, b]], 300, 300) + x;
/** Shoulders in a crossed collar coat; (x,y) is the pit of the neck. */
const bust = (C, o = {}) => form('20,330 34,262 72,226 118,210 150,204 184,212 226,232 258,270 270,330', C.coat, { dark: C.coatD, sh: [-26, -12], in: ink('70,330 78,284 96,256', lo(C.coat, .45), 7) + ink('226,330 220,290 206,262', lo(C.coat, .45), 7) + (o.in ?? '') })
  + form(rib('138,246 132,214 142,180', [48, 42, 40], 0), C.skinD, { dark: lo(C.skinD, .18), sh: [-6, 0], line: '#8a4a3c' }) + form(rib('186,208 176,250 148,292', [24, 28, 26], 0), C.creamD, { dark: lo(C.creamD, .2), sh: [-5, -5] }) + form(rib('96,210 126,262 174,330', [26, 30, 30], 0), C.cream, { dark: C.creamD, sh: [-6, -6] });
const M = { idle: 'calm', happy: 'joy', wow: 'wide', sad: 'shut', sleepy: 'shut' };
// Mo: a different drawing of the head for each mood, and the wet sleeve hanging over the near shoulder.
const moHead = { idle: [heads.level, 138, 150, 1.5, -2], happy: [heads.laugh, 134, 156, 1.44, -6], wow: [() => heads.up({ open: 1, eye: { open: 1.12 } }), 134, 158, 1.48, -4], sad: [heads.down, 140, 150, 1.5, 8], sleepy: [() => heads.level({ shut: 1 }), 140, 158, 1.5, 13] };
export const mo = m => { const [h, x, y, k, r] = moHead[m], coat = { dark: MO.coatD, line: '#14323f' }; return ground('#8fcbd0', '#f6e2ae', paint(halo(70, 60, 200, '#fff6cf', .9) + streaks(4, 4, 0, 30, 300, 80, '#fff6dc', .6)))
  + paper('112,246 64,226 20,250 -40,226', 62, { face: MO.red, back: MO.redD, shade: mix(MO.red, MO.redD, .5), edgeC: '#571a22', turns: 1.3, phase: .4 })
  + form('92,330 96,262 118,232 160,222 206,230 246,254 268,290 276,330', MO.coat, { ...coat, sh: [-20, -12], in: form(rib('196,232 184,280 150,336', [22, 24, 22], 0), MO.cream, { dark: MO.creamD, sh: [-6, -5], ln: 1.4 }) + ink('236,270 232,300 240,330', MO.coatD, 8) })
  + form('128,232 92,226 54,250 26,290 8,340 120,340 128,290', MO.coat, { ...coat, sh: [-18, -12], in: ink('92,250 66,290 52,336', MO.coatD, 9) + dryShape('-10,306 40,316 90,300 130,320 130,360 -10,360', MO.ink) })
  + form(rib('98,226 130,256 176,254 214,224', [34, 48, 46, 32]), MO.red, { dark: MO.redD, line: '#571a22', sh: [-8, -16], in: ink('104,232 140,262 200,240', MO.redD, 7) }) + at(h(), x, y, k, r); };
const dotHead = { idle: -6, happy: -12, wow: -14, sad: 10, sleepy: 12, sly: 3, cross: 4 };
export const dot = m => ground('#bfe0c4', '#f3e3ae', paint(halo(220, 60, 190, '#fff8d6', .9))) + form('-10,340 6,262 34,206 74,166 140,160 190,196 212,260 222,340', F.fur, { dark: F.furD, line: '#351f20', sh: [-22, -22], in: form('118,170 196,176 232,260 236,350 150,350 138,260', F.cream, { dark: F.creamD, sh: [-14, -10], ln: 0 }) + ink('16,290 34,236 64,196', hi(F.fur, .2), 11) })
  + (m === 'wow' || m === 'happy' ? form(rib('214,340 232,300 254,280', [64, 52, 42]), F.fur, { dark: F.furD, flat: 1, sh: [-8, -8], in: dryShape('210,306 290,300 290,250 210,250', F.ink) }) : '') + at(otterHead(m), 130, 138, 1.5, dotHead[m]);
export const jing = m => as(jingPal, () => ground('#aebccb', '#e9e4da', paint(streaks(7, 6, 0, 20, 300, 200, '#f2f0ea', .5))) + bust(jingPal, { in: '' }) + form(rib('100,222 142,238 190,216', [22, 26, 22], .2), jingPal.cream, { dark: jingPal.creamD, sh: [-5, -7] })
  + at(head(m === 'idle' ? 'fierce' : M[m], { style: 'jing', iris: ['#3c4a5e', '#8fa3b8'], clean: 1 }), 142, 146, 1.66, m === 'sad' ? 7 : 1));
export const weaver = m => as(weaverPal, () => ground('#1e2a5e', '#6f78b8', stars(5, 40, 0, 300, 0, 200, '#fdf2cf', 1.3) + paint(halo(214, 84, 150, '#fbeec0', .55)))
  + form('0,330 18,270 54,232 100,214 150,210 204,216 244,238 282,284 300,330', weaverPal.coat, { dark: weaverPal.coatD, sh: [-24, -14], in: stars(8, 30, 20, 290, 220, 300, '#f6e0a0', 1.2) }) + form(rib('138,246 134,214 144,180', [46, 40, 38], 0), weaverPal.skinD, { dark: lo(weaverPal.skinD, .2), sh: [-5, 0] })
  + form(rib('70,224 124,266 196,262 232,222', [30, 42, 42, 28]), '#8d8cd0', { dark: '#5d5aa4', sh: [-8, -14], in: ink('80,230 136,272 212,246', '#5d5aa4', 7) }) + at(head(m === 'idle' ? 'calm' : M[m], { style: 'weaver', iris: ['#33306a', '#8d8cd0'], clean: 1 }), 146, 150, 1.52, 5));
export const bai = m => ground('#7f8ea6', '#d9d4cf', paint(streaks(3, 7, 0, 10, 300, 260, '#f0ebe2', .45))) + form('10,330 30,272 78,238 130,222 186,226 240,250 280,290 296,330', '#ece4d4', { dark: '#b3aabb', line: '#6f6679', sh: [-26, -10], in: ink('70,330 84,290 110,262', '#8f8798', 7) })
  + form(rib('158,250 156,214 160,180', [44, 38, 36], 0), '#b9a9b4', { dark: lo('#b9a9b4', .2), sh: [-5, 0], line: '#6f5f72' }) + form(rib('108,222 142,266 190,330', [24, 28, 28], 0), '#f4f0ea', { dark: '#bdb6c6', line: '#7f768a', sh: [-6, -6] }) + form(rib('206,224 184,258 152,290', [24, 26, 22], 0), '#d9d3dc', { dark: '#a9a1b4', line: '#7f768a', sh: [-5, -5] })
  + at(scholarHead(m === 'wow' ? 'hurt' : m === 'sad' ? 'angry' : 'calm'), 156, 150, 1.34, 3, -1);
/** Guardians are cropped from their own big picture: [x, y, width] of the crop on the 1000 x 900 page. */
const crop = { w1: [290, 170, 440], w2: [280, 30, 440], w3: [300, 110, 440], w4: [250, 210, 440], w5: [270, 20, 400] };
export const guard = (w, m) => { const [x, y, k] = crop[w], z = 300 / k; return ground(...({ w1: ['#a9d3c8', '#f3e6b4'], w2: ['#3b4a80', '#e89a5c'], w3: ['#3a2858', '#a84a5c'], w4: ['#123c42', '#3f8a78'], w5: ['#7fc4e0', '#f4f0dc'] })[w]) + at(guardians[w](m), -x * z, -y * z, z); };
export const who = { mo, dot, jing, weaver, bai };
void hi; void line; void cumulus; void disc; void mist;
