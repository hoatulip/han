import { describe, expect, it } from 'vitest';
import type { PuzzleLevel } from '@/contract/types';
import { allLevels, getGlyph } from '@/content';
import { apply, cast, createGame, legalMoves, preview, type PuzzleState } from '@/puzzle/engine';
import { bestCast, bestMove } from '@/puzzle/players';
import { guideStep, lineFor, stepOf } from '@/puzzle/guide';

const boards = allLevels.filter((l): l is PuzzleLevel => l.kind === 'puzzle');
const game = (l: PuzzleLevel, seed: number) => createGame(l, l.fusions.map((id) => ({ id, parts: getGlyph(id).parts as [string, string] })), { seed });
/** What the line names must be in the frame, and the move must do what the line says. */
const agree = (s: PuzzleState, kind: 'fuse' | 'match', hint = false) => {
  const step = guideStep(s, kind);
  if (!step) { expect(legalMoves(s).some((m) => m.kind === kind)).toBe(false); return; }
  const framed = [s.board[step.move.a]!.id, s.board[step.move.b]!.id], line = lineFor(s, step, (id) => id, hint), first = preview(s, step.move).events.slice(1);
  for (const id of Object.values(line.zh!)) expect(framed).toContain(id);
  expect(framed[0]).toBe(line.zh!.a);                      // the hand drags the tile the line starts with
  if (kind === 'match') expect(first.some((e) => e.type === 'match' && e.chain === 1 && e.groups.some((g) => g.id === line.zh!.a))).toBe(true);
  else expect(first.some((e) => e.type === 'fuse' && e.id === step.id)).toBe(true);
};
describe('what the hand points at and what the line says', () => {
  it('agree on the first board, over 400 deals and the moves that follow', () => {
    for (let seed = 1; seed <= 400; seed++) {
      let s = game(boards[0]!, seed);
      for (let turn = 0; turn < 4 && s.status === 'playing'; turn++) {
        agree(s, 'fuse'); agree(s, 'match');
        const m = guideStep(s, turn ? 'match' : 'fuse')?.move ?? legalMoves(s)[0];
        if (m) s = apply(s, m).state;
      }
    }
  });
  it('agree on every board when the hint button is pressed', () => {
    for (const l of boards) for (let seed = 1; seed <= 25; seed++) { const s = game(l, seed); agree(s, 'fuse', true); agree(s, 'match', true); }
  });
  it('ask for the tile on the goal slip whenever three of it can be lined up', () => {
    let asked = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = game(boards[0]!, seed), goal = s.goals.find((g) => g.kind === 'collect')!.id!;
      const can = legalMoves(s).some((m) => m.kind === 'match' && stepOf(s, m, goal)?.id === goal);
      if (can) { asked++; expect(guideStep(s, 'match')!.id).toBe(goal); }
    }
    expect(asked).toBeGreaterThan(100);
  });
  it('leave a first player something to do on the deal everyone gets: the free 明 does not win the board', () => {
    const l = boards[0]!, mountains = () => { const g = s.goals.find((x) => x.kind === 'collect')!; return g.count - g.have; };
    let s = game(l, l.seed), used = 0;
    s = apply(s, guideStep(s, 'fuse')!.move).state;
    s = cast(s, bestCast(s)!.cast).state;
    expect(mountains()).toBeGreaterThan(l.goals.find((g) => g.kind === 'collect')!.count / 2);
    const step = guideStep(s, 'match')!;
    expect(step.id).toBe('山');
    s = apply(s, step.move).state; used = 2;
    while (s.status === 'playing') { s = apply(s, bestMove(s)!).state; used++; }
    expect(s.status).toBe('won'); expect(used).toBeGreaterThanOrEqual(6);
  });
});
