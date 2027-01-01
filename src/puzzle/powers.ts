// Which character does what on the board, and in which element it flares. Data only: the effects themselves live in engine.ts.
// A power acts out the meaning, so that remembering what a character means is also knowing what it will do.
import type { Power, Recipe } from './engine';

export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water' | 'light';
/** core, edge, sparks: thick bright core, darker edge, a few sparks. */
export const PAINT: Record<Element, [string, string, string]> = {
  wood: ['#f4f7cf', '#3f8a3c', '#a9d15c'], fire: ['#fff0c2', '#dc4a2a', '#ffb43c'], earth: ['#fdf0cf', '#a8692c', '#e6b45c'],
  metal: ['#fffdf2', '#7d8597', '#f2d98a'], water: ['#eafaf6', '#1f7f95', '#8fdbe0'], light: ['#fffbe6', '#e39a1f', '#ffe27a'],
};
interface Entry extends Power { el: Element }
const around = (r: number) => ({ kind: 'area' as const, r });

export const powers: Record<string, Entry> = {
  明: { el: 'light', calm: [{ kind: 'tiles', ids: ['日', '月'], max: 5 }], strong: [{ kind: 'tiles', ids: ['日', '月'], max: 9 }] },   // bright: suns and moons light up
  林: { el: 'wood', calm: [{ kind: 'plus' }, { kind: 'turn', to: ['木'], n: 2 }], strong: [{ kind: 'area', r: 1 }, { kind: 'turn', to: ['木'], n: 4 }] }, // woods: trees spread
  好: { el: 'light', calm: [{ kind: 'plus' }], strong: [around(1), { kind: 'moves', n: 1 }] },                                          // good: a good turn
  你: { el: 'wood', calm: [{ kind: 'row' }], strong: [{ kind: 'cross' }] },                                                            // you: points at you
  妈: { el: 'earth', calm: [{ kind: 'plus' }], strong: [around(1)] }, 爸: { el: 'earth', calm: [{ kind: 'plus' }], strong: [around(1)] }, // arms around
  家: { el: 'earth', calm: [around(1)], strong: [{ kind: 'ground', rows: 2 }] },                                                       // home: the floor
  们: { el: 'wood', calm: [{ kind: 'plus' }, { kind: 'turn', to: ['亻'], n: 2 }], strong: [around(1), { kind: 'turn', to: ['亻'], n: 4 }] }, // more people
  很: { el: 'fire', calm: [around(1)], strong: [around(2)] },                                                                          // very: more of it
  吃: { el: 'fire', calm: [{ kind: 'col' }], strong: [{ kind: 'col', width: 1 }] },                                                    // eat: down it goes
  吗: { el: 'water', calm: [{ kind: 'scatter', n: 4 }], strong: [{ kind: 'scatter', n: 9 }] },                                         // a question: who knows
  狗: { el: 'earth', calm: [{ kind: 'row' }], strong: [{ kind: 'row', width: 1 }] },                                                   // dog: runs across
  猫: { el: 'metal', calm: [{ kind: 'scatter', n: 4 }], strong: [{ kind: 'scatter', n: 9 }] },                                         // cat: pounces here and there
  只: { el: 'wood', calm: [{ kind: 'plus' }], strong: [around(1)] },
  看: { el: 'light', calm: [{ kind: 'tiles', ids: ['目', '手'], max: 5 }], strong: [{ kind: 'tiles', ids: ['目', '手'], max: 9 }] },     // look: finds them
  国: { el: 'earth', calm: [around(1)], strong: [around(2)] },                                                                         // country: a wide border
  回: { el: 'water', calm: [{ kind: 'plus' }], strong: [around(1), { kind: 'moves', n: 1 }] },                                         // return: a move comes back
  天: { el: 'light', calm: [{ kind: 'sky', rows: 1 }], strong: [{ kind: 'sky', rows: 2 }] },                                           // sky: the top of the board
  雪: { el: 'water', calm: [{ kind: 'scatter', n: 4 }], strong: [{ kind: 'scatter', n: 9 }] },                                         // snow: flakes land anywhere
  会: { el: 'metal', calm: [{ kind: 'row' }], strong: [{ kind: 'cross' }] },
  想: { el: 'water', calm: [{ kind: 'tiles', ids: ['心'], max: 5 }], strong: [{ kind: 'tiles', ids: ['心', '相'], max: 9 }] },           // think of: hearts answer
  和: { el: 'wood', calm: [{ kind: 'row' }], strong: [{ kind: 'row', width: 1 }] },                                                    // and: joins side to side
  的: { el: 'metal', calm: [{ kind: 'plus' }], strong: [around(1)] },
};
export const elementOf = (id: string): Element => powers[id]?.el ?? 'light';
export const withPower = (r: { id: string; parts: string[] }): Recipe => {
  const p = powers[r.id];
  return { id: r.id, parts: r.parts as [string, string], ...(p ? { power: { calm: p.calm, strong: p.strong } } : {}) };
};
