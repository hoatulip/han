import { describe, expect, it } from 'vitest';
import type { BossLevel, BrushLevel, LessonLevel, Locale } from '@/contract/types';
import { allLevels, bossSpec, storyBeats, getGrammar, getGlyph, getSentence, getWord, glyphs } from '@/content';
import { adapt, answer, buildBoss, buildBrush, buildRecall, buildSession, cardsOf, coats, currentStep, fromSoundAlone, glyphOf, glyphsIn, heartsOf, historyBefore, isRetrieval, itemOf, neverAsked, LOOKALIKES, orderOk, plain, progress, result, seconds, seedOf, showsPicture, startRun, waysUsed, type History, type Step, type StepOf } from '@/learn/session';
import { momentOf } from '@/learn/moments';

const CURR = ['日月山水', '人口大小', '火木林明', '你好女子', '我是妈爸', '不很家们', '一二三两个', '吃喝米茶', '鱼有要吗', '马羊鸟狗', '手目耳心', '猫只爱看', '门车上下', '来去在中', '国学文回', '今天年生', '雨雪风的', '了会想和'].map((x) => [...x].filter((c) => glyphs.some((g) => g.id === c)));
const real = allLevels.filter((l): l is LessonLevel => l.kind === 'lesson');
// Glyph-only lessons for the whole curriculum, so this lane's rules are tested even where the content is still arriving.
const cases: { level: LessonLevel; h: (l: Locale) => History }[] = [
  ...real.map((level) => ({ level, h: (l: Locale) => historyBefore(level, l) })),
  ...CURR.map((glyphs, i) => ({ level: { kind: 'lesson', id: `x${i}`, world: 'w1', lesson: 1, glyphs, words: [], sentences: [] } as LessonLevel, h: (locale: Locale) => ({ glyphs: CURR.slice(0, i).flat(), words: [], sentences: [], grammar: [], locale, lessons: i }) })),
];
const SEEDS = 25;
type Case = (typeof cases)[number];
const built = cases.flatMap((c) => (['en', 'vi'] as Locale[]).flatMap((loc) => { const h = c.h(loc); return Array.from({ length: SEEDS }, (_, i) => ({ s: buildSession(c.level, h, i + 1), c, h, seed: i + 1 })); }));
const each = (f: (s: Step[], c: Case, h: History, seed: number) => void) => built.forEach((b) => f(b.s, b.c, b.h, b.seed));

describe('lesson sessions, every lesson, both languages, 25 seeds', { timeout: 60_000 }, () => {
  it('is deterministic and ids are unique', () => {
    const c = cases[0]; expect(buildSession(c.level, c.h('en'), 5)).toEqual(buildSession(c.level, c.h('en'), 5)); expect(buildSession(c.level, c.h('en'), 5)).not.toEqual(buildSession(c.level, c.h('en'), 6));
    each((s) => expect(new Set(s.map((x) => x.id)).size).toBe(s.length));
  });
  it('R-01 most steps are for the learner to do, near half of them from memory, and R-22 a quarter of those from sound alone', () => each((s, c) => {
    const r = s.filter(isRetrieval), doing = s.filter((x) => isRetrieval(x) || x.kind === 'write');
    expect(doing.length / s.length, c.level.id).toBeGreaterThanOrEqual(0.7); expect(r.length / s.length, c.level.id).toBeGreaterThanOrEqual(0.45); expect(r.filter(fromSoundAlone).length / r.length, c.level.id).toBeGreaterThanOrEqual(0.24);
  }));
  it('a first lesson of 15 steps, later ones of 19 or 20 for four characters, never over four minutes', () => each((s, c, h) => {
    if (c.level.id === 'w1-l1') expect(s).toHaveLength(15); else expect(s.length, c.level.id).toBeLessThanOrEqual(c.level.glyphs.length * 3 + 8);
    expect(seconds(s), c.level.id).toBeGreaterThan(100); expect(seconds(s), c.level.id).toBeLessThan(240);
  }));
  it('R-02 each new character is asked two to four times, never twice within three steps', () => each((s, c) => {
    for (const g of c.level.glyphs) {
      expect(s.filter((x) => isRetrieval(x) && glyphsIn(x).includes(g)).length, c.level.id + g).toBeGreaterThanOrEqual(2);
      const at = s.flatMap((x, i) => (isRetrieval(x) && glyphOf(x) === g ? [i] : []));
      expect(at.length, c.level.id + g).toBeLessThanOrEqual(4);
      at.forEach((v, i) => { if (i) expect(v - at[i - 1], `${c.level.id} ${g}`).toBeGreaterThanOrEqual(3); });
    }
    // Nothing is asked twice in a row, characters, words and sentences alike.
    s.forEach((x, i) => { const a = itemOf(x), b = i ? itemOf(s[i - 1]) : undefined; if (a && b && isRetrieval(x) && isRetrieval(s[i - 1])) expect(a.type + a.id, c.level.id).not.toBe(b.type + b.id); });
  }));
  it('the lesson ends when the tiles are painted: not all full before the last answer, all full after it', () => each((s, c) => {
    for (const wrong of [() => false, (i: number) => i % 3 === 0, () => true]) {
      let run = startRun(s), i = 0, before = 0;
      for (let x = currentStep(run); x; x = currentStep(run), i++) {
        expect(c.level.glyphs.every((g) => coats(run, g) === 3), `${c.level.id} at ${i}`).toBe(false);
        run = answer(run, { correct: !isRetrieval(x) || !wrong(i), ms: 1, hinted: false, reviews: [] });
        const now = progress(run); expect(now).toBeGreaterThanOrEqual(before); before = now; if (currentStep(run)) expect(now).toBeLessThan(1);
      }
      expect(c.level.glyphs.map((g) => coats(run, g))).toEqual(c.level.glyphs.map(() => 3)); expect(progress(run)).toBe(1); expect(i).toBeLessThanOrEqual(s.length * 1.7);
    }
  }));
  it('every character is written from memory once in its chapter', () => {
    for (const w of new Set(real.map((l) => l.world))) {
      const all = allLevels.filter((l) => l.world === w), owed = all.flatMap((l) => (l.kind === 'lesson' ? l.glyphs : []));
      const done = all.flatMap((l) => (l.kind === 'lesson' ? buildSession(l, historyBefore(l, 'en'), 3).flatMap((x) => (x.kind === 'write' && x.mode === 'memory' ? [x.glyph] : [])) : l.kind === 'brush' ? l.glyphs : l.kind === 'boss' ? [bossSpec(w).finale.glyph] : []));
      for (const g of owed) { expect(done, w + g).toContain(g); expect(all.flatMap((l) => (l.kind === 'lesson' ? heartsOf(l) : [])).filter((x) => x === g).length).toBeLessThanOrEqual(1); }
    }
  });
  it('meets each character once, in order, traces it at once, and never asks before teaching', () => each((s, c, h) => {
    const met = new Set(h.glyphs), parts = (x: string) => getGlyph(x).parts;
    expect(s.filter((x) => x.kind === 'meet').map((x) => glyphOf(x))).toEqual(c.level.glyphs);
    s.forEach((x, i) => {
      if (x.kind === 'meet') { met.add(x.glyph); expect(s[i + 1]).toMatchObject({ kind: 'write', mode: 'trace', glyph: x.glyph }); return; }
      const shown = x.kind === 'choose' && x.item.type === 'glyph' ? x.options : x.kind === 'match' ? x.glyphs : x.kind === 'cloze' ? x.options : x.kind === 'word' ? x.options : glyphOf(x) ? [glyphOf(x)!] : [];
      for (const g of shown) expect(met.has(g), `${c.level.id} ${x.kind} shows ${g}`).toBe(true);
      if (x.kind === 'parts') for (const p of x.options) expect(met.has(p) || [...met].some((m) => parts(m).includes(p)), p).toBe(true);
    });
  }));
  it('options always hold the answer once, with no second right answer', () => each((s) => s.forEach((x) => {
    if (x.kind === 'choose') {
      expect(x.options.filter((o) => o === x.item.id)).toHaveLength(1); expect(new Set(x.options).size).toBe(x.options.length); expect(x.options.length).toBeGreaterThan(1);
      if (x.item.type === 'glyph') { const a = getGlyph(x.item.id); for (const o of x.options) if (o !== a.id) { expect(getGlyph(o).meaning.en).not.toBe(a.meaning.en); if (x.ask === 'sound') expect(getGlyph(o).pinyin, a.id + o).not.toBe(a.pinyin); } }
    }
    if (x.kind === 'tone') { const t = getGlyph(x.glyph).tone; expect(t).not.toBe(0); expect(x.options).toContain(t); }
    if (x.kind === 'parts') for (const p of getGlyph(x.glyph).parts) expect(x.options).toContain(p);
    if (x.kind === 'word') for (const p of getWord(x.word).glyphs) expect(x.options).toContain(p);
    if (x.kind === 'order') { const sen = getSentence(x.sentence); expect([...x.options].sort()).toEqual(sen.tokens.map(plain).sort()); expect(orderOk(sen, x.options)).toBe(false); }
    if (x.kind === 'cloze') expect(x.options).toContain(plain(getSentence(x.sentence).tokens[x.gap]));
  })));
  it('R-15 at most one reading item in four shows the picture', () => each((s) => {
    const read = s.filter((x) => x.kind === 'choose' && x.ask !== 'sound'); expect(s.filter(showsPicture).length).toBeLessThanOrEqual(Math.max(2, Math.ceil(read.length / 4)));
  }));
  it('R-20 tone items train the contrasts this learner confuses', () => each((s) => s.forEach((x) => { if (x.kind === 'tone' && x.options.length === 2) expect(['1,4', '2,3']).toContain(x.options.join()); })));
  it('B-008 one grammar card in a lesson, two in the last, and no pattern gets a second one', () => each((s, c, h) => {
    const tips = s.flatMap((x) => (x.kind === 'tip' ? [x.grammar] : []));
    expect(tips.length).toBeLessThanOrEqual(c.level.id === 'w6-l3' ? 2 : 1); expect([...tips].sort()).toEqual(cardsOf(c.level, h).sort());
    for (const g of tips) for (const l of real.slice(0, h.lessons)) expect(cardsOf(l)).not.toContain(g);
  }));
  it('R-24 a new pattern is understood before it is built, and its card shows another example in between', () => each((s, c, h) => {
    const sen = (y: Step) => (y.kind === 'choose' && y.item.type === 'sentence' ? y.item.id : undefined), mine = cardsOf(c.level, h);
    s.forEach((x, i) => {
      if (x.kind === 'tip') { const u = s.slice(0, i).map(sen).find((y) => y && getSentence(y).grammar === x.grammar); expect(u, c.level.id).toBeTruthy(); if (c.level.sentences.filter((y) => getSentence(y).grammar === x.grammar).length > 1) expect(x.example).not.toBe(u); }
      if (x.kind === 'order') { const g = getSentence(x.sentence).grammar; expect(mine.includes(g) ? s.slice(0, i).some((y) => y.kind === 'tip' && y.grammar === g) : s.slice(0, i).some((y) => sen(y) === x.sentence), c.level.id).toBe(true); }
    });
  }));
  it('R-08 at most two full writes of a character', () => each((s, c) => {
    for (const g of c.level.glyphs) expect(s.filter((x) => x.kind === 'write' && x.glyph === g).length).toBeLessThanOrEqual(2);
  }));
  it('is not monotonous: never three of one kind of question in a row, ends by making something', () => each((s, c, _h, seed) => {
    const k = (x: Step) => x.kind + ('ask' in x ? x.ask : '') + (x.kind === 'write' ? x.mode : '');
    for (let i = 2; i < s.length; i++) expect(k(s[i]) === k(s[i - 1]) && k(s[i]) === k(s[i - 2]), `${c.level.id} seed ${seed} at ${i}: ${s.map(k)}`).toBe(false);
    expect(['order', 'write', 'word']).toContain(s[s.length - 1].kind);
  }));
  it('R-12 look-alikes never meet as options until one of them is older than this lesson', () => each((s, c, h) => {
    const firsts = new Set<string>();
    for (const x of s) if (x.kind === 'choose' && x.item.type === 'glyph' && !firsts.has(x.item.id) && !h.glyphs.includes(x.item.id)) {
      firsts.add(x.item.id);
      const spare = [...h.glyphs, ...c.level.glyphs].length > 8;
      if (spare) for (const o of x.options) if (o !== x.item.id && !h.glyphs.includes(o)) expect(LOOKALIKES.some((l) => l.includes(o) && l.includes(x.item.id)), `${x.item.id} ${o}`).toBe(false);
    }
  }));
});

describe('boss, brush and recall', { timeout: 60_000 }, () => {
  it('every guardian gives its stated tasks, in 7 beats, and ends on its washed-away character', () => {
    for (const l of allLevels.filter((x): x is BossLevel => x.kind === 'boss')) for (let seed = 1; seed < 30; seed++) {
      const spec = bossSpec(l.world), h = historyBefore(l, 'en'), s = buildBoss(l, h, seed), known = new Set([...h.glyphs, ...l.glyphs]);
      expect(s).toHaveLength(spec.pattern.beats + spec.twist.beats + 1);
      expect(s.at(-1)).toMatchObject({ kind: 'write', mode: 'memory', glyph: spec.finale.glyph, phase: 2 });
      expect(s.slice(0, spec.pattern.beats).map((x) => x.task), `${l.id} ${seed}`).toEqual(Array(spec.pattern.beats).fill(spec.pattern.task));
      if (spec.twist.task !== 'reunion') expect(s.slice(spec.pattern.beats, -1).map((x) => x.task), `${l.id} ${seed}`).toEqual(Array(spec.twist.beats).fill(spec.twist.task));
      else expect(s.slice(spec.pattern.beats, -1).map((x) => x.by)).toEqual(['w1', 'w2', 'w4']);
      for (const x of s) { if ('glyph' in x) expect(known.has(x.glyph)).toBe(true); if (x.kind === 'pair') { expect(x.options).toEqual(expect.arrayContaining(x.glyphs)); expect(x.options).toHaveLength(4); } }
      expect(s.slice(0, -1).some((x) => 'glyph' in x && x.glyph === spec.finale.glyph)).toBe(false);
    }
  });
  it('someone who is always wrong the first time still finishes, in 24 steps or fewer', () => {
    for (const l of allLevels.filter((x): x is BossLevel => x.kind === 'boss')) {
      for (const right of [(s: Step) => !!s.retry, () => false]) { let run = startRun(buildBoss(l, historyBefore(l, 'en'), 1)), n = 0; const seen: Step[] = []; for (let s = currentStep(run); s && n < 60; s = currentStep(run), n++) { seen.push(s); run = answer(run, { correct: right(s), ms: 1, hinted: false, reviews: [] }); } expect(seen.length).toBeLessThanOrEqual(24); expect(seen.at(-1)).toMatchObject({ phase: 2 }); expect(currentStep(run)).toBeUndefined(); }
    }
  });
  it('brush goes trace, help, memory for every character, with one missing stroke along the way', () => {
    for (const l of allLevels.filter((x): x is BrushLevel => x.kind === 'brush')) { const s = buildBrush(l, historyBefore(l, 'en'), 1) as StepOf<'write'>[]; expect(s.filter((x) => (x.kind as string) === 'missing')).toHaveLength(1); for (const g of l.glyphs) expect(s.filter((x) => x.kind === 'write' && x.glyph === g).map((x) => x.mode)).toEqual(['trace', 'help', 'memory']); }
  });
  it('the first guardian rolls stones from the first question on', () => {
    const l = allLevels.find((x): x is BossLevel => x.id === 'w1-boss')!;
    for (let seed = 1; seed < 20; seed++) buildBoss(l, historyBefore(l, 'en'), seed).slice(0, 4).forEach((x) => expect(x).toMatchObject({ kind: 'choose', ask: 'sound', want: 'char', stones: true }));
  });
  it('what a short lesson never asked is offered to Recall, words first, and only once', () => {
    const l = allLevels.find((x) => x.id === 'w2-l1')!, h = historyBefore(l, 'en'), all = neverAsked(h, () => false, 99), some = neverAsked(h, (k) => k === '山水|build', 4);
    expect(new Set(all.map((x) => x.itemId)).size).toBe(all.length); expect(all.every((x) => h.words.includes(x.itemId) || h.sentences.includes(x.itemId))).toBe(true);
    expect(some).toHaveLength(4); expect(some.map((x) => x.itemId)).not.toContain('山水'); expect(buildRecall(some, h, 1)).toHaveLength(4);
  });
  it('thirty recalls over the same 12 items: no two lists alike, and no item asked the same way twice running', () => {
    const l = allLevels.find((x) => x.id === 'w2-l3')!, h = historyBefore(l, 'en'), skills = ['read', 'listen', 'build', 'write'] as const;
    const due = [...h.glyphs.slice(0, 7).map((itemId, i) => ({ itemId, itemType: 'glyph' as const, skill: getGlyph(itemId).parts.length === 2 ? skills[2] : skills[(i * 3) % 4] === 'build' ? skills[0] : skills[(i * 3) % 4] })), ...h.words.slice(0, 2).map((itemId, i) => ({ itemId, itemType: 'word' as const, skill: skills[i] })), ...h.sentences.slice(0, 3).map((itemId, i) => ({ itemId, itemType: 'sentence' as const, skill: skills[i] }))];
    expect(due).toHaveLength(12);
    const lists = new Set<string>(); let last: Record<string, string> = {};
    for (let day = 0; day < 30; day++) {
      const s = buildRecall(due, h, seedOf(`recall 2027-1-${day}`), last), now = waysUsed(s); expect(s).toHaveLength(12);
      for (const [k, v] of Object.entries(now)) if (v !== 'parts') expect(v, k).not.toBe(last[k]);
      lists.add(s.map((x) => x.way!.key + x.way!.how).join()); last = { ...last, ...now };
    }
    expect(lists.size).toBe(30);
  });
  it('a miss leads back to its moment in the story, and only to moments already reached', () => {
    const at = (id: string) => allLevels.findIndex((l) => l.id === id);
    for (const b of storyBeats) for (const l of b.lines) if (l.zh && b.when.startsWith('after:')) {
      const step = { id: 'x', kind: 'order', sentence: l.zh, ask: 'meaning', options: [] } as unknown as Step, n = at(b.when.slice(6));
      expect(momentOf(step, n)?.sentence.id).toBeUndefined(); expect(momentOf(step, n + 1)?.sentence.id).toBe(l.zh);
    }
    const big = { id: 'y', kind: 'write', glyph: '大', mode: 'memory' } as unknown as Step; expect(momentOf(big, at('w3-l1'))?.sentence.tokens.join('')).toContain('大');
  });
  it('recall makes one step per due item, tolerates unknown ids, and stays short', () => {
    const h = historyBefore(allLevels[0], 'en');
    const due = [...CURR.flat()].map((itemId, i) => ({ itemId, itemType: 'glyph' as const, skill: (['read', 'listen', 'write', 'build'] as const)[i % 4] }));
    const s = buildRecall([{ itemId: '??', itemType: 'glyph', skill: 'write' }, ...due], h, 3); expect(s).toHaveLength(Math.min(12, due.length));
    expect(buildRecall([], h, 1)).toEqual([]);
    expect(buildRecall([{ itemId: '日', itemType: 'glyph', skill: 'read' }], h, 1)).toHaveLength(1);
  });
});

describe('running a session', () => {
  const level = real[0], h = historyBefore(level, 'en');
  const play = (right: (s: Step, n: number) => boolean) => { let run = startRun(buildSession(level, h, 2)), n = 0; const seen: Step[] = [], p: number[] = []; for (let s = currentStep(run); s && n < 300; s = currentStep(run)) { seen.push(s); run = answer(run, { correct: right(s, n++), ms: 1, hinted: false, reviews: [] }); p.push(progress(run)); } return { run, seen, p }; };
  it('a perfect run has no repeats and three stars', () => { const { run, seen, p } = play(() => true); expect(seen).toHaveLength(run.planned); expect(result(level, run)).toMatchObject({ stars: 3, score: 100, passed: true }); expect(p.at(-1)).toBe(1); });
  it('R-09 a miss returns three to six steps later and the session always ends', () => {
    let first = true; const { seen } = play((s) => { if (isRetrieval(s) && first) { first = false; return false; } return true; });
    const i = seen.findIndex(isRetrieval), j = seen.findIndex((s) => s.id === seen[i].id + 'r1'); expect(j - i).toBeGreaterThanOrEqual(3); expect(j - i).toBeLessThanOrEqual(6);
    const bad = play((s) => !isRetrieval(s)); expect(bad.seen.length).toBeLessThan(100); expect(result(level, bad.run).stars).toBe(1); for (let k = 1; k < bad.p.length; k++) expect(bad.p[k]).toBeGreaterThanOrEqual(bad.p[k - 1]);
  });
  it('日 written in the opening is recalled, not taught again', () => {
    for (let seed = 1; seed < 40; seed++) {
      const s = buildSession(level, h, seed, ['日']), sun = s.filter((x) => glyphOf(x) === '日');
      expect(s).toHaveLength(14); expect(s[0]).toMatchObject({ kind: 'missing', glyph: '日' }); expect(sun.every(isRetrieval)).toBe(true); expect(s.filter((x) => x.kind === 'meet').map(glyphOf)).toEqual(['月', '山', '水']);
      const at = s.flatMap((x, i) => (isRetrieval(x) && glyphOf(x) === '日' ? [i] : [])); at.forEach((v, i) => { if (i) expect(v - at[i - 1]).toBeGreaterThanOrEqual(3); });
    }
  });
  it('a miss never lands between meeting a character and writing it, nor comes straight back', () => {
    each((steps, c, _h, seed) => { if (seed > 8) return; for (let bad = 0; bad < steps.length; bad++) { if (!isRetrieval(steps[bad])) continue; let run = startRun(steps); for (let i = 0; i <= bad; i++) run = answer(run, { correct: i !== bad, ms: 1, hinted: false, reviews: [] });
      const at = run.queue.findIndex((x) => x.retry); if (at < 0) { expect(bad, c.level.id).toBeGreaterThanOrEqual(steps.length - 3); continue; }
      expect(at - bad).toBeGreaterThanOrEqual(3); expect(at - bad).toBeLessThanOrEqual(7); expect(run.queue[at - 1].kind, c.level.id).not.toBe('meet'); } });
  });
  it('three stars only when nothing was missed, passed over, or written with help', () => {
    const go = (f: (s: Step, i: number) => Partial<{ correct: boolean; hinted: boolean; skipped: boolean }>) => { let run = startRun(buildSession(level, h, 2)), i = 0; for (let s = currentStep(run); s; s = currentStep(run)) run = answer(run, { correct: true, hinted: false, ms: 1, reviews: [], ...f(s, i++) }); return result(level, run).stars; };
    expect(go(() => ({}))).toBe(3); expect(go((s) => ({ correct: s.kind !== 'tone' }))).toBe(2); expect(go((s, i) => ({ skipped: i === 1 }))).toBe(2); expect(go((s) => ({ hinted: s.kind === 'write' && s.mode === 'memory' }))).toBe(2); expect(go((s) => ({ hinted: s.kind === 'write' && s.mode === 'trace' }))).toBe(3);
  });
  it('R-11 offers fewer choices to someone who is struggling', () => {
    let run = startRun(buildSession(level, h, 2)); const steps = run.queue;
    for (let i = 0; i < 18; i++) run = answer(run, { correct: false, ms: 1, hinted: false, reviews: [] });
    const big = steps.find((s): s is StepOf<'choose'> => s.kind === 'choose' && s.options.length >= 3)!; const small = adapt(big, run) as StepOf<'choose'>;
    expect(small.options).toHaveLength(2); expect(small.options).toContain(big.item.id);
  });
  it('accepts other right orders and ignores punctuation on tokens', () => {
    const s = { tokens: ['山', '大，', '人', '小'], altOrders: [['人', '小，', '山', '大']] } as any;
    expect(orderOk(s, ['山', '大', '人', '小'])).toBe(true); expect(orderOk(s, ['人', '小', '山', '大'])).toBe(true); expect(orderOk(s, ['大', '山', '人', '小'])).toBe(false);
  });
});
