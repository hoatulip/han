// Head-and-shoulders portraits, 300 x 300, each on its own painted ground. Also Jing and the Moon Weaver.
import { as, head, pal } from './hero.mjs';
import { otterHead } from './otter.mjs';
import { scholarHead } from './scholar.mjs';
import { at, form, hi, ink, line, lo, rib, shape } from './kit.mjs';
import { cumulus, disc, halo, mist, paint, sky, stars, streaks } from './land.mjs';
import { guardians } from './guardians.mjs';

export const jingPal = { hair: '#2f3340', hairL: '#5b6478', coat: '#c9ccd0', coatD: '#8f97a6', cream: '#fbf8f0', creamD: '#c9c8d4', skin: '#f2cdb0', skinD: '#cf9a86', red: '#7f8ba0', redD: '#5a657c', sash: '#6f7f94', clean: 1 };
export const weaverPal = { hair: '#b9b4d8', hairL: '#e6e2f6', coat: '#4a4a94', coatD: '#2e2c66', skin: '#ecc8b4', skinD: '#c08c92', cream: '#f4ead0', creamD: '#cdbfae', clean: 1 };
const ground = (a, b, x = '') => sky([[0, a], [1, b]], 300, 300) + x;
/** Shoulders in a crossed collar coat; (x,y) is the pit of the neck. */
const bust = (C, o = {}) => form('20,330 34,262 72,226 118,210 150,204 184,212 226,232 258,270 270,330', C.coat, { dark: C.coatD, sh: [-26, -12], in: ink('70,330 78,284 96,256', lo(C.coat, .45), 7) + ink('226,330 220,290 206,262', lo(C.coat, .45), 7) + (o.in ?? '') })
  + form(rib('138,246 132,214 142,180', [48, 42, 40], 0), C.skinD, { dark: lo(C.skinD, .18), sh: [-6, 0], line: '#8a4a3c' }) + form(rib('186,208 176,250 148,292', [24, 28, 26], 0), C.creamD, { dark: lo(C.creamD, .2), sh: [-5, -5] }) + form(rib('96,210 126,262 174,330', [26, 30, 30], 0), C.cream, { dark: C.creamD, sh: [-6, -6] });
const M = { idle: 'calm', happy: 'joy', wow: 'wide', sad: 'shut', sleepy: 'shut' };
export const mo = m => ground('#8fcbd0', '#f6e2ae', paint(halo(70, 60, 200, '#fff6cf', .9) + streaks(4, 4, 0, 30, 300, 80, '#fff6dc', .6))) + form(rib('90,236 50,226 10,246 -40,232', [40, 54, 52, 30], 0), pal.red, { dark: pal.redD, sh: [-4, -16] }) + bust(pal)
  + form(rib('84,232 120,262 168,258 212,226', [34, 48, 46, 32]), pal.red, { dark: pal.redD, sh: [-8, -16], in: ink('94,236 134,266 196,244', pal.redD, 7) }) + at(head(M[m], { wind: 6 }), 142, 142, 1.72, m === 'sad' ? 6 : -2);
export const dot = m => ground('#bfe0c4', '#f3e3ae', paint(halo(220, 60, 190, '#fff8d6', .9))) + form('40,330 52,262 96,224 150,216 204,228 240,268 250,330', '#96613f', { dark: '#64402f', line: '#3f2626', sh: [-20, -12], in: shape('110,210 200,216 222,330 120,330', '#f2dfba') + shape('188,216 222,240 224,330 196,330', '#d4b58a') })
  + form(rib('80,232 140,258 212,238', [17, 20, 17]), pal.red, { dark: pal.redD, sh: [-3, -6] }) + form('138,256 152,240 166,256 152,274', '#5fb89a', { dark: '#2f7f70', sh: [-5, -6] }) + at(otterHead(m), 142, 148, 2.05, m === 'sad' ? 8 : -3);
export const jing = m => as(jingPal, () => ground('#aebccb', '#e9e4da', paint(streaks(7, 6, 0, 20, 300, 200, '#f2f0ea', .5))) + bust(jingPal, { in: '' }) + form(rib('100,222 142,238 190,216', [22, 26, 22], .2), jingPal.cream, { dark: jingPal.creamD, sh: [-5, -7] })
  + at(head(m === 'idle' ? 'fierce' : M[m], { style: 'jing', iris: ['#3c4a5e', '#8fa3b8'], clean: 1 }), 142, 146, 1.66, m === 'sad' ? 7 : 1));
export const weaver = m => as(weaverPal, () => ground('#1e2a5e', '#6f78b8', stars(5, 40, 0, 300, 0, 200, '#fdf2cf', 1.3) + paint(halo(214, 84, 150, '#fbeec0', .55)))
  + form('0,330 18,270 54,232 100,214 150,210 204,216 244,238 282,284 300,330', weaverPal.coat, { dark: weaverPal.coatD, sh: [-24, -14], in: stars(8, 30, 20, 290, 220, 300, '#f6e0a0', 1.2) }) + form(rib('138,246 134,214 144,180', [46, 40, 38], 0), weaverPal.skinD, { dark: lo(weaverPal.skinD, .2), sh: [-5, 0] })
  + form(rib('70,224 124,266 196,262 232,222', [30, 42, 42, 28]), '#8d8cd0', { dark: '#5d5aa4', sh: [-8, -14], in: ink('80,230 136,272 212,246', '#5d5aa4', 7) }) + at(head(m === 'idle' ? 'calm' : M[m], { style: 'weaver', iris: ['#33306a', '#8d8cd0'], clean: 1 }), 146, 150, 1.52, 5));
export const bai = m => ground('#7f8ea6', '#d9d4cf', paint(streaks(3, 7, 0, 10, 300, 260, '#f0ebe2', .45))) + form('10,330 30,272 78,238 130,222 186,226 240,250 280,290 296,330', '#ece4d4', { dark: '#b3aabb', line: '#6f6679', sh: [-26, -10], in: ink('70,330 84,290 110,262', '#8f8798', 7) })
  + form(rib('158,250 156,214 160,180', [44, 38, 36], 0), '#b9a9b4', { dark: lo('#b9a9b4', .2), sh: [-5, 0], line: '#6f5f72' }) + form(rib('108,222 142,266 190,330', [24, 28, 28], 0), '#f4f0ea', { dark: '#bdb6c6', line: '#7f768a', sh: [-6, -6] }) + form(rib('206,224 184,258 152,290', [24, 26, 22], 0), '#d9d3dc', { dark: '#a9a1b4', line: '#7f768a', sh: [-5, -5] })
  + at(scholarHead(m === 'wow' ? 'hurt' : m === 'sad' ? 'angry' : 'calm'), 156, 150, 1.34, 3, -1);
/** Guardians are cropped from their own big picture: [x, y, width] of the crop on the 1000 x 900 page. */
const crop = { w1: [290, 170, 440], w2: [300, 130, 400], w3: [300, 110, 440], w4: [250, 210, 440], w5: [270, 20, 400] };
export const guard = (w, m) => { const [x, y, k] = crop[w], z = 300 / k; return ground(...({ w1: ['#a9d3c8', '#f3e6b4'], w2: ['#3b4a80', '#e89a5c'], w3: ['#3a2858', '#a84a5c'], w4: ['#123c42', '#3f8a78'], w5: ['#7fc4e0', '#f4f0dc'] })[w]) + at(guardians[w](m), -x * z, -y * z, z); };
export const who = { mo, dot, jing, weaver, bai };
void hi; void line; void cumulus; void disc; void mist;
