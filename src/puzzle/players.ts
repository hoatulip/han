// How good a move looks without knowing what will fall. Shared by the hint button, the test hook and the simulator.
import { cast, legalCasts, legalMoves, preview, type Applied, type Cast, type Move, type MoveKind, type PuzzleState } from './engine';

export type Legal = Move & { kind: Exclude<MoveKind, 'none'> };

/** Progress on unfinished goals counts most, then what the move leaves behind, then sheer size. */
export function moveValue(before: PuzzleState, done: Applied): number {
  const after = done.state;
  let v = 0;
  after.goals.forEach((g, i) => {
    const was = before.goals[i].have, left = g.count - was;
    if (left > 0) v += 100 * ((g.have - was) / g.count) + (g.have >= g.count ? 8 : 0);
  });
  for (const e of done.events) {
    if (e.type === 'make') v += e.tile.sp === 'lantern' ? 9 : e.tile.sp === 'bloom' ? 6 : 4;
    else if (e.type === 'clear') v += 0.25 * e.tiles.length;
    else if (e.type === 'mist') { const g = before.goals.find((x) => x.kind === 'mist'); if (g && g.have < g.count) v += (50 / g.count) * e.cells.filter((c) => c.left).length; }
  }
  return v;
}

export function bestMove(s: PuzzleState, allow: (m: Legal) => boolean = () => true): Legal | null {
  let best: Legal | null = null, top = -1;
  for (const m of legalMoves(s)) {
    if (!allow(m)) continue;
    // Direction matters: the burst opens where the moved tile lands.
    for (const way of m.kind === 'match' ? [m] : [m, { ...m, a: m.b, b: m.a }]) {
      const v = moveValue(s, preview(s, way));
      if (v > top) { top = v; best = way; }
    }
  }
  return best;
}

/** The most useful cast right now and what it is worth, on the same scale as a swap. */
export function bestCast(s: PuzzleState, allow: (c: Cast) => boolean = () => true): { cast: Cast; value: number } | null {
  let best: { cast: Cast; value: number } | null = null;
  for (const c of legalCasts(s)) {
    if (!allow(c)) continue;
    const value = moveValue(s, cast(s, c, false));
    if (!best || value > best.value) best = { cast: c, value };
  }
  return best;
}
