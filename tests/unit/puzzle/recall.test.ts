import { describe, expect, it } from 'vitest';
import type { Level } from '@/contract/types';
import { createGame } from '@/puzzle/engine';
import { clueOf, isDiscovery, made, retryRecall, reveal, reviewsOf, startRecall, uncover } from '@/puzzle/recall';
import { levels, recipes } from './fixtures';

const [first, second] = levels, s1 = createGame(first, recipes), s2 = createGame(second, recipes), all = [first, second] as Level[];
describe('recipe help', () => {
  it('fades one step each time a character is made unaided', () => {
    const two = { ...s1, recipes: s2.recipes };
    let r = startRecall(two, all);
    const seen = [clueOf(r, '明')];
    for (let i = 0; i < 6; i++) { r = made(r, '明', 1000); seen.push(clueOf(r, '明')); }
    expect(seen).toEqual(['full', 'half', 'whole', 'meaning', 'sound', 'meaning', 'sound']);
  });
  it('never asks by sound alone on a board where only one thing can be made', () => {
    let r = startRecall(s1, all);
    for (let i = 0; i < 9; i++) { r = made(r, '明', 1000); expect(clueOf(r, '明')).not.toBe('sound'); }
    expect(clueOf(r, '明')).toBe('meaning');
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
  it('counts reading only when it was made from its meaning or sound', () => {
    const read = (x: ReturnType<typeof startRecall>) => reviewsOf(x, s1).filter((e) => e.skill === 'read').map((e) => e.itemId);
    let r = startRecall(s1, all);
    for (let i = 0; i < 3; i++) r = made(r, '明', 9);
    expect(clueOf(r, '明')).toBe('meaning');
    expect(read(r)).toEqual([]);
    expect(read(made(reveal(r, '明'), '明', 9))).toEqual([]);
    expect(read(made(r, '明', 9))).toEqual(['明']);
  });
  it('lets a tile that was only named be uncovered', () => {
    const r = startRecall(s2, all);
    expect(r.wordOnly).toEqual({ 水: true });
    expect(uncover(r, '水').wordOnly).toEqual({ 水: false });
    expect(reviewsOf(r, s2).some((e) => e.itemId === '水')).toBe(false); // plain matches never count
  });
});
