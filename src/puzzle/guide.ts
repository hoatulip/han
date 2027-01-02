// What the hand points at and what the line beside it says come from one answer, so they can never disagree. Pure.
import { findGroups, recipeFor, type PuzzleState } from './engine';
import { bestMove, type Legal } from './players';

/** A move, and the character it is about: what it makes, or what it lines up. The hand always drags tile `move.a`. */
export interface Step { move: Legal; id: string }
export interface Line { k: string; zh?: Record<string, string>; vars?: Record<string, string> }

const swapped = (s: PuzzleState, m: Legal) => { const board = [...s.board]; [board[m.a], board[m.b]] = [board[m.b]!, board[m.a]!]; return board; };
/** The tiles a plain match puts in a line. */
export const linesUp = (s: PuzzleState, m: Legal): string[] => [...new Set(findGroups({ ...s, board: swapped(s, m) }).filter((g) => g.cells.includes(m.a) || g.cells.includes(m.b)).map((g) => g.id))];

export function stepOf(s: PuzzleState, m: Legal, want?: string): Step | null {
  const a = s.board[m.a]!.id, b = s.board[m.b]!.id;
  if (m.kind === 'fuse') { const r = recipeFor(s, a, b); return r ? { move: m, id: r.id } : null; }
  if (m.kind !== 'match') return null;
  const ids = linesUp(s, m), id = want && ids.includes(want) ? want : ids[0];
  if (!id) return null;
  return { move: a === id ? m : { ...m, a: m.b, b: m.a }, id };
}
/** The move to show a first-time player: the one they are asked for on the goal slip if there is one, else any of that kind. */
export function guideStep(s: PuzzleState, kind: 'fuse' | 'match'): Step | null {
  const want = kind === 'match' ? s.goals.find((g) => g.kind === 'collect' && g.id && g.have < g.count)?.id : undefined;
  const m = (want && bestMove(s, (x) => x.kind === kind && linesUp(s, x).includes(want))) || bestMove(s, (x) => x.kind === kind);
  return m && stepOf(s, m, want);
}
/** The line that goes with a step. `short` gives the meaning of a character in the player's language. */
export function lineFor(s: PuzzleState, step: Step | null, short: (id: string) => string, hint = false): Line {
  if (!step) return { k: 'puzzle.matchTip' };
  if (step.move.kind === 'match') return { k: hint ? 'puzzle.hintMatch' : 'puzzle.guideMatch', zh: { a: step.id } };
  const a = s.board[step.move.a]!.id, b = s.board[step.move.b]!.id;
  if (hint) return a === b ? { k: 'puzzle.callTwin', zh: { a } } : { k: 'puzzle.hintFuse', zh: { a, b } };
  return { k: 'puzzle.guideFuse', zh: { a, b }, vars: { am: short(a), bm: short(b) } };
}
