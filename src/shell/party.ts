// The charms carried onto a board. A level brings a set; a learner may trade one for a character of their own. Kept until the page closes.
import { signal } from '@preact/signals';
import type { PuzzleLevel } from '@/contract/types';
import { powersFor, withParty } from '@/puzzle/powers';

const chosen = signal<Record<string, string[]>>({});
/** What the board will really carry. */
export const charmsOf = (l: PuzzleLevel, party = chosen.value[l.id]): string[] => withParty(l, party).helpers ?? [];
export const partyFor = (l: PuzzleLevel): string[] | undefined => chosen.value[l.id];
/** A charm that is made on this board sleeps until then, and always stays. */
export const sleeps = (l: PuzzleLevel, id: string) => l.fusions.includes(id);

/** What could stand in for `id`: characters the learner has met, with a power that works here, and only if the board accepts the whole set. */
export function instead(l: PuzzleLevel, id: string, met: (id: string) => boolean): string[] {
  const now = charmsOf(l);
  if (sleeps(l, id)) return [];
  return [...new Set([...(l.helpers ?? []), ...powersFor(l)])].filter((x) => !now.includes(x) && (met(x) || l.helpers?.includes(x)) && fits(l, now.map((y) => (y === id ? x : y))));
}
const fits = (l: PuzzleLevel, set: string[]) => { const got = charmsOf(l, set); return got.length === set.length && set.every((x) => got.includes(x)); };
export const trade = (l: PuzzleLevel, id: string, other: string) => { chosen.value = { ...chosen.value, [l.id]: charmsOf(l).map((y) => (y === id ? other : y)) }; };
