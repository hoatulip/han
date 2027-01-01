import { describe, expect, it } from 'vitest';
import type { Level } from '@/contract/types';
import { createGame } from '@/puzzle/engine';
import { clueOf, isDiscovery, lined, made, retryRecall, reveal, reviewsOf, startRecall, uncover } from '@/puzzle/recall';
import { levels, recipes } from './fixtures';

const [first, second] = levels, s1 = createGame(first, recipes), s2 = createGame(second, recipes), all = [first, second] as Level[];
describe('recipe help', () => {
  it('fades one step each time a character is made unaided', () => {
    let r = startRecall(s1, all);
    const seen = [clueOf(r, '明')];
    for (let i = 0; i < 6; i++) { r = made(r, '明', 1000); seen.push(clueOf(r, '明')); }
    expect(seen).toEqual(['full', 'half', 'whole', 'meaning', 'sound', 'meaning', 'sound']);
  });
  it('stays put when the learner had to look', () => {
    let r = made(startRecall(s1, all), '明', 1);
    r = reveal(r, '明');
    expect(clueOf(r, '明')).toBe('full');
    expect(clueOf(made(r, '明', 1), '明')).toBe('half');
  });
  it('starts with less help in a later level, and gives some back after two losses', () => {
    const r = startRecall(s2, all);
    expect([clueOf(r, '明'), clueOf(r, '林')]).toEqual(['whole', 'full']);
    expect(clueOf(retryRecall(r, 1), '明')).toBe('whole');
    expect(clueOf(retryRecall(r, 2), '明')).toBe('half');
  });
  it('knows a discovery from a character already met', () => {
    expect([isDiscovery(all, 'f1', '明'), isDiscovery(all, 'f2', '明'), isDiscovery(all, 'f2', '林')]).toEqual([true, false, true]);
  });
});
describe('reviews', () => {
  const build = (r: ReturnType<typeof startRecall>, s = s1) => reviewsOf(r, s).filter((x) => x.skill === 'build').map((x) => [x.itemId, x.correct, x.hinted]);
  it('separates remembered, guided, helped and never made', () => {
    const r = startRecall(s1, all);
    expect(build(r)).toEqual([['明', false, true]]);
    expect(build(made(r, '明', 9))).toEqual([['明', true, true]]);
    expect(build(made(made(r, '明', 9), '明', 9))).toEqual([['明', true, false]]);
    expect(build(made(reveal(startRecall(s2, all), '明'), '明', 9), s2)).toEqual([['明', false, true], ['林', false, true]]);
  });
  it('counts reading only when the tile was found from its meaning', () => {
    const r = startRecall(s2, all), read = (x: typeof r) => reviewsOf(x, s2).filter((e) => e.skill === 'read').map((e) => e.itemId);
    expect(r.wordOnly).toEqual({ 水: true });
    expect(read(r)).toEqual([]);
    expect(read(lined(r, ['水']))).toEqual(['水']);
    expect(read(uncover(lined(r, ['水']), '水'))).toEqual([]);
  });
});
