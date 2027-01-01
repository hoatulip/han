import type { PuzzleLevel } from '@/contract/types';
import type { PuzzleState, Recipe, Tile } from '@/puzzle/engine';
import { createGame } from '@/puzzle/engine';
export const recipes: Recipe[] = [
  { id: '明', parts: ['日', '月'] }, { id: '林', parts: ['木', '木'] }, { id: '好', parts: ['女', '子'] }, { id: '妈', parts: ['女', '马'] },
  { id: '吃', parts: ['口', '乞'] }, { id: '吗', parts: ['口', '马'] }, { id: '回', parts: ['囗', '口'] },
];
const level = (id: string, tiles: string, fusions: string, goals: PuzzleLevel['goals'], moves: number, cols = 6, rows = 7): PuzzleLevel =>
  ({ kind: 'puzzle', id, world: 'w1', index: 1, tiles: [...tiles], fusions: [...fusions], goals, moves, size: { cols, rows }, seed: 11 });
export const levels: PuzzleLevel[] = [
  level('f1', '日月山水', '明', [{ kind: 'collect', id: '山', count: 9 }, { kind: 'fuse', id: '明', count: 2 }], 20),
  level('f2', '日月木山水', '明林', [{ kind: 'fuse', id: '林', count: 3 }, { kind: 'collect', id: '水', count: 14 }], 18),
  level('f3', '女子马口大', '好妈吗', [{ kind: 'fuse', id: '好', count: 3 }, { kind: 'fuse', id: '妈', count: 3 }], 14, 7, 8),
  level('f4', '女子马口乞木', '好妈吗吃林', [{ kind: 'score', count: 4000 }], 20, 7, 8),
  level('f5', '日山水', '', [{ kind: 'collect', count: 60 }], 10, 5, 5),
];
/** A game with a hand-written board: one string per row, '.' for a hole. Specials: put row, col, bloom or lantern by cell. */
export function boardOf(rows: string[], sp: Record<number, Tile['sp']> = {}, over: Partial<PuzzleLevel> = {}, rs = recipes): PuzzleState {
  const ids = [...new Set(rows.join('').replace(/[.*]/g, ''))];
  const lv: PuzzleLevel = { ...level('hand', ids.join(''), rs.filter((r) => r.parts.every((p) => ids.includes(p))).map((r) => r.id).join(''), [{ kind: 'score', count: 1e9 }], 50, rows[0].length, rows.length), ...over };
  const s = createGame(lv, rs);
  let k = 1000;
  s.board = rows.flatMap((r) => [...r]).map((id, c) => (id === '.' ? null : sp[c] ? { k: k++, id, sp: sp[c] } : { k: k++, id }));
  s.nextK = k;
  return s;
}
