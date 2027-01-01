// Puzzle tiles: solid matte charms of painted wood with the character cut into them. Silhouette and colour both differ between tiles.
// Rendered as an SVG data image, so the browser paints each picture once and a full board stays cheap to animate.
import { blob, box, glyphPath, hasGlyph, hash, hi, inkOf, leaf as leafBase, lo, medians, mix, oval, puffs, ribbon } from './kit';

type Shape = (c: string) => string;
/** One matte piece: thickness below, a flat face, one shade shape on the side away from the light, one thin lit edge. */
function B(s: string, c: string, x = ''): string {
  const d = blob(s), k = hash(d + c);
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" transform="translate(2 11)" fill="${lo(c, .5)}" stroke="${lo(c, .5)}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="${c}" stroke="${lo(c, .46)}" stroke-width="5" stroke-linejoin="round"/>`
    + `<g clip-path="url(#${k})"><path d="M-300-300H500V500H-300Z${d}" transform="translate(-13 -11)" fill-rule="evenodd" fill="${lo(c, .17)}"/><path d="M-300-300H500V500H-300Z${d}" transform="translate(6 7)" fill-rule="evenodd" fill="${hi(c, .36)}"/>${x}</g>`;
}
const leaf = (x: number, y: number, l: number, deg: number, c: string) => leafBase(x, y, l, deg, c, .7, 5);
const ears = (c: string, l: string, r: string) => B(l, c) + B(r, c);
const round = box(16, 14, 168, 172, 74, 4), squir = box(16, 16, 168, 168, 46, 5), tall = box(20, 10, 160, 180, 66, 4);
const spokes = (n: number, r0: number, r1: number, off = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (off + i * 180 / n) * Math.PI / 180, r = i % 2 ? r0 : r1; return `${Math.round(100 + Math.cos(a) * r)},${Math.round(101 + Math.sin(a) * r)}`; }).join(' ');

const shapes = {
  round: c => B(round, c),
  square: c => B(squir, c),
  egg: c => B('100,6 142,24 174,72 184,122 160,172 100,190 40,172 16,122 26,72 58,24', c),
  sun: c => B(spokes(11, 82, 98), mix(c, '#ff7a1c', .5)) + B(oval(100, 101, 79), c),
  star: c => B(spokes(5, 84, 104), c),
  flower: c => B(puffs(100, 102, 84, 84, 6, .26, 2), c),
  puff: c => B(puffs(100, 100, 92, 88, 10, .17, 4), c),
  cloud: c => B('26,182 8,160 12,130 26,116! 18,84 36,60 58,58! 66,22 106,8 136,26 146,50! 176,54 190,82 180,112! 196,132 192,166 170,184 100,188', c),
  drop: c => B('104,2! 118,28 156,62 180,104 178,148 148,182 100,190 52,182 22,148 20,104 46,62 84,30', c),
  flame: c => B('118,2! 126,34 152,48 160,24! 184,66 190,120 174,164 136,188 96,190 50,184 18,154 12,110 24,70 34,42! 50,62 66,58 84,34', c),
  peak: c => B('100,4 126,26 146,58 176,104 192,160 176,184 100,190 24,184 8,160 24,104 54,58 74,26', c),
  hills: c => B('14,182 8,124 20,74 40,58 60,72! 68,26 100,6 132,26 140,72! 160,58 180,74 192,124 186,182 100,190', c),
  leafy: c => leaf(100, 30, 42, -140, '#7fa850') + leaf(100, 30, 42, -40, '#98ba5e') + B('100,24 148,32 180,68 186,120 164,170 100,190 36,170 14,120 20,68 52,32', c),
  gem: c => B('62,10! 138,10! 188,62! 184,128! 140,186! 60,186! 16,128! 12,62!', c),
  shield: c => B('100,8 140,20 184,18! 188,80 172,140 100,194! 28,140 12,80 16,18! 60,20', c),
  heart: c => B('100,34! 122,10 166,10 192,48 184,104 150,152 100,192! 50,152 16,104 8,48 34,10 78,10', c),
  bell: c => B('100,8 142,20 166,60 172,120 192,164! 186,186 100,190 14,186 8,164! 28,120 34,60 58,20', c),
  house: c => B('100,2! 150,36 198,82! 178,92! 180,168 166,188 100,190 34,188 20,168 22,92! 2,82! 50,36', c),
  gate: c => B('2,26! 44,20 100,14 156,20 198,26! 190,58! 184,60! 184,176 170,190 100,190 30,190 16,176 16,60! 10,58!', c),
  cat: c => B('14,8! 60,28 100,24 140,28 186,8! 192,68 192,124 168,172 100,190 32,172 8,124 8,68', c),
  dog: c => B('100,18 142,24 176,58 184,112 164,168 100,190 36,168 16,112 24,58 58,24', c) + ears(lo(c, .28), '40,20 14,26 0,70 4,112 20,116 30,84 44,50', '160,20 186,26 200,70 196,112 180,116 170,84 156,50'),
  horse: c => ears(c, '44,42 38,8 54,0! 72,22 80,40', '156,42 162,8 146,0! 128,22 120,40') + B('100,20 146,28 174,62 182,120 162,172 100,190 38,172 18,120 26,62 54,28', c),
  ram: c => B(puffs(100, 104, 84, 84, 9, .2, 6), c) + ears('#d9a35c', ribbon('54,30 28,26 14,52 24,78 40,70', 20, 24, 20, 12), ribbon('146,30 172,26 186,52 176,78 160,70', 20, 24, 20, 12)),
  pig: c => ears(c, '30,58 20,14! 52,16 78,30', '170,58 180,14! 148,16 122,30') + B(box(14, 24, 172, 164, 72, 3), c),
  bird: c => B('122,6! 118,24 156,42 176,80 198,92! 180,112 170,164 110,190 50,182 6,186! 22,150 16,100 32,48 78,22', c),
  fish: c => B('36,40! 62,26 100,8 138,26 164,40! 190,70 188,112 160,154 182,192! 100,180 18,192! 40,154 12,112 10,70', c),
  hand: c => B('20,92 18,46 32,34 46,46! 48,14 64,8 78,20! 88,4 108,2 118,20! 134,8 150,16 154,48! 172,44 184,58 180,120 164,168 104,192 40,170', c),
  eye: c => B('2,96! 40,44 100,18 160,44 198,96! 172,152 100,186 28,152', c),
  pot: c => ears(c, '26,70 2,72 2,112 28,112', '174,70 198,72 198,112 172,112') + B('28,26 100,14 172,26 178,92 164,164 100,190 36,164 22,92', c),
  cap: c => B('100,6 156,24 196,84 188,112 160,120! 158,168 140,188 100,190 60,188 42,168 40,120! 12,112 4,84 44,24', c),
  crescent: c => B('18,10! 62,8 130,8 178,46 192,104 174,162 120,190 62,192 14,180! 26,148 30,100 28,52', c),
  scroll: c => B('12,34 24,10 54,18 100,12 146,18 176,10 188,34 180,64 182,138 190,168 176,190 146,182 100,188 54,182 24,190 10,168 18,138 20,64', c),
  banner: c => B('18,14! 100,20 182,14! 176,100 184,188! 140,172 100,190 60,172 16,188! 24,100', c),
} satisfies Record<string, Shape>;
type ShapeName = keyof typeof shapes;

/** id -> silhouette, body colour. Neighbours on a board never share both, and rarely share either. */
const looks: Record<string, [ShapeName, string]> = {
  日: ['sun', '#ffc53d'], 月: ['crescent', '#8e9df0'], 山: ['hills', '#2fa38b'], 水: ['drop', '#3aa5ea'], 人: ['cap', '#c9814b'], 口: ['square', '#ff6f61'],
  大: ['star', '#9a78e6'], 小: ['leafy', '#f4a3bd'], 火: ['flame', '#f0522d'], 木: ['puff', '#62b244'], 林: ['puff', '#2f8a4e'], 明: ['sun', '#ffe27a'],
  我: ['shield', '#4f78c9'], 你: ['bell', '#f09a3a'], 好: ['flower', '#ff86a8'], 女: ['flower', '#ee5c8d'], 子: ['egg', '#76d0b0'], 妈: ['flower', '#d873c4'], 爸: ['shield', '#3f8f9e'],
  是: ['banner', '#e9b23c'], 不: ['gem', '#8b93a8'], 很: ['scroll', '#c98a52'], 家: ['house', '#e77a45'], 们: ['cloud', '#7fc0e8'],
  一: ['scroll', '#f0b53a'], 二: ['scroll', '#5cb8c9'], 三: ['scroll', '#b078d6'], 两: ['gate', '#6f9fb8'], 个: ['cap', '#8fb34a'], 吃: ['pot', '#f27d4e'], 喝: ['pot', '#47a8cf'], 米: ['puff', '#f3dca0'], 茶: ['pot', '#7daa3e'],
  鱼: ['fish', '#ff9142'], 有: ['crescent', '#cf9a4a'], 要: ['bell', '#d9608a'], 吗: ['horse', '#f0a552'],
  马: ['horse', '#b06a3c'], 羊: ['ram', '#f6ecd6'], 鸟: ['bird', '#45b6d8'], 狗: ['dog', '#dba05c'], 手: ['hand', '#ffb48a'], 目: ['eye', '#39b3a6'], 耳: ['crescent', '#f29a86'], 心: ['heart', '#ec4561'],
  猫: ['cat', '#8d93a6'], 只: ['bird', '#a3c14c'], 爱: ['heart', '#ff7fa0'], 看: ['eye', '#7c86dd'],
  门: ['gate', '#dfa52c'], 车: ['square', '#4a90c9'], 上: ['peak', '#f2a63a'], 下: ['drop', '#5f6fc4'], 来: ['leafy', '#e0b04a'], 去: ['shield', '#54ab82'], 在: ['leafy', '#9a8f4c'], 中: ['banner', '#d8523f'],
  国: ['gem', '#3f9c6e'], 学: ['house', '#5b86d8'], 文: ['scroll', '#6b6f9a'], 回: ['round', '#5cc0c0'],
  今: ['house', '#a06fc9'], 天: ['cloud', '#58aef0'], 年: ['banner', '#c79a3c'], 生: ['leafy', '#67bd5a'], 雨: ['cloud', '#6c8cc4'], 雪: ['gem', '#a7dff2'], 风: ['bell', '#6fc9b8'], 的: ['round', '#d3d7e6'],
  了: ['egg', '#f2b65c'], 会: ['cloud', '#f0a9c0'], 想: ['heart', '#9d7fdc'], 和: ['flower', '#7cc46a'],
  亻: ['cap', '#f0a13c'], 父: ['shield', '#4a6fa8'], 巴: ['crescent', '#9cc43e'], 宀: ['house', '#d96b4a'], 豕: ['pig', '#f59fae'], 尔: ['bell', '#a98be0'], 乞: ['scroll', '#9a72cf'], 八: ['peak', '#57bcd6'],
  囗: ['square', '#7f93a8'], 玉: ['gem', '#3fb886'], 相: ['eye', '#5aa860'], 禾: ['leafy', '#e8bd3f'], 云: ['cloud', '#e6eef8'], 白: ['round', '#f8f3e4'], 勺: ['drop', '#c0885a'], 彐: ['banner', '#7fd0ea'],
  彳: ['cap', '#6fae9a'], 艮: ['peak', '#a87ab8'], 犭: ['cat', '#ee9440'], 句: ['dog', '#8a7fd0'], 苗: ['leafy', '#4fae6c'], 氵: ['drop', '#56c3ee'],
};
const shapeNames = Object.keys(shapes) as ShapeName[];
const spare = ['#e88a5a', '#5aa9d6', '#8fbf4f', '#c77fc9', '#e3b442', '#5fb8a0'];
/** Poster paint, not candy: every colour is pulled a little toward ochre. */
const matte = (c: string) => mix(c, '#a88a52', .15);
export const lookOf = (id: string): [ShapeName, string] => {
  if (looks[id]) return [looks[id][0], matte(looks[id][1])];
  const h = parseInt(hash(id).slice(1), 36); return [shapeNames[h % shapeNames.length], matte(spare[h % spare.length])];
};
const lum = (c: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b; };

/** Character centred on its own ink and grown to fill the space, so thin radicals like 亻 stay readable. */
function emblem(id: string, cx: number, cy: number, size: number, fill: string, edge: string): string {
  const m = medians(id).flat(), X = m.filter((_, i) => !(i % 2)), Y = m.filter((_, i) => i % 2);
  if (!m.length) return '';
  const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const k = Math.min(size / (Math.max(x1 - x0, y1 - y0) + 36), .34), n = medians(id).length;
  const p = `<path d="${glyphPath(id)}"`, bold = n > 9 ? 8 : n > 6 ? 13 : 20;
  return `<g transform="translate(${cx} ${cy}) scale(${k.toFixed(3)}) translate(${-(x0 + x1) / 2} ${-(y0 + y1) / 2})" stroke-linejoin="round">`
    + `${p} transform="translate(9 13)" fill="${edge}" stroke="${edge}" stroke-width="${bold + 10}"/>${p} fill="${fill}" stroke="${fill}" stroke-width="${bold}"/></g>`;
}
const cache = new Map<string, string>();
export function tileSvg(id: string): string {
  let s = cache.get(id); if (s) return s;
  const [shape, c] = lookOf(id), pale = lum(c) > 186, ink = inkOf(c);
  const em = pale ? emblem(id, 100, 103, 138, mix(ink, '#1a1420', .5), hi(c, .6)) : emblem(id, 100, 103, 138, '#fffaf0', lo(c, .6));
  s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -3 210 210">${shapes[shape](c)}${em}</svg>`;
  cache.set(id, s); return s;
}
const uris = new Map<string, string>();
export const tileUri = (id: string) => { let u = uris.get(id); if (!u) uris.set(id, u = 'data:image/svg+xml,' + encodeURIComponent(tileSvg(id))); return u; };
export const hasTile = (id: string) => id in looks && hasGlyph(id);
export const tileColor = (id: string) => lookOf(id)[1];
