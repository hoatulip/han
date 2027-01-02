// Puzzle pieces: river stones, seals, leaves and paper cuts, painted flat in the colours of the valley and of dusk.
// Two brush tones each, an uneven edge, no bevel and no shine. Colour, value and silhouette all differ on every board (tests/unit/art/pieces.test.ts).
// Rendered as an SVG data image, so the browser paints each picture once and a full board stays cheap to animate.
import { blob, glyphPath, hasGlyph, hash, lo, medians, mix, oval, puffs, rng } from './kit';

/** Eight pigments in all, each with the one ink that reads on both of its tones. */
export const pigments = {
  gold: '#f3c45e', paper: '#f9f0dc', seal: '#bb4a33', night: '#2f4a86', pine: '#234a3a', river: '#589fc8', grass: '#8aa84c', blossom: '#e6bcd6',
} as const;
export type Pigment = keyof typeof pigments;
const dark = new Set<Pigment>(['seal', 'night', 'pine']);
/** The second brush tone: the same pigment laid on twice, a little cooler. */
export const toneOf = (p: Pigment) => p === 'paper' ? '#e0d0b0' : lo(pigments[p], dark.has(p) ? .26 : p === 'river' ? .09 : .13);
export const glyphInk = (p: Pigment) => dark.has(p) ? '#fff8e8' : '#141c26';

/** Outlines on a 200 page, and the box the character may fill: centre x, centre y, width, height. Several outlines are several cut pieces. */
type Shape = { o: string[]; b: [number, number, number, number]; kind: 'stone' | 'seal' | 'leaf' | 'cut'; rot?: number };
const S = (kind: Shape['kind'], b: Shape['b'], ...o: string[]): Shape => ({ kind, b, o });
const ray = (a: number, r0: number, r1: number, w: number) => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), P = (r: number, v: number, e = '') => `${(100 + c * r - s * v).toFixed(1)},${(101 + s * r + c * v).toFixed(1)}${e}`; return [P(r0, -w, '!'), P(r1, -w * .45), P(r1 + 2, w * .5), P(r0, w, '!')].join(' '); };
export const shapes = {
  /* stones: plain, told apart by their outline alone */
  pebble: S('stone', [100,104,148,126], '6,108 16,50 74,18 138,20 188,58 196,114 168,170 98,186 30,170'),
  boulder: S('stone', [100,104,152,152], '22,24 78,10 150,14 186,34 192,104 184,172 122,190 44,186 12,160 8,82'),
  tablet: S('stone', [100,106,128,152], '22,190! 20,74 46,20 100,6 154,20 180,74 178,190! 100,195'),
  dome: S('stone', [100,116,154,124], '2,182! 6,96 42,34 100,16 158,34 194,96 198,182! 100,188'),
  basin: S('stone', [100,86,154,122], '2,18! 100,10 198,18! 194,104 156,166 100,184 44,166 6,104'),
  facet: S('stone', [100,101,134,134], '50,8! 150,6! 198,98! 152,194! 50,196! 2,104!'),
  kite: S('stone', [100,100,120,118], '100,-4! 152,40 204,98! 158,152 102,204! 46,156 -4,102! 42,44'),
  rise: S('stone', [100,128,134,118], '100,-2! 146,58 202,172 190,194 100,198 10,194 -2,172 54,60'),
  fall: S('stone', [100,72,134,118], '100,202! 146,142 202,28 190,6 100,2 10,6 -2,28 54,140'),
  slant: S('stone', [100,101,132,142], '38,6! 120,3 202,8! 184,100 164,194! 80,197 -2,192! 16,96'),
  heel: S('stone', [96,118,140,126], '10,70 40,38 88,44 118,10! 168,14 192,60 190,140 160,186 88,192 24,178 6,126'),
  /* sky and land */
  sun: S('cut', [100,101,112,122], oval(100, 101, 76), ...Array.from({ length: 10 }, (_, i) => ray(i * 36 - 90, 82, i % 2 ? 94 : 102, 13))),
  moon: S('cut', [76, 120, 96, 114], '132,2! 64,4 14,46 0,106 24,170 84,200 152,188 198,134! 202,112 160,114 130,88 114,50 116,18'),
  both: S('cut', [100,110,132,126], oval(100, 110, 84), ...[200, 232, 264, 296, 328].map(a => ray(a, 98, 110, 11))),
  ridge: S('cut', [100,134,142,110], '0,192! 4,120 38,48! 64,76 100,-2! 136,74 162,40! 194,118 200,192! 100,196'),
  drop: S('stone', [100,122,132,126], '108,-4! 124,36 172,82 190,132 168,180 102,201 34,182 10,132 28,82 82,36'),
  flame: S('cut', [98,126,126,118], '112,-2! 122,32 144,54 168,28! 194,86 194,148 154,192 94,201 36,188 4,142 8,80 30,38! 44,66 60,72 72,34'),
  cloud: S('cut', [100,116,150,110], '4,182! -4,140 16,102 24,98! 24,56 70,38 82,46! 102,8 156,14 166,60! 198,66 206,118 196,182! 100,188'),
  rain: S('cut', [100,82,144,118], '12,146! -4,104 16,66 26,64! 30,22 78,8 90,20! 114,-6 162,6 166,42! 200,48 206,100 190,146! 100,152', '38,158! 48,178 36,200 22,182', '104,160! 114,182 102,206 88,186', '168,158! 178,178 166,200 152,182'),
  snow: S('cut', [100,100,130,130], Array.from({ length: 24 }, (_, i) => { const a = (i * 15 - 90) * Math.PI / 180, r = [102, 84, 92, 84][i % 4]!; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}!`; }).join(' ')),
  sail: S('cut', [100,104,134,122], '-2,4! 70,24 140,16 202,-2! 192,60 200,120 204,184! 138,180 76,186 6,200! 16,140 10,70'),
  vault: S('cut', [100, 88, 140, 114], '-4,152! 0,76 40,16 100,-2 160,16 200,76 204,152! 176,146 172,196! 100,184 28,196! 24,146'),
  /* plants */
  tree: S('leaf', [100,86,142,126], '42,156 4,150 -4,110 12,82! -2,48 34,20 58,24! 78,-4 126,-2 142,22! 182,16 206,54 188,82! 208,112 192,152 158,156! 122,160 128,200! 72,200! 80,160'),
  grove: S('leaf', [100,86,152,122], '30,154! 2,146 0,98 14,82! 2,44 38,18 60,34! 76,18 92,22 102,40! 116,2 160,2 172,34! 204,48 200,92 190,100! 204,136 176,156 162,154! 164,196! 128,196! 132,156 70,156! 72,196! 34,196!'),
  leaf: S('leaf', [100,108,118,118], '188,0! 200,70 186,148 132,194 70,194! 30,202! 14,188! 24,166! 2,118 18,56 86,14'),
  sprout: S('leaf', [100,128,134,114], '96,58! 62,56 22,36 4,-2! 62,-6 92,14 102,38! 114,10 146,-6 198,0! 186,38 140,58 108,58! 168,70 202,122 192,176 140,199 60,199 8,176 -2,122 32,70'),
  grain: S('leaf', [100,106,114,128], '100,-4! 130,18 130,32! 164,30 172,60! 198,74 186,104! 206,126 180,146! 186,176 146,184! 124,204 100,194! 76,206 54,184! 14,176 20,146! -6,126 14,104! 2,74 28,60! 36,30 70,32! 70,18'),
  petals: S('cut', [100,102,124,124], puffs(100, 102, 92, 92, 5, .3, 2)),
  /* people and the body */
  robe: S('cut', [100,124,116,122], oval(100, 20, 24, 23), '52,48 100,42 148,48 176,86 196,190! 100,201 4,190! 24,86'),
  pair: S('cut', [100,126,140,114], oval(58, 20, 23, 22), oval(144, 20, 23, 22), '28,48 62,44 101,62! 140,44 172,48 196,96 202,190! 100,200 -2,190! 4,96'),
  bundle: S('cut', [100,128,118,118], oval(100, 22, 28, 26), '58,58 100,50 142,58 184,94 190,148 156,192 100,202 44,192 10,148 16,94'),
  hand: S('cut', [104,130,126,110], '-2,86! 18,66 38,94! 32,30 48,12 68,30! 70,4 88,-6 106,10! 112,-2 134,-2 142,20! 156,14 174,26 176,54 190,120 178,182 112,203 50,190'),
  eye: S('cut', [100,101,128,120], '-4,104! 42,38 100,16 158,38 204,104! 156,168 100,188 44,168'),
  ear: S('cut', [106,92,118,130], '56,10 116,-4 178,20 202,78 188,138 148,160! 140,192 100,206 66,182! 58,148 12,136! 8,64'),
  heart: S('cut', [100, 84, 128, 108], '100,24! 128,-2 184,2 206,54 188,126 100,204! 12,126 -6,54 16,2 72,-2'),
  paw: S('cut', [100,132,132,108], '100,64 158,80 200,130 186,184 134,190 100,199 66,190 14,184 0,130 42,80', oval(17, 64, 19, 25, -24), oval(67, 25, 22, 29, -8), oval(133, 25, 22, 29, 8), oval(183, 64, 19, 25, 24)),
  /* animals, paper cuts seen from the side */
  horse: S('cut', [92,116,122,108], '116,46! 128,16 138,-6! 158,10 200,38 196,62! 174,60 178,92 182,200! 146,200! 142,182 54,182 50,200! 12,200! 8,140! -2,168! -10,108 12,62 60,56'),
  ram: S('cut', [96,98,134,120], '14,62! 24,28 54,34! 72,8 102,26! 130,8 146,32! 172,16 194,34 190,58! 200,84 184,98! 190,136 164,144! 158,160 160,194! 132,194! 130,164 64,164 60,194! 32,194! 30,156! 4,142 10,110! 0,84'),
  bird: S('cut', [108,98,122,118], '-6,194! 10,130 24,68 70,24 100,22 116,-2 152,-6 180,16! 208,32! 184,46 194,104 160,168 94,190 44,176!'),
  fish: S('cut', [114,100,124,120], '-4,24! 28,46 42,56! 82,18 114,10 120,-8! 154,16 184,52 206,102! 180,156 134,184 126,204! 96,188 42,148! 26,158 -4,180! 10,102'),
  pig: S('cut', [88,100,138,114], '8,50 58,18 120,24 140,-4! 164,32 182,66! 206,68! 204,116! 184,124 168,160 168,198! 130,198! 126,180 56,180 52,198! 14,198! 14,160 -6,122!'),
  dog: S('cut', [100,118,130,112], '32,50! 18,62 -6,38 2,2! 46,4 76,16 124,16 154,4! 198,2 206,38 182,62 168,50! 198,110 190,172 144,201 56,201 10,172 2,110'),
  cat: S('cut', [100,116,136,112], '6,-6! 62,28 100,24 138,28 194,-6! 204,80 198,156 150,199 50,199 2,156 -4,80'),
  /* made things */
  seal: S('seal', [100,100,124,124], '6,10! 100,4 194,6! 200,100 194,194! 98,198 6,192! 2,100'),
  wall: S('seal', [100,116,112,112], '-2,2! 40,2! 42,30! 78,30! 80,0! 120,0! 122,30! 158,30! 160,2! 202,2! 200,198! 0,200!'),
  house: S('cut', [100,118,128,124], '100,-4! 146,34 208,64! 202,88! 184,84! 182,198! 18,198! 16,84! -2,88! -8,64! 54,34'),
  gate: S('cut', [100,104,144,126], '-8,4! 46,18 100,20 154,18 208,4! 196,46! 186,46! 190,200! 138,200! 136,182 64,182 62,200! 10,200! 14,46! 4,46!'),
  cart: S('cut', [100,80,152,124], '0,6! 100,2 200,6! 196,148! 100,152 4,148!', oval(50, 176, 29, 27), oval(150, 176, 29, 27)),
  flag: S('cut', [112,82,136,128], '4,-4! 26,-4! 28,8! 120,18 206,2! 188,78 202,156! 120,146 30,160! 30,204! 4,204!'),
  slip: S('cut', [100,94,122,142], '14,-2! 100,4 186,-4! 182,90 192,202! 142,182 100,200! 58,182 8,202! 18,90'),
  book: S('cut', [100,104,154,120], '-4,22! 50,8 100,28! 150,8 204,22! 202,182! 150,172 100,196! 50,172 -2,182!'),
  bell: S('cut', [100,114,120,124], '78,-4! 122,-4! 124,16 162,38 176,118 204,188! 100,202 -4,188! 24,118 38,38 76,16'),
  teapot: S('cut', [94,120,124,112], '80,12! 94,-6 108,12! 142,42! 176,48 210,64 206,142 164,164! 140,199 50,199 22,162! 12,106 -10,78! 12,52! 42,66 52,42!'),
  gourd: S('cut', [100,126,128,116], '90,-6! 114,-6! 116,8 150,30 142,58! 190,82 200,142 160,196 100,204 40,196 0,142 10,82 58,58! 50,30 84,8'),
  bowl: S('cut', [100,92,144,118], '-4,60! 20,34 58,26 72,4 128,4 142,26 180,34 204,60! 192,126 150,176 148,200! 52,200! 50,176 8,126'),
  ladle: S('cut', [84,122,128,120], '160,-4! 200,8! 184,70 178,132 146,190 80,205 14,184 -8,122 6,74! 84,60 142,70!'),
  sack: S('cut', [100,122,134,120], '58,-4! 100,10 144,-6! 132,34! 180,64 204,130 186,188 100,203 14,188 -4,130 20,64 68,34!'),
  /* one, two, three stones laid on each other */
  one: S('stone', [100,102,150,110], '-4,114 8,46 68,32 140,30 196,52 206,114 186,162 100,170 14,164'),
  two: S('stone', [100,106,140,122], '22,96! 4,60 28,12 100,2 174,14 196,60 178,96! 206,124 196,184 100,200 4,186 -6,124'),
  three: S('stone', [100,102,130,138], '42,58! 22,34 44,0 100,-5 156,0 178,34 158,58! 200,76 196,118 176,128! 206,148 198,196 100,205 2,196 -6,148 24,128! 4,118 0,76'),
} satisfies Record<string, Shape>;
export type ShapeName = keyof typeof shapes;

/** id -> outline and pigment. The outline pictures the meaning where it can, otherwise it is a plain stone. */
const looks: Record<string, [ShapeName, Pigment]> = {
  日: ['sun', 'gold'], 月: ['moon', 'paper'], 山: ['ridge', 'night'], 水: ['drop', 'river'], 人: ['robe', 'night'], 口: ['seal', 'seal'], 大: ['boulder', 'night'], 小: ['leaf', 'grass'], 火: ['flame', 'seal'], 木: ['tree', 'grass'], 林: ['grove', 'pine'], 明: ['both', 'gold'],
  我: ['tablet', 'seal'], 你: ['pair', 'pine'], 好: ['pair', 'blossom'], 女: ['dome', 'river'], 子: ['bundle', 'paper'], 妈: ['pair', 'river'], 爸: ['boulder', 'pine'], 是: ['boulder', 'gold'], 不: ['kite', 'night'], 很: ['slant', 'gold'], 家: ['house', 'seal'], 们: ['pair', 'paper'],
  一: ['one', 'grass'], 二: ['two', 'gold'], 三: ['three', 'night'], 两: ['gate', 'night'], 个: ['tablet', 'grass'], 吃: ['bowl', 'blossom'], 喝: ['gourd', 'river'], 米: ['bowl', 'paper'], 茶: ['teapot', 'grass'], 鱼: ['fish', 'paper'], 有: ['heel', 'gold'], 要: ['basin', 'blossom'], 吗: ['horse', 'gold'],
  马: ['horse', 'pine'], 羊: ['ram', 'paper'], 鸟: ['bird', 'river'], 狗: ['dog', 'gold'], 手: ['hand', 'paper'], 目: ['eye', 'night'], 耳: ['ear', 'river'], 心: ['heart', 'blossom'], 猫: ['cat', 'night'], 只: ['bird', 'grass'], 爱: ['heart', 'seal'], 看: ['eye', 'pine'],
  门: ['gate', 'seal'], 车: ['cart', 'gold'], 上: ['rise', 'night'], 下: ['fall', 'river'], 来: ['grain', 'grass'], 去: ['slant', 'river'], 在: ['dome', 'paper'], 中: ['flag', 'seal'], 国: ['wall', 'pine'], 学: ['book', 'gold'], 文: ['slip', 'paper'], 回: ['seal', 'river'],
  今: ['bell', 'seal'], 天: ['vault', 'river'], 年: ['grain', 'river'], 生: ['sprout', 'pine'], 雨: ['rain', 'night'], 雪: ['snow', 'paper'], 风: ['sail', 'grass'], 的: ['pebble', 'blossom'], 了: ['heel', 'blossom'], 会: ['cloud', 'blossom'], 想: ['heart', 'river'], 和: ['petals', 'gold'],
  亻: ['robe', 'pine'], 父: ['tablet', 'night'], 巴: ['heel', 'grass'], 宀: ['house', 'gold'], 豕: ['pig', 'blossom'], 尔: ['facet', 'gold'], 乞: ['slant', 'night'], 八: ['rise', 'river'], 囗: ['wall', 'night'], 玉: ['facet', 'grass'], 相: ['tree', 'pine'], 禾: ['grain', 'gold'], 云: ['cloud', 'paper'], 白: ['pebble', 'paper'], 勺: ['ladle', 'seal'], 彐: ['basin', 'gold'],
  彳: ['heel', 'river'], 艮: ['kite', 'pine'], 犭: ['paw', 'gold'], 句: ['slip', 'grass'], 苗: ['sprout', 'grass'], 氵: ['drop', 'night'],
};
export const shapeNames = Object.keys(shapes) as ShapeName[];
const plain: ShapeName[] = ['pebble', 'boulder', 'tablet', 'dome', 'basin', 'facet', 'kite', 'rise', 'fall', 'slant', 'heel'];
const names = Object.keys(pigments) as Pigment[];
export const pieceOf = (id: string): [ShapeName, Pigment] => {
  if (looks[id]) return looks[id]!;
  const h = parseInt(hash(id).slice(1), 36); return [plain[h % plain.length]!, names[(h >> 4) % names.length]!];
};

type P2 = [number, number];
/** The painted edge: the outline walked in small steps, pushed in and out a little the way a loaded brush does. */
export function edge(o: string, seed: number, amp = 1.5): P2[] {
  const d = blob(o).slice(1, -1).split('C'), out: P2[] = [], R = rng(seed), n: number[] = Array.from({ length: 64 }, () => R() * 2 - 1);
  let [x, y] = d[0]!.split(' ').map(Number) as P2, run = 0;
  for (const c of d.slice(1)) {
    const [a, b, e, f, g, h] = c.split(' ').map(Number) as [number, number, number, number, number, number], l = Math.hypot(g - x, h - y), m = Math.max(1, Math.round(l / 11));
    for (let i = 0; i < m; i++) {
      const t = i / m, u = 1 - t, X = u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * e + t * t * t * g, Y = u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * f + t * t * t * h;
      const k = run + l * t, q = k / 13, j = Math.floor(q), v = n[j % 64]! * (1 - q + j) + n[(j + 1) % 64]! * (q - j);
      const dx = 3 * u * u * (a - x) + 6 * u * t * (e - a) + 3 * t * t * (g - e), dy = 3 * u * u * (b - y) + 6 * u * t * (f - b) + 3 * t * t * (h - f), r = Math.hypot(dx, dy) || 1;
      out.push([X + dy / r * v * amp, Y - dx / r * v * amp]);
    }
    x = g; y = h; run += l;
  }
  return out;
}
const line = (p: P2[], dx = 0, dy = 0) => 'M' + p.map(([x, y]) => `${Math.round((x + dx) * 10) / 10} ${Math.round((y + dy) * 10) / 10}`).join('L') + 'Z';

/** End points of every segment of a character's outline, in its own units. */
export function inkPoints(id: string): P2[] {
  const out: P2[] = []; let x = 0, y = 0;
  for (const [, c, a] of glyphPath(id).matchAll(/([MqlcHhVvz])([^MqlcHhVvz]*)/g)) {
    const n = (a!.match(/-?\d*\.?\d+/g) ?? []).map(Number), w = c === 'q' ? 4 : c === 'c' ? 6 : 2;
    for (let i = 0; i + w <= n.length; i += w) { const u = n[i + w - 2]!, v = n[i + w - 1]!; [x, y] = c === 'M' ? [u, v] : [x + u, y + v]; out.push([x, y]); }
  }
  return out;
}
/** Character centred on its own ink and grown to fill its box, so thin radicals like 亻 stay readable. */
export function glyphFit(id: string, [cx, cy, w, h]: readonly number[]) {
  const m = inkPoints(id), X = m.map(p => p[0]), Y = m.map(p => p[1]);
  if (!m.length) return null;
  const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(w! / (x1 - x0 + 14), h! / (y1 - y0 + 14), .36);
  return { k, cx: cx!, cy: cy!, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 };
}
/** What a painter needs to know about a piece: its cut outline, its pigment and the character as exact ink. */
export function partsOf(id: string) {
  const [name, pig] = pieceOf(id), { o, b, kind } = shapes[name] as Shape, seed = parseInt(hash(id + name).slice(1), 36) | 0, ink = glyphInk(pig);
  const f = glyphFit(id, b), n = medians(id).length, bold = n > 9 ? 4 : n > 6 ? 7 : 12;
  const em = f ? `<path transform="translate(${f.cx} ${f.cy}) scale(${f.k.toFixed(3)}) translate(${-f.mx} ${-f.my})" d="${glyphPath(id)}" fill="${ink}" stroke="${ink}" stroke-width="${bold}" stroke-linejoin="round"/>` : '';
  return { kind, pig, seed, ink, em, box: b, c: pigments[pig] as string, dk: toneOf(pig), d: o.map((x, i) => line(edge(x, seed + i * 31))).join('') };
}
const cache = new Map<string, string>();
/** The piece as flat vector paint. It stands in wherever no painted picture exists (tools/art/pieces.mjs paints them). */
export function tileSvg(id: string): string {
  let s = cache.get(id); if (s) return s;
  const { seed, em, c, dk, d } = partsOf(id), R = rng(seed + 5), deep = mix(dk, '#1c2434', .5);
  // the second tone: one more pass of the brush across the foot of the piece, its upper edge broken where the bristles ran dry
  const wy = 134 + R() * 14, tilt = .2 + R() * .14, up: string[] = [];
  for (let x = -12; x <= 212; x += 8) up.push(`${x} ${(wy - x * tilt + (R() - .5) * 9).toFixed(1)}`);
  const wash = `M-12 212L${up.join('L')}L212 212Z`;
  const streaks = Array.from({ length: 7 }, (_, i) => { const x = R() * 130 - 8, l = 44 + R() * 70, h = 1.6 + R() * 2.6, y = wy - x * tilt - 5 - (i % 4) * 7 - R() * 3; return `M${x | 0} ${y | 0}l${l * .6 | 0} ${(-l * .6 * tilt - h).toFixed(1)} ${l * .4 | 0} ${(-l * .4 * tilt + h * .6).toFixed(1)} ${-l * .5 | 0} ${(l * .5 * tilt + h * .9).toFixed(1)}z`; }).join('');
  s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -8 220 220"><clipPath id="a"><path d="${d}"/></clipPath><path d="${d}" transform="translate(2.5 3.5)" fill="${deep}" stroke="${deep}" stroke-width="1.5" stroke-linejoin="round"/><path d="${d}" fill="${c}"/>`
    + `<g clip-path="url(#a)"><path d="${wash}${streaks}" fill="${dk}"/></g>${em}</svg>`;
  cache.set(id, s); return s;
}
const uris = new Map<string, string>();
export const tileUri = (id: string) => { let u = uris.get(id); if (!u) uris.set(id, u = 'data:image/svg+xml,' + encodeURIComponent(tileSvg(id))); return u; };
export const hasTile = (id: string) => id in looks && hasGlyph(id);
export const tileColor = (id: string) => pigments[pieceOf(id)[1]];
