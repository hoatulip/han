// Characters as magic: what each one does when it is cast, and how it looks. Data only, no board logic (that is `reach` in engine.ts).
// A power acts out the meaning of its character. Function words (是 很 的 吗) have none: inventing one would teach a wrong meaning.
import type { WorldId } from '@/contract/types';
import type { Effect } from './engine';

export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water' | 'light';
/** Thick bright core, darker edge, a few sparks. */
export const PAINT: Record<Element, [string, string, string]> = {
  wood: ['#f4f7cf', '#3f8a3c', '#a9d15c'], fire: ['#fff0c2', '#dc4a2a', '#ffb43c'], earth: ['#fdf0cf', '#a8692c', '#e6b45c'],
  metal: ['#fffdf2', '#66708a', '#f2d98a'], water: ['#eafaf6', '#1f7f95', '#8fdbe0'], light: ['#fffbe6', '#d98a12', '#ffe27a'],
};
const ELEMENTS: Record<string, Element> = {
  明: 'light', 日: 'light', 天: 'light', 看: 'light', 好: 'light', 火: 'fire', 吃: 'fire', 很: 'fire', 水: 'water', 雨: 'water', 雪: 'water', 喝: 'water', 想: 'water', 回: 'water',
  山: 'earth', 大: 'earth', 家: 'earth', 国: 'earth', 爸: 'earth', 妈: 'earth', 狗: 'earth', 木: 'wood', 林: 'wood', 和: 'wood', 你: 'wood', 们: 'wood', 来: 'wood', 去: 'metal', 猫: 'metal',
};
export const elementOf = (id: string): Element => ELEMENTS[id] ?? 'light';

/** Ink for one cast. Casting with 大 in front costs two. */
export const BRUSHFUL = 10;
/** What the writing tools of each world do: [ink held, ink at the start, ink back for writing from memory]. */
export const GEAR: Record<WorldId, [number, number, number]> = { w1: [10, 0, 3], w2: [20, 0, 3], w3: [20, 3, 3], w4: [20, 5, 3], w5: [20, 5, 5], w6: [20, 5, 5] };

export interface Power {
  /** cell: pick a spot. kind: pick a tile, every copy is meant. none: it knows where to go. */
  aim: 'cell' | 'kind' | 'none';
  does: Effect;
  /** With 大 in front, if that is a real thing to say: 大火, 大水. */
  big?: Effect;
  /** Light and fire lift the Blank all at once. */
  bright?: boolean;
  /** For verbs: what they can be done to. */
  targets?: string[];
}
export const BIG = '大';
export const powers: Record<string, Power> = {
  水: { aim: 'cell', does: { kind: 'flow' }, big: { kind: 'flow', width: 1 } },                // runs down and pools
  火: { aim: 'cell', does: { kind: 'row' }, big: { kind: 'row', width: 1 }, bright: true },                  // burns along
  山: { aim: 'cell', does: { kind: 'peak', rows: 3 }, big: { kind: 'peak' } },                 // rises from its base
  明: { aim: 'none', does: { kind: 'tiles', ids: ['日', '月'] }, bright: true },                             // its parts are what it lights
  吃: { aim: 'kind', does: { kind: 'copies' }, targets: ['鱼'] },                              // eat food
  喝: { aim: 'kind', does: { kind: 'copies' }, targets: ['茶', '水'] },                        // drink a drink
  去: { aim: 'kind', does: { kind: 'copies' } },                                               // off they go
  雨: { aim: 'none', does: { kind: 'rain', drops: 1 }, big: { kind: 'rain', drops: 2 } },      // falls everywhere
  雪: { aim: 'none', does: { kind: 'ground', rows: 2 }, big: { kind: 'ground', rows: 3 } },    // settles on the ground
};
