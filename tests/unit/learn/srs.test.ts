import { describe, expect, it } from 'vitest';
import type { ReviewEvent, Skill } from '@/contract/types';
import { applyReview, cardKey, dueItems, mastery, type SkillCard } from '@/learn/srs';

const DAY = 86_400_000, T0 = Date.UTC(2026, 0, 1, 9);
const ev = (o: Partial<ReviewEvent> = {}): ReviewEvent => ({ itemId: '日', itemType: 'glyph', skill: 'read', correct: true, ms: 4000, hinted: false, ...o });
type Cards = Record<string, SkillCard>;
const json = (c: Cards): Cards => JSON.parse(JSON.stringify(c));

describe('srs', () => {
  it('keeps skills apart and never mutates', () => {
    const a: Cards = {}; const b = applyReview(a, ev(), T0); const c = applyReview(b, ev({ skill: 'write' }), T0);
    expect(a).toEqual({}); expect(Object.keys(b)).toHaveLength(1); expect(Object.keys(c).sort()).toEqual([cardKey('日', 'read'), cardKey('日', 'write')].sort());
  });
  it('is due on a later day, and survives JSON', () => {
    const b = json(applyReview({}, ev(), T0));
    expect(dueItems(b, T0 + 3600e3, 9)).toHaveLength(0);
    expect(dueItems(b, T0 + 30 * DAY, 9)).toHaveLength(1);
    const d = b[cardKey('日', 'read')].due;
    const n = json(applyReview(b, ev(), d));
    expect(n[cardKey('日', 'read')].due - d).toBeGreaterThan(d - T0);
  });
  it('a miss comes back sooner than a pass, a hinted pass sooner than a clean one', () => {
    const due = (o: Partial<ReviewEvent>) => { let c = applyReview({}, ev(), T0); const d = T0 + 3 * DAY; c = applyReview(c, ev(o), d); return Object.values(c)[0].due; };
    expect(due({ correct: false })).toBeLessThan(due({ hinted: true }));
    expect(due({ hinted: true })).toBeLessThan(due({}));
    expect(due({})).toBeLessThan(due({ ms: 900 }));
  });
  it('repeating within one sitting does not inflate memory, but a miss counts', () => {
    const once = applyReview({}, ev(), T0);
    let many = once; for (let i = 1; i < 6; i++) many = applyReview(many, ev({ ms: 800 }), T0 + i * 60e3);
    expect(many).toEqual(once);
    const missed = applyReview(once, ev({ correct: false }), T0 + 60e3);
    expect(Object.values(missed)[0].due).toBeLessThanOrEqual(Object.values(once)[0].due);
  });
  it('mastery climbs over days, needs every practised skill, and falls after a miss', () => {
    expect(mastery({}, '日')).toBe(0);
    let c: Cards = {}; let now = T0;
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) { for (const skill of ['read', 'write'] as Skill[]) c = json(applyReview(c, ev({ skill }), now)); seen.push(mastery(c, '日')); now = Math.max(...Object.values(c).map((x) => x.due)); }
    expect(seen[0]).toBe(1); expect(seen.at(-1)).toBe(4); expect([...seen].sort()).toEqual(seen);
    expect(mastery(applyReview(c, ev({ skill: 'listen' }), now), '日')).toBe(1);
    expect(mastery(applyReview(c, ev({ correct: false, skill: 'write' }), now), '日')).toBeLessThan(4);
    const one: Cards = { a: Object.values(c)[0] };
    expect(mastery(one, '日')).toBe(3);
  });
  it('limits, spreads over items, and tolerates damaged cards and clocks', () => {
    let c: Cards = {};
    for (const id of ['日', '月', '山']) for (const skill of ['read', 'listen', 'write'] as Skill[]) c = applyReview(c, ev({ itemId: id, skill }), T0);
    expect(new Set(dueItems(c, T0 + 60 * DAY, 3).map((x) => x.itemId)).size).toBe(3);
    const bad: Cards = { [cardKey('日', 'read')]: { itemId: '日', itemType: 'glyph', skill: 'read', due: T0, card: null } };
    expect(() => applyReview(bad, ev(), T0)).not.toThrow();
    expect(mastery(bad, '日')).toBe(1);
    expect(() => applyReview(applyReview({}, ev(), T0), ev({ correct: false }), T0 - 5 * DAY)).not.toThrow();
  });
});
