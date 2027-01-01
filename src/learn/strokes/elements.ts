// What answers when a character is written. Play, not etymology: it only decides colour and movement.
export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water' | 'light' | 'wind';
const TABLE: Record<Element, string> = {
  light: '日月明天今白年好是目看',
  earth: '山大土国在上下中门家回玉巴宀囗豕艮',
  water: '水雨雪鱼喝茶我不云',
  fire: '火红吃爱心想吗口有要爸会',
  wood: '木林米禾生人子女你妈和学文苗们很',
  metal: '一二三两个车只手耳的了',
  wind: '风鸟来去马羊狗猫小灵汉',
};
const map = new Map<string, Element>();
for (const [e, list] of Object.entries(TABLE)) for (const c of list) if (!map.has(c)) map.set(c, e as Element);
export const elementOf = (char: string): Element => map.get([...char][0]) ?? 'light';
/** [core, edge]: a thick bright core with a darker edge. */
export const ELEMENT_INK: Record<Element, [string, string]> = {
  wood: ['#6fa84f', '#2f5f2a'], fire: ['#f08a2c', '#b0341f'], earth: ['#c99a4a', '#6d4a1e'], metal: ['#d9c489', '#6f6233'],
  water: ['#4fb3cf', '#1c5f83'], light: ['#ffc94a', '#b8741a'], wind: ['#8fc9bb', '#2f7468'],
};
