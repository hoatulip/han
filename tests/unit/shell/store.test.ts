import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Level, LevelResult, ReviewEvent } from '@/contract/types';
import { blankSave, currentIndex, fadedness, isOpen, mergeSaves, readSave, type Save } from '@/shell/store';

const ev = (itemId: string, over: Partial<ReviewEvent> = {}): ReviewEvent => ({ itemId, itemType: 'glyph', skill: 'read', correct: true, ms: 4000, hinted: false, ...over });
const result = (levelId: string, over: Partial<LevelResult> = {}): LevelResult => ({ levelId, stars: 2, passed: true, score: 10, reviews: [], learned: [], ...over });
/** A store as a new page load sees it. */
const fresh = async () => { vi.resetModules(); return import('@/shell/store'); };

// Earlier page loads are still listening; let them write now rather than during the next test.
beforeEach(() => { vi.restoreAllMocks(); dispatchEvent(new Event('pagehide')); vi.useRealTimers(); localStorage.clear(); });

describe('reading a save', () => {
  it('refuses things that are not saves', () => {
    for (const x of [null, 5, 'x', [], {}, { hello: 1 }]) expect(readSave(x)).toBeNull();
  });
  it('repairs damaged fields and keeps the good ones', () => {
    const s = readSave({ v: 1, levels: { a: { stars: 9 }, b: 'nope', __proto__: { stars: 3 } }, met: { 日: 'x' }, cards: { k: { itemId: '日', skill: 'dance' }, ok: { itemId: '日', itemType: 'glyph', skill: 'read', due: 5, card: {} } },
      days: ['2027-01-01', 'soon', '2027-01-01'], settings: { sfx: 7, music: 'loud', motion: 'wild', text: 'large' } })!;
    expect(s.levels.a).toEqual({ stars: 3, passed: true, best: 0, plays: 1 });
    expect(s.levels.b).toMatchObject({ stars: 0, passed: false });
    expect(Object.keys(s.cards)).toEqual(['ok']);
    expect(s.days).toEqual(['2027-01-01']);
    expect(s.settings).toMatchObject({ sfx: 1, music: 0.35, motion: 'device', text: 'large' });
  });
  it('reads an older version and a newer one without losing levels', () => {
    for (const v of [undefined, 0, 1, 99]) expect(readSave({ v, levels: { 'w1-l1': { stars: 2, passed: true } } })!.levels['w1-l1']!.stars).toBe(2);
  });
  it('round-trips', () => { const s = blankSave(); expect(readSave(JSON.parse(JSON.stringify(s)))).toEqual(s); });
});

describe('merging', () => {
  it('keeps the best of both', () => {
    const a: Save = { ...blankSave(), levels: { x: { stars: 3, passed: true, best: 5, plays: 1 } }, met: { 日: 10 }, days: ['2027-01-02'] };
    const b: Save = { ...blankSave(), levels: { x: { stars: 1, passed: true, best: 9, plays: 4 }, y: { stars: 1, passed: true, best: 0, plays: 1 } }, met: { 日: 5, 月: 7 }, days: ['2027-01-01'] };
    const m = mergeSaves(a, b);
    expect(m.levels.x).toEqual({ stars: 3, passed: true, best: 9, plays: 4 });
    expect(Object.keys(m.levels)).toEqual(['x', 'y']);
    expect(m.met).toEqual({ 日: 5, 月: 7 });
    expect(m.days).toEqual(['2027-01-01', '2027-01-02']);
  });
});

describe('unlocking', () => {
  const ls = ['a', 'b', 'c'].map((id) => ({ kind: 'brush', id, world: 'w1', glyphs: [] }) as Level);
  const withPassed = (...ids: string[]): Save => ({ ...blankSave(), levels: Object.fromEntries(ids.map((id) => [id, { stars: 1, passed: true, best: 0, plays: 1 }])) });
  it('opens the next level on any pass and never closes a passed one', () => {
    expect([0, 1, 2].map((i) => isOpen(withPassed(), ls, i))).toEqual([true, false, false]);
    expect([0, 1, 2].map((i) => isOpen(withPassed('a'), ls, i))).toEqual([true, true, false]);
    expect([0, 1, 2].map((i) => isOpen(withPassed('c'), ls, i))).toEqual([true, false, true]);
  });
  it('a board lost twice no longer stands in the way', () => {
    const board = [{ ...ls[0]!, kind: 'puzzle' } as Level, ls[1]!, ls[2]!];
    const lost = (plays: number, id = 'a'): Save => ({ ...blankSave(), levels: { [id]: { stars: 0, passed: false, best: 0, plays } } });
    expect([isOpen(lost(1), board, 1), currentIndex(lost(1), board)]).toEqual([false, 0]);
    expect([isOpen(lost(2), board, 1), currentIndex(lost(2), board)]).toEqual([true, 1]);
    expect([isOpen(lost(5), ls, 1), currentIndex(lost(5), ls)]).toEqual([false, 0]);   // only boards
  });
  it('counts losses on the spot, and a told loss only once', async () => {
    const a = await fresh();
    a.recordLoss('w1-p2'); a.recordLoss('w1-p2');
    a.recordResult({ levelId: 'w1-p2', stars: 0, passed: false, score: 5, reviews: [], learned: [] }, 'level', Date.now(), true);
    expect(a.save.value.levels['w1-p2']).toMatchObject({ plays: 2, passed: false, best: 5 });
  });
  it('the companion waits at the first unfinished level', () => {
    expect(currentIndex(withPassed(), ls)).toBe(0);
    expect(currentIndex(withPassed('a'), ls)).toBe(1);
    expect(currentIndex(withPassed('a', 'b', 'c'), ls)).toBe(2);
  });
});

describe('colour', () => {
  it('a world goes from faded to full colour', async () => {
    const a = await fresh(), ls = [{ kind: 'brush', id: 'a', world: 'w1', glyphs: [] }] as Level[];
    a.update(() => ({ met: { 日: 1 } }));
    expect(a.fadedness(a.save.value, ls)).toBe(1);           // practice colours cards, never the land
    a.recordResult(result('a'), 'level');
    expect(a.fadedness(a.save.value, ls)).toBe(0);
  });
});

describe('colour that was won', () => {
  it('only ever grows, starts with the light of the opening, and is whole when the guardian wakes', () => {
    const land = Array.from({ length: 8 }, (_, i) => ({ kind: i === 7 ? 'boss' : 'brush', id: `x${i}`, world: 'w1', glyphs: [] })) as unknown as Level[];
    const withPassed = (...got: string[]): Save => ({ ...blankSave(), levels: Object.fromEntries(got.map((id) => [id, { stars: 1, passed: true, best: 0, plays: 1 }])) });
    const at = (n: number): Save => ({ ...withPassed(...land.slice(0, n).map((l) => l.id)), welcomed: true });
    const pale = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => fadedness(at(n), land));
    expect(pale[0]).toBe(0.5);
    for (let i = 1; i < 9; i++) expect(pale[i]!).toBeLessThan(pale[i - 1]!);
    expect(pale[8]).toBe(0);
    expect(fadedness(at(3), land, 'x2')).toBe(pale[2]);
    expect(fadedness({ ...withPassed('x7'), welcomed: true }, land)).toBe(0);
    expect(fadedness(at(0), land.map((l) => ({ ...l, world: 'w2' })) as Level[])).toBe(1);
  });
});

describe('leaving halfway', () => {
  it('keeps the answers once, and nothing else', async () => {
    const a = await fresh(), before = a.save.value, some = [ev('日'), ev('月', { skill: 'listen', correct: false })];
    a.recordLeft(some); a.recordLeft([...some]); a.recordLeft(undefined); a.recordLeft([]);
    const s = a.save.value;
    expect(Object.values(s.cards).map((c) => [c.itemId, c.skill]).sort()).toEqual([['日', 'read'], ['月', 'listen']].sort());
    expect({ ...s, cards: 0 }).toEqual({ ...before, cards: 0 });                          // no level, no day, nobody met
    const once = s.cards;
    a.recordResult(result('w1-l1', { learned: ['日'], reviews: some }), 'level');           // the same answers inside a later result
    expect(a.save.value.cards).toEqual(once);
    expect(Object.keys(a.save.value.met)).toEqual(['日']);
  });
});

describe('recording', () => {
  it('survives a reload, with writes batched', async () => {
    const a = await fresh();
    const write = vi.spyOn(Storage.prototype, 'setItem');
    for (let i = 0; i < 30; i++) a.recordReview(ev('日', { ms: i }));
    expect(write).not.toHaveBeenCalled();
    const news = a.recordResult(result('w1-l1', { learned: ['日', '日', '月'], reviews: [ev('月')] }), 'level');
    expect(news).toEqual({ newSpirits: ['日', '月'], bestStars: true, firstPass: true });
    dispatchEvent(new Event('pagehide'));
    expect(write).toHaveBeenCalledTimes(1);
    const b = await fresh();
    expect(b.save.value.levels['w1-l1']).toMatchObject({ stars: 2, passed: true, plays: 1 });
    expect(Object.keys(b.save.value.met)).toEqual(['日', '月']);
    expect(Object.keys(b.save.value.cards)).toHaveLength(2);
    expect(b.save.value.days).toEqual([b.dayOf(Date.now())]);
  });
  it('counts one event once, however it arrives', async () => {
    const a = await fresh();
    const e = ev('日', { correct: false });
    a.recordReview(e);
    const once = a.save.value.cards;
    a.recordResult(result('x', { reviews: [e] }), 'level');
    expect(a.save.value.cards).toEqual(once);
  });
  it('a worse replay never takes stars away, and a loss never un-passes', async () => {
    const a = await fresh();
    a.recordResult(result('x', { stars: 3 }), 'level');
    a.recordResult(result('x', { stars: 0, passed: false }), 'level');
    expect(a.save.value.levels.x).toMatchObject({ stars: 3, passed: true, plays: 2 });
  });
  it('practice does not touch the map, recall lights a lantern', async () => {
    const a = await fresh();
    a.recordResult(result('practice-日'), 'practice');
    expect(a.save.value.levels).toEqual({});
    a.recordResult(result('recall'), 'recall');
    expect(a.save.value.recalls).toHaveLength(1);
  });
});

describe('when storage fails', () => {
  it('plays on from memory when storage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
    const a = await fresh();
    a.recordResult(result('x'), 'level');
    a.flush();
    expect(a.storageWorks.value).toBe(false);
    expect(a.save.value.levels.x!.passed).toBe(true);
  });
  it('keeps an unreadable save aside and starts fresh', async () => {
    localStorage.setItem('hanling.save', '{broken');
    const a = await fresh();
    expect(a.save.value).toEqual(a.blankSave());
    expect(localStorage.getItem('hanling.save.broken')).toBe('{broken');
  });
});

describe('progress file', () => {
  it('moves progress to another device and rejects other files', async () => {
    const a = await fresh();
    a.recordResult(result('x', { stars: 3, learned: ['日'] }), 'level');
    const text = a.exportText();
    a.resetAll();
    expect(a.save.value.levels).toEqual({});
    expect(a.importText('{"a":1}')).toBe(false);
    expect(a.importText('not json')).toBe(false);
    expect(a.importText(text)).toBe(true);
    expect(a.save.value.levels.x!.stars).toBe(3);
  });
});
