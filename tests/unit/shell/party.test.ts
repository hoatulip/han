import { expect, it } from 'vitest';
import type { PuzzleLevel } from '@/contract/types';
import { allLevels } from '@/content';
import { charmsOf, instead, partyFor, sleeps, trade } from '@/shell/party';

const boards = allLevels.filter((l): l is PuzzleLevel => l.kind === 'puzzle');
it('every offer is accepted by the board, and a sleeping charm is never on offer', () => {
  let offers = 0;
  for (const l of boards) for (const id of charmsOf(l)) {
    const list = instead(l, id, () => true);
    if (sleeps(l, id)) expect(list, l.id).toEqual([]);
    for (const x of list) { offers++; expect(charmsOf(l, charmsOf(l).map((y) => (y === id ? x : y))), `${l.id} ${id} ${x}`).toContain(x); }
  }
  expect(offers).toBeGreaterThan(10);
});
it('offers only characters the learner has met', () => {
  const l = boards.find((b) => b.id === 'w3-p1')!, id = charmsOf(l).find((x) => !sleeps(l, x))!;
  for (const x of instead(l, id, (y) => y === '山')) expect(['山', ...l.helpers!]).toContain(x);
});
it('a trade is carried onto that board only, and can be taken back', () => {
  const l = boards.find((b) => b.id === 'w1-p3')!, id = charmsOf(l).find((x) => !sleeps(l, x))!, other = instead(l, id, () => true)[0]!;
  trade(l, id, other);
  expect(partyFor(l)).toContain(other);
  expect(partyFor(boards[0]!)).toBeUndefined();
  expect(instead(l, other, () => false)).toContain(id);
});
