// Shared checks for the engine tests.
import { expect } from 'vitest';
import { findGroups, LANTERN, legalMoves, type PuzzleEvent, type PuzzleState, type Tile } from '@/puzzle/engine';

export const ofType = <T extends PuzzleEvent['type']>(ev: PuzzleEvent[], type: T) => ev.filter((e): e is Extract<PuzzleEvent, { type: T }> => e.type === type);
export const rnd = (seed: number) => () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;

/** Called for every tile of every event, where expect() itself would take most of the time. */
const same = (a: unknown, b: unknown) => { if (a !== b) throw new Error(`events do not fit the board: ${String(a)} is not ${String(b)}`); };
/** Replays the events on a copy of the board: what the screen draws must end up equal to the state. */
export function replay(before: PuzzleState, events: PuzzleEvent[]): (Tile | null)[] {
  let b = [...before.board];
  const at = (k: number) => b.findIndex((t) => t?.k === k);
  for (const e of events) {
    if (e.type === 'swap' && e.ok) [b[e.a], b[e.b]] = [b[e.b], b[e.a]];
    else if (e.type === 'clear') for (const t of e.tiles) { same(b[t.cell]?.k, t.k); b[t.cell] = null; }
    else if (e.type === 'turn') for (const t of e.tiles) { same(b[t.cell]?.k, t.tile.k); b[t.cell] = t.tile; }
    else if (e.type === 'make') { same(b[e.cell], null); b[e.cell] = e.tile; }
    else if (e.type === 'fall') { const from = e.moves.map((m) => [m, b[at(m.k)]] as const); for (const [m] of from) b[m.from] = null; for (const [m, t] of from) b[m.to] = t; }
    else if (e.type === 'spawn') for (const t of e.tiles) { same(b[t.to], null); b[t.to] = t.tile; }
    else if (e.type === 'reshuffle') b = [...e.board];
  }
  return b;
}
export const plain = (b: (Tile | null)[]) => b.map((t) => (t ? `${t.k}${t.id}` : '-'));

export function invariants(s: PuzzleState) {
  expect(s.board.every(Boolean)).toBe(true);
  expect(new Set(s.board.map((t) => t!.k)).size).toBe(s.board.length);
  expect(s.board.every((t) => t!.id === LANTERN ? t!.sp === 'lantern' : s.tiles.includes(t!.id))).toBe(true);
  expect(findGroups(s)).toEqual([]);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  if (s.status === 'playing') { expect(legalMoves(s).length).toBeGreaterThan(0); expect(s.movesLeft).toBeGreaterThan(0); }
}
