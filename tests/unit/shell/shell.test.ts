import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Level, ReviewEvent, StoryBeat, World } from '@/contract/types';
import { shell } from '@/i18n/strings/shell';
import { glyphs, storyBeats, worlds } from '@/content';
import { between, canDo, gloss, layoutMap, pathThrough } from '@/shell/levels';
import { dueAfter, dueArrival, replayable } from '@/shell/story';
import { giftOf, nameOf } from '@/shell/screens/Story';
import { lanterns, months } from '@/shell/growth';
import { fromHash, toHash, type Route } from '@/shell/router';
import { guessLocale } from '@/shell/prefs';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const source = files('src/shell').filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');

describe('strings', () => {
  it('every key the shell uses exists', () => {
    const used = [...source.matchAll(/'shell\.([\w.-]+)'/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(60);
    expect(used.filter((k) => !(k in shell))).toEqual([]);
  });
  it('every key with a changing ending has all its endings', () => {
    const want = ['lesson', 'puzzle', 'brush', 'boss'].flatMap((k) => [`kind.${k}`, `intro.${k}`, `lostTip.${k}`])
      .concat([0, 1, 2, 3].map((n) => `stage.${n}`), [0, 1, 2, 3, 4].map((n) => `growth.${n}`), ['attested', 'debated', 'later-form'].map((k) => `sure.${k}`),
        ['read', 'listen', 'write', 'build'].flatMap((k) => [`skill.${k}`, `can.${k}`]), ['won1', 'won2', 'won3'], ['sfx', 'music', 'voice'].map((k) => `volume.${k}`));
    expect(want.filter((k) => !(k in shell))).toEqual([]);
  });
  it('both languages are present, use the same blanks and no long dashes', () => {
    for (const [k, v] of Object.entries(shell)) {
      const blanks = (x: string) => [...new Set(x.match(/\{\w+\}/g) ?? [])].sort();
      expect(v.en, k).toBeTruthy(); expect(v.vi, k).toBeTruthy();
      expect(blanks(v.vi), k).toEqual(blanks(v.en));
      expect(v.en + v.vi, k).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe('map layout', () => {
  const w = (id: string, n: number) => ({ ...worlds[0]!, id, levels: Array.from({ length: n }, () => worlds[0]!.levels[0]!) }) as World;
  it('stacks worlds upwards without overlap and keeps every landmark inside its world', () => {
    const { sections, height } = layoutMap([w('w1', 8), w('w2', 8), w('w3', 4)]);
    expect(sections.map((s) => s.start)).toEqual([0, 8, 16]);
    expect(sections[0]!.height).toBe(1320);            // the size the art lane paints to
    sections.forEach((s, i) => {
      expect(s.bottom).toBe(i ? sections[i - 1]!.bottom + sections[i - 1]!.height : 0);
      // 46 out from the road plus half a landmark must stay inside the 400-wide painting.
      for (const p of s.spots) { expect(Math.abs(p.x) + 46 + 52).toBeLessThanOrEqual(200); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(s.height); }
    });
    expect(height).toBe(sections.reduce((n, s) => n + s.height, 0));
  });
  it('walks along the road it draws', () => {
    expect(between({ x: 0, y: 0 }, { x: 10, y: 100 }, 0)).toEqual({ x: 0, y: 0 });
    expect(between({ x: 0, y: 0 }, { x: 10, y: 100 }, 0.5)).toEqual({ x: 5, y: 50 });
    expect(between({ x: 0, y: 0 }, { x: 10, y: 100 }, 1)).toEqual({ x: 10, y: 100 });
  });
  it('draws the path from the bottom up', () => expect(pathThrough([{ x: 0, y: 0 }, { x: 10, y: 100 }], 100)).toBe('M0 100C0 50 10 50 10 0'));
});

describe('results and growth', () => {
  const e = (itemId: string, skill: ReviewEvent['skill'], correct = true, hinted = false): ReviewEvent => ({ itemId, itemType: 'glyph', skill, correct, ms: 1, hinted });
  it('claims only what was shown at the end, without help', () => {
    expect(canDo({ reviews: [e('日', 'read', false), e('日', 'read'), e('月', 'read'), e('月', 'read', false), e('山', 'write', true, true), e('山', 'build')] }))
      .toEqual({ read: ['日'], listen: [], write: [], build: ['山'] });
  });
  it('lanterns fill a string and begin again without going dark', () => {
    expect([0, 1, 7, 8, 14, 15].map((n) => lanterns(n))).toEqual([{ lit: 0, strings: 0 }, { lit: 1, strings: 0 }, { lit: 7, strings: 0 }, { lit: 1, strings: 1 }, { lit: 7, strings: 1 }, { lit: 1, strings: 2 }]);
  });
  it('each month keeps its plant', () => {
    expect(months(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-02-03')).toEqual([{ month: '2027-02', days: 0 }, { month: '2027-01', days: 1 }, { month: '2026-12', days: 2 }]);
  });
});

describe('story', () => {
  const beat = (id: string, when: StoryBeat['when'], world: 'w1' | 'w2' = 'w1'): StoryBeat => ({ id, world, when, lines: [{ who: 'otter', text: { en: 'a', vi: 'b' } }] });
  const all = [beat('a', 'arrive'), beat('b', 'after:l1'), beat('c', 'after:l2'), beat('d', 'boss-intro'), beat('e', 'arrive', 'w2')];
  const ls = ['l1', 'l2', 'l3'].map((id) => ({ kind: 'brush', id, world: 'w1', glyphs: [] }) as Level).concat({ kind: 'brush', id: 'm1', world: 'w2', glyphs: [] });
  it('plays the beat after the level just passed, and never a backlog', () => {
    expect(dueAfter(all, [], ls, 0, false)).toEqual([]);
    expect(dueAfter(all, [], ls, 1, false).map((b) => b.id)).toEqual(['b']);
    expect(dueAfter(all, [], ls, 2, false).map((b) => b.id)).toEqual(['c']);
    expect(dueAfter(all, ['c'], ls, 2, false)).toEqual([]);
    expect(dueArrival(all, [], 'w2').map((b) => b.id)).toEqual(['e']);
    expect(dueArrival(all, ['e'], 'w2')).toEqual([]);
  });
  it('can replay what was seen and what was missed, not what is still to come', () => {
    expect(replayable(all, ['a'], 'w1', (id) => id === 'l1').map((b) => b.id)).toEqual(['a', 'b']);
  });
  it('every speaker in the real story has a name in both languages', () => {
    for (const b of storyBeats) for (const l of b.lines) expect(nameOf(l.who, b.world), `${b.id} ${l.who}`).not.toMatch(/^(guardian|mo|dot|jing|bai|weaver)/);
  });
  it('five guardians give a tool', () => expect(worlds.map((w) => giftOf(w.id)?.id)).toEqual(['inkstone', 'inkstick', 'ladle', 'whisker', 'paper', undefined]));
});

describe('short meanings', () => {
  it('never cut a bracket in half', () => {
    expect(['sun, day', 'rice (uncooked)', '(số nhiều, chỉ người)', 'hai (khi đếm đồ vật, người)', 'của; (trợ từ)'].map(gloss)).toEqual(['sun', 'rice', '(số nhiều, chỉ người)', 'hai', 'của']);
    for (const g of glyphs) for (const l of ['en', 'vi'] as const) expect(gloss(g.meaning[l]), g.id).toMatch(/^[^()]+$|^\(.+\)$/);
  });
});

describe('routes', () => {
  it('survive the address bar', () => {
    const all: Route[] = [{ at: 'map', level: undefined }, { at: 'map', level: 'w1-l1' }, { at: 'play', level: 'w1-p1' }, { at: 'scroll', glyph: '日' }, { at: 'story', world: 'w1' }, { at: 'write', glyph: '好' }, { at: 'recall', go: true }, { at: 'recall', go: false }, { at: 'settings' }];
    for (const r of all) expect(fromHash(toHash(r))).toEqual(r);
    expect(fromHash('#/nowhere')).toBeNull();
    expect(fromHash('#/scroll/%E0%A4%A')).toEqual({ at: 'scroll', glyph: undefined });
  });
  it('guesses the language from the device', () => {
    expect(guessLocale(['vi-VN', 'en'])).toBe('vi'); expect(guessLocale(['fr', 'vi'])).toBe('vi'); expect(guessLocale(['en-GB', 'vi'])).toBe('en'); expect(guessLocale(['fr'])).toBe('en');
  });
});
