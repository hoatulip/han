// What the learner is shown, and what they then did without being shown. Pure: no DOM, clock or storage.
// A recipe starts complete and loses help each time it is made unaided, so making a character becomes recalling it.
import type { Level, ReviewEvent } from '@/contract/types';
import type { PuzzleState } from './engine';

/** full: 女 + 子 = 好. half: 女 + ? = 好. whole: ? + ? = 好. meaning: ? + ? = "good". sound: ? + ? = hǎo, spoken. */
export const CLUES = ['full', 'half', 'whole', 'meaning', 'sound'] as const;
export type Clue = (typeof CLUES)[number];

/** `read` counts the times it was made from its meaning or sound alone, with the character itself out of sight. */
export interface Tally { clean: number; guided: number; helped: number; read: number; ms: number[] }
export interface Recall {
  stage: Record<string, number>;     // recipe id -> index in CLUES
  open: Record<string, boolean>;     // recipes uncovered until next made
  tally: Record<string, Tally>;      // every attempt at this level together
  wordOnly: Record<string, boolean>; // collect goals shown by meaning alone: tile id -> still covered
}

const puzzlesBefore = (levels: Level[], levelId: string) => {
  const at = levels.findIndex((l) => l.id === levelId);
  return (at < 0 ? [] : levels.slice(0, at)).filter((l) => l.kind === 'puzzle');
};
/** True when nothing before this level has shown this character: making it is a discovery. */
export function isDiscovery(levels: Level[], levelId: string, glyph: string): boolean {
  const at = levels.findIndex((l) => l.id === levelId);
  return !(at < 0 ? [] : levels.slice(0, at)).some((l) => (l.kind === 'puzzle' ? l.fusions : l.glyphs).includes(glyph));
}

export function startRecall(s: PuzzleState, levels: Level[]): Recall {
  const earlier = puzzlesBefore(levels, s.levelId);
  const r: Recall = { stage: {}, open: {}, tally: {}, wordOnly: {} };
  for (const x of s.recipes) r.stage[x.id] = Math.min(3, earlier.filter((l) => l.fusions.includes(x.id)).length * 2);
  for (const g of s.goals) if (g.kind === 'collect' && g.id) r.wordOnly[g.id] = earlier.some((l) => l.tiles.includes(g.id!));
  return r;
}
/** A new try at the same level keeps what was learned. After two losses the recipes show one step more. */
export function retryRecall(r: Recall, losses: number): Recall {
  const ease = losses >= 2 ? 1 : 0;
  return { ...r, open: {}, stage: Object.fromEntries(Object.entries(r.stage).map(([id, n]) => [id, Math.max(0, n - ease)])) };
}

export const clueOf = (r: Recall, id: string): Clue => (r.open[id] ? 'full' : CLUES[r.stage[id] ?? 0]);
export const reveal = (r: Recall, id: string): Recall => ({ ...r, open: { ...r.open, [id]: true } });
export const uncover = (r: Recall, tile: string): Recall => ({ ...r, wordOnly: { ...r.wordOnly, [tile]: false } });

/** Call when the learner makes a character. Unaided, the recipe gives less help next time; aided, it stays where it was. */
export function made(r: Recall, id: string, ms: number): Recall {
  const was = r.tally[id] ?? { clean: 0, guided: 0, helped: 0, read: 0, ms: [] }, stage = r.stage[id] ?? 0;
  const t: Tally = { ...was, ms: [...was.ms, ms] };
  if (r.open[id]) t.helped++; else if (stage === 0) t.guided++; else { t.clean++; if (stage >= 3) t.read++; }
  // At the top it alternates between meaning and sound. A sound is only a question when there are two things to make:
  // on a board with one recipe it would have one answer, so there the help stops at the meaning.
  const top = Object.keys(r.stage).length > 1 ? 4 : 3, next = r.open[id] ? stage : stage >= top ? 3 : stage + 1;
  return { ...r, open: { ...r.open, [id]: false }, stage: { ...r.stage, [id]: next }, tally: { ...r.tally, [id]: t } };
}

const middle = (x: number[]) => [...x].sort((a, b) => a - b)[Math.floor(x.length / 2)] ?? 0;
/**
 * One review per character, not one per fusion. Plain matches never count as learning.
 * build: made from memory = correct. Made only from the full recipe = correct but hinted. Needed it uncovered, or a goal
 * that was never made = not yet known. read: made from its meaning or its sound, without seeing it.
 * With `leaving`, only what was made counts: walking away from a character is not getting it wrong.
 */
export function reviewsOf(r: Recall, s: PuzzleState, leaving = false): ReviewEvent[] {
  const out: ReviewEvent[] = [];
  const glyph = (itemId: string, skill: 'build' | 'read', correct: boolean, hinted: boolean, ms: number) =>
    out.push({ itemId, itemType: 'glyph', skill, correct, hinted, ms: Math.round(ms) });
  for (const x of s.recipes) {
    const t = r.tally[x.id];
    if (t) {
      glyph(x.id, 'build', t.clean > 0 || t.helped === 0, t.clean === 0, middle(t.ms));
      if (t.read) glyph(x.id, 'read', true, false, middle(t.ms));
    }
    else if (!leaving && s.goals.some((g) => g.kind === 'fuse' && g.id === x.id)) glyph(x.id, 'build', false, true, 0);
  }
  return out;
}
