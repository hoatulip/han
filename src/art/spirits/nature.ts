// World 1: nature. Each body traces its character.
import { anim, at, blob, body, box, face, glow, ground, hi, leaf, lo, mark, mix, oval, puffs, ribbon, spark, stand, stroke, tuft } from '../kit';
import type { Draw } from './types';

const sun = '#ffb73a', moon = '#ffe49a', rock = '#6fa7a0', water = '#4fb4de', fire = '#ff7a3a', bark = '#a8703f', green = '#74b04a';

const ri: Draw = m => {
  const rays = [[100, 24, -90], [142, 32, -56], [162, 62, -20], [165, 102, 4], [158, 142, 32], [58, 32, -124], [38, 62, -160], [35, 102, 176], [42, 142, 148]]
    .map(([x, y, a], i) => leaf(x - Math.cos(a * Math.PI / 180) * 5, y - Math.sin(a * Math.PI / 180) * 5, i % 2 ? 17 : 21, a, i % 2 ? '#ffcf58' : '#ff9a3c', .78, 3)).join('');
  const frame = '#e8761e';
  return ground(100, 184, 48) + glow(100, 98, 98, 98, '#ffe28a', .75) + anim('sp-spin', rays, 100, 98)
    + body(box(54, 34, 92, 134, 32, 3), frame, { light: '#ff9d3f', dark: '#cf5a1b', line: 4.6 })
    + body(box(68, 49, 64, 46, 20, 1), sun, { light: '#fff0a8', dark: '#ffb02e', line: 0, rim: 0, shade: 4 })
    + body(box(68, 109, 64, 45, 20, 1), sun, { light: '#ffe78f', dark: '#ff9f2c', line: 0, rim: 0, shade: 4 })
    + face(100, 74, 1, m, { gap: 15 })
    + mark(ribbon('76,122 84,118 94,119', 1, 4, 1), '#fff8d6', .8) + spark(118, 136, 6, '#fff6c9', .9);
};
const yue: Draw = m => {
  const bar = (y: number, x0: number) => body(ribbon(`${x0},${y + 3} ${x0 + 16},${y - 2} ${112},${y + 2} ${132},${y - 2}`, 8, 14, 12, 8), '#fffdf0', { dark: '#cfd6f2', line: 3, ink: '#8a7a9a', dabs: 0, shade: 3 });
  return ground(92, 184, 50) + glow(100, 92, 96, 96, '#fff2b8', .6)
    + bar(106, 78) + bar(135, 72)
    + body('22,178! 44,154 55,126 57,94 60,58 80,28 112,18 142,30 160,62 163,104 156,142 142,168 116,180! 124,160 127,132 125,104 119,86 106,80 94,84 87,98 83,124 68,154 46,172', moon, { light: '#fffce6', dark: '#f0b04e', in: mark(oval(145, 106, 5, 7), '#eebf6a', .5) + mark(oval(142, 132, 3, 4), '#eebf6a', .5) + mark(oval(70, 108, 3, 5), '#eebf6a', .45) })
    + face(109, 53, 1.06, m, { gap: 16 })
    + anim('sp-sway', stroke('158,40 170,48 172,60', '#b98d4a', 1.8) + spark(172, 69, 10, '#ffd35c'), 158, 40) + spark(40, 46, 7, '#fff3b0') + spark(28, 90, 4, '#fff3b0', .8);
};
const shan: Draw = m => {
  const peak = body('30,168 29,128 34,98 48,84 61,96 66,128 72,140 78,116 80,66 88,34 99,24 111,34 119,66 121,116 127,138 134,116 138,86 152,72 167,86 171,122 171,168 150,174 100,176 50,174', rock, {
    light: '#a9d6bd', dark: '#3f7388', dabs: 12,
    in: mark('74,24 126,24 122,58 114,50 108,60 99,50 91,61 84,52 78,62', '#fffdf2') + mark('26,80 68,80 66,106 57,100 48,110 40,101 30,110', '#a7d36b', .95) + mark('134,70 172,70 172,96 162,90 153,99 144,90 134,98', '#a7d36b', .95)
      + mark('24,158 60,150 100,158 140,150 178,158 178,182 24,182', '#8cc257', .95) + stroke('52,120 56,138', lo(rock, .5), 2.4, .4) + stroke('150,108 146,130', lo(rock, .5), 2.4, .4) });
  return ground(100, 180, 80) + peak + tuft(46, 160, 12, '#4f8f3e', 5) + tuft(156, 162, 11, '#4f8f3e', 5)
    + mark(puffs(26, 168, 20, 8, 7, .25, 3), '#ffffff', .85) + mark(puffs(176, 166, 17, 7, 7, .25, 5), '#ffffff', .85)
    + face(100, 92, 1, m, { gap: 11.5 }) + leaf(99, 26, 15, -62, '#8cc257', .6, 2.4) + leaf(99, 26, 12, -128, '#a7d36b', .6, 2.4);
};
const shui: Draw = m => {
  const o = { light: '#b5ecf7', dark: '#2f7fc8' };
  const arm = (d: string, foam: string) => body(d, water, { ...o, in: foam });
  const drop = (x: number, y: number, k: number, r = 0) => at(body('0,-9! 5,-1 5,5 0,8 -5,5 -5,-1', water, { ...o, line: 2.4, dabs: 0, rim: 1, shade: 2 }), x, y, k, r);
  return glow(100, 174, 86, 18, '#8fdcf2', .75) + ground(98, 186, 50, .2)
    + anim('sp-sway', arm('96,84 78,98 64,124 46,142 20,156! 34,138 44,118 48,104 36,98 24,86! 42,86 62,80 84,66', mark(ribbon('40,92 62,92 74,86', 1, 5, 1), '#f2fdff', .75) + mark(ribbon('58,112 48,130 34,146', 1, 4, 1), '#f2fdff', .5)), 90, 90)
    + anim('sp-sway2', arm('104,66 124,56 138,42 156,34! 152,54 140,74 130,86 142,108 160,126 188,138! 160,146 138,136 118,114 104,92', mark(ribbon('120,68 136,58 146,46', 1, 5, 1), '#f2fdff', .75) + mark(ribbon('134,110 146,124 162,134', 1, 4, 1), '#f2fdff', .5)), 108, 90)
    + body('101,12! 108,34 122,62 131,96 131,132 124,160 106,176 84,176 64,164 56,148! 68,156 78,152 74,126 74,98 82,64 94,36', water, { light: '#cdf5fb', dark: '#2a6fbe', in: mark(ribbon('97,40 90,62 84,86', 1, 8, 1), '#f6feff', .85) + stroke('92,150 99,157 110,154 114,144 108,138 102,142', '#eafaff', 3, .9) + mark(oval(84, 96, 2.6, 4), '#f6feff', .8) })
    + face(103, 106, 1.06, m, { gap: 13.5, blush: '#ff86a0' })
    + drop(168, 92, .7, 20) + drop(40, 62, .9, -20) + drop(176, 72, .45, 10) + drop(150, 166, .5);
};
/** Shared small folk: a round head over a cloak. */
const ren: Draw = m => {
  const c = '#5fa77a', o = { light: '#a9dba2', dark: '#33765f' };
  const boot = (s: string) => body(s, '#b0693a', { line: 3.6, dabs: 0 });
  return ground(100, 178, 86)
    + boot('150,152 166,146 184,150 196,160 192,170 168,172 152,168') + boot('50,152 34,146 16,150 4,160 8,170 32,172 48,168')
    + body('96,54 122,60 136,88 154,116 182,148 170,160 148,164 126,142 108,112 101,104 92,112 76,140 54,162 34,160 20,148 46,122 62,92 74,62', c, { ...o, dabs: 11, in: stroke('101,104 102,84', lo(c, .5), 2.4, .4) + stroke('28,142 46,154', '#ffe08a', 3, .9) + stroke('174,140 156,156', '#ffe08a', 3, .9) })
    + anim('sp-sway', body('118,80 136,82 152,92 166,90! 158,104 140,104 122,94', '#e8654a', { line: 3.4, dabs: 0 }), 118, 84)
    + body(ribbon('72,78 90,88 110,88 128,76', 9, 15, 15, 9), '#e8654a', { line: 3.4, dabs: 0 })
    + body(oval(99, 50, 33, 29), '#ffdcb8', { light: '#fff3dc', dark: '#f7bb92', dabs: 0, shade: 4 })
    + body('60,48 62,26 78,10 98,4 120,8 136,24 140,48 126,40 112,45 99,38 86,45 73,40', '#8cc257', { light: '#cdea90', dark: '#4d8f45', dabs: 6 })
    + leaf(99, 6, 19, -50, '#a7d36b', .62, 2.6) + face(99, 59, 1, m, { gap: 14.5 });
};
const kou: Draw = m => {
  const c = '#ff8d7a', deep = '#cf3f3c';
  return ground(100, 182, 60)
    + body(oval(70, 42, 20, 21), c, { light: '#ffc2a8', dark: '#e8604f' }) + body(oval(130, 42, 20, 21), c, { light: '#ffc2a8', dark: '#e8604f' })
    + body(box(32, 42, 136, 134, 42, 4), c, { light: '#ffc9ae', dark: '#e25a50', dabs: 9 })
    + body(box(56, 66, 88, 88, 20, 2), deep, { light: '#e8564a', dark: '#a82a34', line: 3.4 })
    + body(box(70, 80, 60, 60, 11, 1), '#5e1c2e', { light: '#3f1122', dark: '#7a2438', line: 0, rim: 0, dabs: 0, in: mark('66,150 72,124 88,116 100,121 112,116 128,124 134,150', '#ff8f94') + mark('84,78 84,90 94,90 95,78', '#fffaf0') + mark('105,78 106,90 116,90 116,78', '#fffaf0') })
    + face(100, 42, 1.02, m === 'happy' ? 'happy' : m, { gap: 29, noMouth: true, noBlush: true })
    + mark(oval(45, 92, 6, 4), '#ee4e45', .55) + mark(oval(155, 92, 6, 4), '#ee4e45', .55);
};
const da: Draw = m => {
  const c = '#8f83dd', o = { light: '#cbbcf7', dark: '#5a51ac' };
  return ground(100, 178, 84)
    + body(ribbon('96,84 84,116 66,142 34,162', 38, 44, 36, 24), c, o) + body(ribbon('98,84 116,118 142,142 176,160', 38, 44, 36, 24), c, o)
    + body(ribbon('20,92 52,92 98,84 146,80 180,78', 21, 27, 36, 27, 21), c, { ...o, dabs: 9 })
    + mark('76,104 98,98 120,104 112,128 98,112 84,128', '#8f83dd')
    + body(oval(96, 52, 37, 34), c, { ...o, light: '#d9ccff', in: mark(oval(96, 66, 25, 19), '#f6e9ff', .55) })
    + tuft(94, 24, 15, '#ffd35c', 5, 1.3) + face(96, 56, 1.1, m, { gap: 15 })
    + mark(oval(98, 104, 7, 6), '#ffd35c', .95) + spark(182, 52, 6, '#ffe89a') + spark(16, 66, 5, '#ffe89a');
};
const xiao: Draw = m => {
  const pea = (x: number, y: number, k: number, r: number, mm: typeof m) => at(body('0,-26! 9,-10 13,6 9,19 0,23 -9,19 -13,6 -9,-10', '#f79ab4', { light: '#ffd9dc', dark: '#d85f8b', line: 3.8, dabs: 0, shade: 4 }) + face(0, 5, .56, mm, { gap: 11, noBlush: false, blush: '#e0415f' }), x, y, k, r);
  return ground(100, 180, 54)
    + body('104,46 114,58 117,84 116,118 114,148 108,166 94,170 76,158! 90,157 96,146 92,118 90,84 94,58', '#8ed081', { light: '#d6f3a4', dark: '#4b9a5f' })
    + anim('sp-sway', leaf(104, 46, 30, -140, '#a7dc6c', .62) + leaf(104, 46, 34, -38, '#8ccf62', .62), 104, 46)
    + face(104, 86, .9, m, { gap: 10.5 }) + pea(50, 106, 1, 24, m === 'sad' ? 'sad' : 'happy') + pea(154, 102, 1, -24, m === 'sad' ? 'sad' : 'idle');
};
const huo: Draw = m => {
  const side = (s: string) => body(s, '#ff9a3c', { light: '#ffe17a', dark: '#f2603a' });
  return ground(100, 180, 74) + glow(100, 104, 100, 96, '#ffb45c', .6)
    + anim('sp-flick', side('44,60! 60,74 68,92 62,108 48,108 40,94 46,82'), 56, 104) + anim('sp-flick2', side('152,48! 150,72 142,92 128,100 120,90 126,74 142,64'), 130, 96)
    + body('96,10! 108,34 124,52 128,78 126,96 138,122 158,142 184,158 172,172 148,168 122,152 101,132 82,154 58,170 34,172 24,160 48,144 64,122 74,98 70,76 76,54 90,38', fire, { light: '#ffc14a', dark: '#dc3d2e',
      in: mark('98,44! 108,62 114,82 114,104 126,126 142,144 130,148 112,134 101,118 88,136 70,150 60,148 76,128 86,104 84,82 90,64', '#ffe27a', .95) + mark('99,74 106,90 106,106 99,112 92,106 92,90', '#fffbd6', .8) })
    + face(99, 92, 1, m, { gap: 13 }) + mark(oval(30, 46, 3, 4), '#ffb94a') + mark(oval(168, 30, 3.4, 4.6), '#ffb94a') + mark(oval(176, 92, 2.4, 3), '#ff8a3c');
};
const mu: Draw = m => {
  const B = { light: '#d9a266', dark: '#744a35' };
  const crown = (x: number, y: number, rx: number, ry: number, c: string, s: number) => body(puffs(x, y, rx, ry, 9, .2, s), c, { light: '#c9e57e', dark: lo(c, .28), dabs: 8 });
  return ground(100, 180, 78)
    + body(ribbon('94,92 78,120 58,138 28,152', 20, 21, 17, 7), bark, B) + body(ribbon('106,92 122,118 146,134 180,146', 20, 21, 17, 7), bark, B)
    + body(ribbon('26,80 60,78 100,74 140,70 174,68', 13, 17, 22, 17, 13), bark, B)
    + crown(30, 72, 23, 19, green, 2) + crown(172, 62, 23, 19, '#86bd55', 4)
    + body('84,60 116,58 117,92 119,130 121,172 108,178 92,178 79,173 82,130 83,92', bark, { ...B, in: stroke('88,128 90,150 87,168', '#6b4331', 2.2, .5) + stroke('112,132 110,160', '#6b4331', 2.2, .5) + stroke('100,140 101,166', '#6b4331', 1.8, .35) })
    + anim('sp-sway', crown(98, 40, 43, 31, '#7ab84e', 7) + mark(puffs(84, 30, 15, 9, 7, .2, 3), '#d7ec8c', .55), 100, 70)
    + face(100, 100, .92, m, { gap: 12 }) + mark(oval(128, 46, 4.4), '#ff7c5c') + mark(oval(70, 50, 4), '#ff7c5c');
};
const lin: Draw = m => ground(100, 182, 92) + stand(mu(m), 57, 176, .56) + stand(mu(m), 143, 180, .62, true);
const ming: Draw = m => glow(100, 96, 104, 92, '#fff3b8', .8) + stand(ri(m), 54, 168, .62) + stand(yue(m), 146, 176, .74);

export const nature: Record<string, Draw> = { 日: ri, 月: yue, 山: shan, 水: shui, 人: ren, 口: kou, 大: da, 小: xiao, 火: huo, 木: mu, 林: lin, 明: ming };
void blob; void mix; void hi;
