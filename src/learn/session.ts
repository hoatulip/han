// Builds and runs a learning session. Pure and seeded: same level, history and seed give the same steps.
// Rule numbers (R-01 ...) refer to docs/research/DESIGN-RULES.md.
import type { BossLevel, BossSpec, BossTask, BrushLevel, Glyph, LessonLevel, Level, Locale, ReviewEvent, Sentence, Skill, Word, WorldId } from '@/contract/types';
import { allLevels, bossSpec, getGlyph, getGrammar, getSentence, getWord, glyphs, sentences, words } from '@/content';

export type ItemType = ReviewEvent['itemType'];
export interface ItemRef { type: ItemType; id: string }
type Base = { id: string; retry?: number; /** boss fights: 0 attack, 1 twist, 2 finish */ phase?: 0 | 1 | 2; task?: BossTask; /** in the reunion, the guardian who helps */ by?: WorldId; /** stays last */ pin?: boolean; /** recall: which item and skill is due, and how it is asked today */ way?: { key: string; how: string } };
export type Step = Base & (
  | { kind: 'meet'; glyph: string; morph: boolean; onBoard: boolean; newParts: string[] }
  | { kind: 'write'; glyph: string; mode: 'trace' | 'help' | 'memory'; last?: boolean }
  | { kind: 'missing'; glyph: string; stroke: number }
  | { kind: 'tip'; grammar: string; example: string }
  | { kind: 'choose'; item: ItemRef; ask: 'oracle' | 'meaning' | 'char' | 'sound'; want: 'char' | 'meaning'; options: string[]; /** the character shows for a moment, then hides */ peek?: boolean }
  | { kind: 'pair'; glyphs: [string, string]; options: string[] }
  | { kind: 'tone'; glyph: string; options: (1 | 2 | 3 | 4)[] }
  | { kind: 'match'; glyphs: string[]; order: string[] }
  | { kind: 'parts'; glyph: string; options: string[] }
  | { kind: 'word'; word: string; ask: 'meaning' | 'sound'; options: string[] }
  | { kind: 'order'; sentence: string; ask: 'meaning' | 'sound'; options: string[] }
  | { kind: 'cloze'; sentence: string; gap: number; options: string[] }
);
export type StepKind = Step['kind'];
export type StepOf<K extends StepKind> = Extract<Step, { kind: K }>;

/** What the learner has been taught before this session. */
export interface History { glyphs: string[]; words: string[]; sentences: string[]; grammar: string[]; locale: Locale; lessons: number }

// ---------- small tools ----------
export type Rng = () => number;
export const rng = (seed: number): Rng => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const seedOf = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); return h >>> 0; };
export function shuffle<T>(list: readonly T[], r: Rng): T[] { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Token text without punctuation: two-clause sentences carry a comma on the token. */
export const plain = (token: string) => token.replace(/[，。？！、,.?!\s]/g, '');
export const hanziOf = (text: string) => [...plain(text)];
const toneless = (p: string) => p.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC').toLowerCase();
const uniq = <T,>(a: T[]) => [...new Set(a)];

/** Characters learners mix up. Kept apart at first, then contrasted on purpose (R-12). */
export const LOOKALIKES: string[][] = [['日', '目', '白'], ['大', '天'], ['人', '八', '大', '个'], ['木', '禾', '米', '林', '本'], ['马', '鸟'], ['子', '了', '好', '学'], ['手', '看'], ['爸', '爱'], ['妈', '吗'],
  ['门', '们'], ['车', '年'], ['今', '会'], ['日', '月', '明'], ['上', '下'], ['二', '三', '一'], ['山', '出'], ['水', '小', '木'], ['回', '国', '口'], ['狗', '猫'], ['雨', '雪'], ['吃', '喝', '吗'], ['我', '找'], ['不', '木'], ['火', '人'], ['和', '想'], ['来', '米'], ['去', '会'], ['在', '有'], ['是', '明']];
/** Never offered against each other in a gap: in speech both can be right, or the difference needs a longer explanation. */
const BOTH_FIT = [['个', '只'], ['二', '两'], ['会', '要', '想'], ['是', '很'], ['爱', '想', '要']];
const look = (a: string, b: string) => LOOKALIKES.some((s) => s.includes(a) && s.includes(b));

// ---------- history from the curriculum ----------
export function historyBefore(level: Level, locale: Locale, levels: Level[] = allLevels): History {
  const at = levels.findIndex((l) => l.id === level.id);
  const h: History = { glyphs: [], words: [], sentences: [], grammar: [], locale, lessons: 0 };
  for (const l of levels.slice(0, at < 0 ? 0 : at)) if (l.kind === 'lesson') {
    h.lessons++; h.glyphs.push(...l.glyphs); h.words.push(...l.words); h.sentences.push(...l.sentences);
  }
  h.glyphs = uniq(h.glyphs); h.words = uniq(h.words); h.sentences = uniq(h.sentences);
  h.grammar = uniq(h.sentences.map((s) => getSentence(s).grammar));
  return h;
}
const onBoardBefore = (glyph: string, level: Level) => {
  const at = allLevels.findIndex((l) => l.id === level.id);
  return allLevels.slice(0, Math.max(0, at)).some((l) => l.kind === 'puzzle' && l.fusions.includes(glyph));
};

// ---------- distractors ----------
const sharesMeaning = (a: { meaning: Glyph['meaning'] }, b: { meaning: Glyph['meaning'] }) =>
  (['en', 'vi'] as const).some((k) => { const B = b.meaning[k].toLowerCase().split(/[,;/()]\s*/).map((x) => x.trim()).filter(Boolean); return a.meaning[k].toLowerCase().split(/[,;/()]\s*/).some((x) => x.trim() && B.includes(x.trim())); });

/** Wrong answers worth choosing between. `contrast` turns look-alikes on, once the learner has met both characters before. */
export function distractors(id: string, pool: string[], n: number, by: 'sound' | 'shape', contrast: (other: string) => boolean, r: Rng): string[] {
  const g = getGlyph(id);
  return uniq(pool).filter((x) => x !== id).map(getGlyph)
    .filter((x) => !sharesMeaning(g, x) && !(by === 'sound' && x.pinyin === g.pinyin))
    .map((x) => {
      let s = r() * 1.2;
      const alike = look(id, x.id);
      if (by === 'sound') { if (toneless(x.pinyin) === toneless(g.pinyin)) s += 4; else if (toneless(x.pinyin)[0] === toneless(g.pinyin)[0]) s += 1; }
      if (alike) s += contrast(x.id) ? 3 : -3;
      if (x.parts.some((p) => g.parts.includes(p) || p === g.id) || g.parts.includes(x.id)) s += contrast(x.id) ? 1.5 : -1;
      if (Math.abs(x.strokes - g.strokes) <= 1) s += 0.5;
      return { id: x.id, s };
    }).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.id);
}

// ---------- step makers ----------
const TONE_PAIR: Record<1 | 2 | 3 | 4, 1 | 2 | 3 | 4> = { 1: 4, 2: 3, 3: 2, 4: 1 };
/** Contrasts to train first, by first language (R-20). */
const FIRST_TONES: Record<Locale, number[]> = { en: [2, 3], vi: [1, 4] };

export class Maker {
  private n = 0;
  constructor(private r: Rng, private level: Level, private h: History, private pool: string[]) {}
  private id(k: string) { return `${k}-${this.n++}`; }
  private old = (x: string) => this.h.glyphs.includes(x);
  setPool(p: string[]) { this.pool = p; }

  glyph(id: string, ask: 'oracle' | 'meaning' | 'char' | 'sound', want: 'char' | 'meaning', count = 4): Step | undefined {
    const wrong = distractors(id, this.pool, count - 1, ask === 'sound' ? 'sound' : 'shape', (o) => this.old(o) || this.old(id), this.r);
    return wrong.length ? { id: this.id('c'), kind: 'choose', item: { type: 'glyph', id }, ask, want, options: shuffle([id, ...wrong], this.r) } : undefined;
  }
  tone(id: string): Step | undefined {
    const t = getGlyph(id).tone;
    if (t === 0) return undefined; // K-8: particles have no tone to identify
    const four = this.h.lessons >= 9 && this.r() < 0.5;
    return { id: this.id('t'), kind: 'tone', glyph: id, options: four ? [1, 2, 3, 4] : ([t, TONE_PAIR[t]].sort() as (1 | 2 | 3 | 4)[]) };
  }
  write(glyph: string, mode: 'trace' | 'help' | 'memory', last?: boolean): Step { return { id: this.id('w'), kind: 'write', glyph, mode, last }; }
  /** Two characters flash past and are picked back in the same order. */
  pair(a: string, b: string): Step {
    const wrong = uniq([...distractors(a, this.pool, 3, 'shape', this.old, this.r), ...distractors(b, this.pool, 3, 'shape', this.old, this.r)]).filter((x) => x !== a && x !== b).slice(0, 2);
    return { id: this.id('pp'), kind: 'pair', glyphs: [a, b], options: shuffle([a, b, ...wrong], this.r) };
  }
  /** The character with one stroke left out; the learner writes just that one. Name and meaning are shown, so only one stroke fits. */
  missing(glyph: string): Step | undefined {
    const n = getGlyph(glyph).strokes;
    return n < 3 ? undefined : { id: this.id('x'), kind: 'missing', glyph, stroke: 1 + Math.floor(this.r() * (n - 1)) };
  }
  meet(glyph: string): Step {
    const g = getGlyph(glyph);
    // A picture morph only where the character really was a picture or a sign (R-15). Others are shown as parts joining.
    const morph = g.parts.length < 2 || ['pictograph', 'ideograph', 'loan'].includes(g.kind);
    // Parts nobody has introduced yet get their own short card first (R-13).
    const known = new Set([...this.pool, ...this.pool.flatMap((x) => getGlyph(x).parts)]);
    return { id: this.id('m'), kind: 'meet', glyph, morph, onBoard: onBoardBefore(glyph, this.level), newParts: uniq(g.parts).filter((x) => !known.has(x)) };
  }
  match(list: string[]): Step | undefined {
    const ok: string[] = [];
    for (const x of list) if (!ok.some((y) => sharesMeaning(getGlyph(x), getGlyph(y)))) ok.push(x);
    return ok.length < 3 ? undefined : { id: this.id('p'), kind: 'match', glyphs: shuffle(ok.slice(0, 4), this.r), order: shuffle(ok.slice(0, 4), this.r) };
  }
  parts(id: string): Step | undefined {
    const g = getGlyph(id);
    if (g.parts.length !== 2) return undefined;
    const known = uniq([...this.pool, ...this.pool.flatMap((x) => getGlyph(x).parts)]).filter((x) => !g.parts.includes(x) && x !== id && getGlyph(x).parts.length === 0);
    // No other pair on the table may also make a character we know.
    const wrong = shuffle(known, this.r).filter((x) => !g.parts.some((p) => glyphs.some((y) => y.parts.length === 2 && y.parts.includes(p) && y.parts.includes(x)))).slice(0, 2);
    return { id: this.id('b'), kind: 'parts', glyph: id, options: shuffle([...g.parts, ...wrong], this.r) };
  }
  word(id: string, ask: 'meaning' | 'sound'): Step | undefined {
    const w = getWord(id);
    if (w.glyphs.length < 2) return undefined;
    const wrong = distractors(w.glyphs[0], this.pool.filter((x) => !w.glyphs.some((y) => y === x || getGlyph(y).pinyin === getGlyph(x).pinyin)), 4 - Math.min(3, w.glyphs.length), 'shape', this.old, this.r);
    return { id: this.id('wb'), kind: 'word', word: id, ask, options: shuffle([...w.glyphs, ...wrong], this.r) };
  }
  chooseWord(id: string, ask: 'meaning' | 'char' | 'sound', want: 'char' | 'meaning', among: string[]): Step | undefined {
    const w = getWord(id);
    const wrong = shuffle(uniq(among).filter((x) => x !== id && !sharesMeaning(w, getWord(x)) && getWord(x).pinyin !== w.pinyin), this.r).slice(0, 3);
    return wrong.length ? { id: this.id('cw'), kind: 'choose', item: { type: 'word', id }, ask, want, options: shuffle([id, ...wrong], this.r) } : undefined;
  }
  understand(id: string, ask: 'char' | 'sound', among: string[]): Step | undefined {
    const s = getSentence(id), mine = new Set(s.tokens.flatMap(hanziOf));
    // The closest sentences make the learner read the whole line, not one word of it.
    const near = uniq(among).filter((x) => x !== id && !sharesMeaning(s, getSentence(x)))
      .map((x) => { const t = getSentence(x).tokens.flatMap(hanziOf); return { x, k: t.filter((c) => mine.has(c)).length / t.length + this.r() * 0.3 }; })
      .sort((a, b) => b.k - a.k).slice(0, 2).map((x) => x.x);
    return near.length ? { id: this.id('u'), kind: 'choose', item: { type: 'sentence', id }, ask, want: 'meaning', options: shuffle([id, ...near], this.r) } : undefined;
  }
  tip(grammar: string, example: string): Step { return { id: this.id('g'), kind: 'tip', grammar, example }; }
  order(id: string, ask: 'meaning' | 'sound'): Step | undefined {
    const t = getSentence(id).tokens.map(plain);
    if (t.length < 2) return undefined;
    let o = shuffle(t, this.r);
    for (let i = 0; i < 8 && orderOk(getSentence(id), o); i++) o = shuffle(t, this.r);
    return { id: this.id('o'), kind: 'order', sentence: id, ask, options: o };
  }
  cloze(id: string): Step | undefined {
    const s = getSentence(id), t = s.tokens.map(plain);
    const spots = t.map((x, i) => i).filter((i) => t[i].length === 1 && this.pool.includes(t[i]));
    if (t.length < 3 || !spots.length) return undefined;
    const gap = spots[Math.floor(this.r() * spots.length)];
    // Words of the same sentence are left out: they would make the gap a puzzle about the line, not the word.
    const wrong = distractors(t[gap], this.pool.filter((x) => !t.join('').includes(x) && !BOTH_FIT.some((b) => b.includes(x) && b.includes(t[gap]))), 2, 'shape', this.old, this.r);
    return wrong.length ? { id: this.id('z'), kind: 'cloze', sentence: id, gap, options: shuffle([t[gap], ...wrong], this.r) } : undefined;
  }
}

export const orderOk = (s: Sentence, tokens: string[]) => [s.tokens, ...(s.altOrders ?? [])].some((o) => o.length === tokens.length && o.every((x, i) => plain(x) === plain(tokens[i])));

// ---------- what a step asks of memory ----------
export const isRetrieval = (s: Step) => !(s.kind === 'meet' || s.kind === 'tip' || (s.kind === 'write' && s.mode === 'trace'));
export const fromSoundAlone = (s: Step) => s.kind === 'tone' || ('ask' in s && s.ask === 'sound');
export const showsPicture = (s: Step) => s.kind === 'choose' && s.ask === 'oracle';
/** The single glyph a step retrieves, if it is about one glyph. */
export const glyphOf = (s: Step): string | undefined =>
  s.kind === 'choose' ? (s.item.type === 'glyph' ? s.item.id : undefined) : s.kind === 'tone' || s.kind === 'parts' || s.kind === 'write' || s.kind === 'missing' || s.kind === 'meet' ? s.glyph : undefined;
export const skillOf = (s: Step): Skill =>
  s.kind === 'write' || s.kind === 'missing' ? 'write' : s.kind === 'tone' || (s.kind === 'choose' && s.ask === 'sound') ? 'listen' : s.kind === 'choose' || s.kind === 'match' || s.kind === 'pair' ? 'read' : 'build';
/** What a step tests, for the review record. */
export const itemOf = (s: Step): ItemRef | undefined =>
  s.kind === 'choose' ? s.item : s.kind === 'word' ? { type: 'word', id: s.word } : s.kind === 'order' || s.kind === 'cloze' ? { type: 'sentence', id: s.sentence }
    : s.kind === 'tone' || s.kind === 'parts' || s.kind === 'write' || s.kind === 'missing' ? { type: 'glyph', id: s.glyph } : undefined;

const GAP = 3; // two other steps in between (R-02)
/** `drop`: may be left out when the lesson gets long, highest first. */
type Item = { step: Step | undefined; tier: number; after?: string[]; drop?: number };
/** Seconds a step takes a beginner, feedback included. */
const SECONDS: Record<StepKind, number> = { meet: 14, write: 9, tip: 9, choose: 6, tone: 6, match: 14, pair: 9, parts: 8, word: 8, order: 11, cloze: 8, missing: 6 };
export const seconds = (steps: Step[]) => steps.reduce((n, s) => n + SECONDS[s.kind], 0);
const look_ = (s: Step) => s.kind + ('ask' in s ? s.ask : '') + (s.kind === 'write' ? s.mode : '');
const touches = (s: Step, g: string) => glyphOf(s) === g || (s.kind === 'match' && s.glyphs.includes(g));

/** How far an order is from the rules. 0 is what we want. */
function faults(out: Step[]): number {
  let n = 0;
  out.forEach((s, i) => {
    const g = glyphOf(s), it = itemOf(s);
    for (let k = 1; k < GAP && i - k >= 0; k++) {
      const q = out[i - k];
      if (g && isRetrieval(s) && isRetrieval(q) && glyphOf(q) === g) n += 10;
      else if (it && it.type !== 'glyph' && itemOf(q)?.id === it.id) n += 4;
      else if (g && isRetrieval(s) && isRetrieval(q) && touches(q, g)) n += 1;
    }
    if (i > 1 && look_(s) === look_(out[i - 1]) && look_(s) === look_(out[i - 2])) n += 10;
  });
  return n;
}

/** Places steps so hard ones come late, one glyph never comes straight back, and kinds alternate. Tries a few orders and keeps the best. */
function arrange(before: Step[], items: Item[], r: Rng, end?: Step): Step[] {
  let best: Step[] = [], bestN = Infinity;
  for (let t = 0; t < 40 && bestN > 0; t++) {
    const out = place(before, items.filter((x) => x.step !== end), r, 0.6 + t * 0.08);
    if (end) out.push(end);
    const n = faults(out);
    if (n < bestN) { best = out; bestN = n; }
  }
  // Still not clean: trade places, hard part kept late, as long as it gets better.
  const first = before.length, stop = end ? best.length - 1 : best.length, after = new Map(items.flatMap((x) => (x.step ? [[x.step.id, x.after ?? []] as const] : [])));
  const inOrder = (o: Step[]) => { const at = new Map(o.map((s, i) => [s.id, i])); return o.every((s, i) => (after.get(s.id) ?? []).every((a) => (at.get(a) ?? -1) < i)); };
  for (let t = 0; t < 900 && bestN > 0 && stop - first > 1; t++) {
    const i = first + Math.floor(r() * (stop - first)), j = first + Math.floor(r() * (stop - first)); if (i === j) continue;
    const o = [...best]; [o[i], o[j]] = [o[j], o[i]];
    const n = faults(o); if (n <= bestN && inOrder(o)) { best = o; bestN = n; }
  }
  return best;
}
function place(before: Step[], items: Item[], r: Rng, noise: number): Step[] {
  const out = [...before];
  let left = items.filter((x): x is Item & { step: Step } => !!x.step).map((x) => ({ ...x, k: x.tier + r() * noise }));
  while (left.length) {
    const ids = new Set(left.map((x) => x.step.id)), last = out[out.length - 1], recent = out.slice(-(GAP - 1));
    let pick = left[0], low = Infinity;
    for (const x of left) {
      let c = x.k;
      if (x.after?.some((a) => ids.has(a))) c += 1000;
      const g = glyphOf(x.step), it = itemOf(x.step);
      if (g && isRetrieval(x.step) && recent.some((s) => isRetrieval(s) && glyphOf(s) === g)) c += 100;
      if (it && it.type !== 'glyph' && recent.some((s) => itemOf(s)?.id === it.id)) c += 60;
      if (last && look_(last) === look_(x.step)) c += out.length > 1 && look_(out[out.length - 2]) === look_(x.step) ? 80 : 1.2;
      // With many retrievals of one glyph still to place, start early so the gaps fit.
      if (g) c -= 0.15 * left.filter((y) => glyphOf(y.step) === g).length;
      if (c < low) { low = c; pick = x; }
    }
    out.push(pick.step); left = left.filter((y) => y !== pick);
  }
  return out;
}

// ---------- sessions ----------
/** Sentence patterns that get a card in this lesson: new to the learner, belonging to this world, at most two (B-008).
 *  Those with most sentences here win. The others are learned from use, with a note after a miss. */
export const cardsOf = (level: LessonLevel, h: History): string[] => {
  const all = level.sentences.map((x) => getSentence(x).grammar), n = (g: string) => all.filter((x) => x === g).length;
  return uniq(all).filter((g) => !h.grammar.includes(g) && getGrammar(g).world === level.world).sort((a, b) => n(b) - n(a)).slice(0, 2);
};

export function buildSession(level: LessonLevel, h: History, seed: number): Step[] {
  const r = rng(seed), G = level.glyphs, mk = new Maker(r, level, h, h.glyphs);
  const firstLesson = h.lessons === 0;
  const warm = shuffle(h.glyphs.slice(-16), r).slice(0, h.glyphs.length >= 4 ? 2 : 0);
  // Prefer an old character that looks like one of today's: this is where the contrast starts.
  const head: Step[] = [];
  warm.forEach((g, i) => { const s = i ? mk.glyph(g, 'sound', 'char', 3) : mk.glyph(g, 'char', 'meaning', 3); if (s) head.push(s); });

  // First pair, their first retrieval, second pair (R-10).
  const pool = [...h.glyphs];
  const intro = (g: string) => { pool.push(g); mk.setPool([...pool]); head.push(mk.meet(g), mk.write(g, 'trace')); };
  const A = G.slice(0, 2), B = G.slice(2);
  A.forEach(intro);
  let pictures = 0;
  const first = (g: string) => {
    // The old shape is a fair question only where an old shape is on record and really was a picture.
    const pic = pictures < 2 && getGlyph(g).originConfidence === 'attested' && ['pictograph', 'ideograph'].includes(getGlyph(g).kind);
    if (pic) pictures++;
    return mk.glyph(g, pic ? 'oracle' : 'meaning', 'char', firstLesson && pool.length < 4 ? 2 : 3);
  };
  shuffle(A, r).forEach((g) => { const s = first(g); if (s) head.push(s); });
  B.forEach(intro);

  const items: Item[] = [];
  const add = (step: Step | undefined, tier: number, after: (Step | undefined)[] = [], drop?: number) => { items.push({ step, tier, drop, after: after.filter((x): x is Step => !!x).map((x) => x.id) }); return step; };
  const seenFirst = new Map<string, Step | undefined>();
  B.forEach((g) => seenFirst.set(g, add(first(g), 1)));
  // Second retrieval by ear, third harder: parts, or from the character alone. One glyph is written from memory.
  const memory = [...G].sort((a, b) => getGlyph(a).strokes - getGlyph(b).strokes || (a < b ? -1 : 1)).slice(0, 2);
  const byHeart = memory[Math.floor(r() * memory.length)];
  const second = new Map(G.map((g) => [g, add(mk.glyph(g, 'sound', 'char', 4), 2, [seenFirst.get(g)])]));
  let glimpse = 0;
  G.forEach((g) => {
    const canJoin = getGlyph(g).parts.length === 2 && getGlyph(g).parts.every((p) => pool.includes(p) || getGlyph(p).world === null);
    const plainly = mk.glyph(g, 'char', 'meaning', 4);
    // Every other one is a glimpse: the same question, with a little more game in it.
    add((canJoin && mk.parts(g)) || (plainly?.kind === 'choose' && !firstLesson && glimpse++ % 2 === 0 ? { ...plainly, peek: true } : plainly), 3.2, [second.get(g)]);
  });
  const gapGlyph = shuffle(G.filter((g) => g !== byHeart && getGlyph(g).strokes > 2), r)[0];
  if (gapGlyph) add(mk.missing(gapGlyph), 2.9, [second.get(gapGlyph)], 1);
  const heart = add(mk.write(byHeart, 'memory'), 4.3);
  // One direct contrast with a look-alike from an earlier lesson.
  const twin = G.map((g) => [g, shuffle(h.glyphs.filter((o) => look(g, o)), r)[0]]).find(([, o]) => o);
  if (twin) { const s = mk.glyph(twin[1], 'meaning', 'char', 3); if (s?.kind === 'choose' && !s.options.includes(twin[0])) s.options[s.options.findIndex((o) => o !== twin[1])] = twin[0]; add(s, 3.4, [], 2); }

  // Tones: the contrasts this learner confuses come first.
  const want = FIRST_TONES[h.locale];
  const toned = shuffle(G.filter((g) => getGlyph(g).tone > 0), r).sort((a, b) => +want.includes(getGlyph(b).tone) - +want.includes(getGlyph(a).tone));
  toned.slice(0, 1).forEach((g) => add(mk.tone(g), 2.4));

  // Words: understood first, then built.
  const knownWords = [...h.words, ...level.words];
  level.words.slice(0, 3).forEach((w, i) => {
    const u = add(mk.chooseWord(w, i % 2 ? 'sound' : 'char', 'meaning', knownWords), 2.8, [], i === 2 ? 6 : undefined);
    if (i < 2) add(mk.word(w, i % 2 ? 'sound' : 'meaning'), 3.8, [u], i ? 5 : undefined);
  });

  // Sentences: two understood examples of a new pattern, the tip, then building (R-24, R-26).
  const S = level.sentences.map(getSentence), among = [...h.sentences, ...level.sentences];
  const builds: string[] = [], cards = cardsOf(level, h), fresh: string[] = [];
  for (const gr of uniq(S.map((s) => s.grammar))) {
    const list = S.filter((s) => s.grammar === gr);
    if (!cards.includes(gr)) { if (h.grammar.includes(gr)) builds.push(...list.map((s) => s.id)); else fresh.push(...list.slice(0, 1).map((s) => s.id)); continue; }
    const one = add(mk.understand(list[0].id, 'char', among), 3), two = add(mk.understand((list[1] ?? list[0]).id, 'sound', among), 3.1, [one]);
    const tip = add(mk.tip(gr, list[0].id), 3.6, [one, two]);
    const todo = (list.length > 2 ? [list[2], list[0]] : [list[1] ?? list[0], list[0]]).filter((x, i, a) => a.indexOf(x) === i);
    todo.forEach((s, i) => add(mk.order(s.id, i ? 'sound' : 'meaning'), 4.4 + i * 0.6, [tip], i ? 1 : undefined));
    const gapIn = list[list.length - 1]; if (list.length > 1) add(mk.cloze(gapIn.id), 4.1, [tip], 3.5);
  }
  // A new pattern without a card is understood before it is built, like any other.
  [...fresh, ...builds].slice(0, 3).forEach((id, i) => { const u = i === 0 || i < fresh.length ? add(mk.understand(id, 'sound', among), 3) : undefined; add(mk.order(id, i % 2 ? 'sound' : 'meaning'), 4.4 + i * 0.4, [u], i ? 3 + i : undefined); });
  add(mk.match(G), 3.6, [...seenFirst.values()], 2);

  // Ends on something made by the learner: a sentence, or a character from memory.
  const end = items.filter((x) => x.step?.kind === 'order').sort((a, b) => b.tier - a.tier)[0]?.step ?? heart;
  // At least 70% retrieval (R-01): a lesson without sentences gets more listening instead of more showing.
  const share = () => { const all = [...head, ...items.flatMap((x) => x.step ?? [])]; return all.filter(isRetrieval).length / all.length; };
  const count = (g: string) => items.filter((x) => x.step && glyphOf(x.step) === g).length + head.filter((s) => isRetrieval(s) && glyphOf(s) === g).length;
  for (const g of toned.slice(1)) if (share() < 0.72 && count(g) < 5) add(mk.tone(g), 3, [second.get(g)]);
  // Three to five minutes: optional rounds go first when a lesson has many words and sentences.
  const all = () => [...head, ...items.flatMap((x) => x.step ?? [])];
  for (const x of [...items].filter((y) => y.drop && y.step && y.step !== end).sort((a, b) => b.drop! - a.drop!)) { if (seconds(all()) <= 315) break; const was = x.step; x.step = undefined; if (share() < 0.7) x.step = was; }
  const steps = arrange(head, items, r, end);
  return steps;
}

/** Trace, then with help, then from memory, for each character. Characters are interleaved in pairs so memory has to work (R-05). */
export function buildBrush(level: BrushLevel, h: History, seed: number): Step[] {
  const mk = new Maker(rng(seed), level, h, h.glyphs), out: Step[] = [];
  for (let i = 0; i < level.glyphs.length; i += 2) {
    const pair = level.glyphs.slice(i, i + 2);
    for (const mode of ['trace', 'help', 'memory'] as const) for (const g of pair) out.push(mk.write(g, mode, mode === 'memory'));
  }
  // One round of forms: a character from the first pair comes back with a single stroke gone, as far from its writing as the level allows.
  const back = [...level.glyphs.slice(0, 2)].sort((a, b) => getGlyph(b).strokes - getGlyph(a).strokes)[0], gone = back && mk.missing(back);
  if (gone && level.glyphs.length > 2) out.splice(out.length - 2, 0, gone);
  return out;
}

/** A guardian's fight (docs/STORY.md): beats of its pattern, beats of its twist, then the washed-away character from memory.
 *  Each beat is one question of the stated kind. Where a level runs out of material the beat borrows from earlier in the course,
 *  and only then falls back to hearing or reading a character. */
export function buildBoss(level: BossLevel, h: History, seed: number, spec: BossSpec = bossSpec(level.world)): Step[] {
  const r = rng(seed), pool = uniq([...h.glyphs, ...level.glyphs]), mk = new Maker(r, level, h, pool), finale = spec.finale.glyph;
  const S = uniq([...h.sentences, ...level.sentences]), W = uniq([...h.words, ...level.words]);
  const draw = (own: string[], older: string[]) => { const q = [...shuffle(own, r), ...shuffle(older.filter((x) => !own.includes(x)), r)]; return (ok: (x: string) => boolean = () => true) => { const i = q.findIndex(ok); return i < 0 ? undefined : q.splice(i, 1)[0]; }; };
  // Characters with a look-alike come first: a guardian tests what is easy to mix up. The finale is never given away.
  const own = shuffle(level.glyphs, r).sort((a, b) => +pool.some((o) => look(b, o)) - +pool.some((o) => look(a, o))), old = shuffle(h.glyphs, r);
  const queue = uniq([...own, ...old]).filter((g) => g !== finale);
  const G = (ok: (x: string) => boolean = () => true) => { const i = queue.findIndex(ok); return i < 0 ? undefined : queue.splice(i, 1)[0]; };
  const sen = draw(level.sentences.filter((x) => x !== spec.finale.frame), h.sentences), word = draw(level.words, h.words);
  const tries = <T,>(next: () => T | undefined, make: (x: T) => Step | undefined): Step | undefined => { for (let i = 0; i < 12; i++) { const x = next(); if (x === undefined) return undefined; const st = make(x); if (st) return st; } return undefined; };
  const one = (task: BossTask): Step | undefined => {
    switch (task) {
      case 'hear-glyph': return tries(G, (g) => mk.glyph(g, 'sound', 'char', 4));
      case 'hear-word': return tries(word, (w) => mk.chooseWord(w, 'sound', 'char', W));
      case 'hear-sentence': return tries(sen, (x) => mk.understand(x, 'sound', S));
      case 'build': return tries(sen, (x) => mk.order(x, 'meaning'));
      case 'build-by-ear': return tries(sen, (x) => mk.order(x, 'sound'));
      case 'gap': return tries(sen, (x) => mk.cloze(x));
      case 'missing': return tries(G, (g) => mk.missing(g));
      case 'peek': return tries(G, (g) => { const st = mk.glyph(g, 'char', 'meaning', 4); return st?.kind === 'choose' ? { ...st, peek: true } : undefined; });
      case 'peek-pair': { const a = G(), b = a && G((x) => !sharesMeaning(getGlyph(a), getGlyph(x))); return a && b ? mk.pair(a, b) : undefined; }
      case 'reunion': return undefined;
    }
  };
  const beat = (task: BossTask, phase: 0 | 1, by?: WorldId): Step => {
    const st = one(task) ?? one('hear-glyph') ?? mk.glyph(level.glyphs.find((g) => g !== finale) ?? level.glyphs[0], 'sound', 'char', 4)!;
    return { ...st, phase, task: st.kind === 'choose' && st.item.type === 'glyph' && !st.peek ? 'hear-glyph' : task, by };
  };
  const reunion = [['hear-glyph', 'w1'], ['build', 'w2'], ['peek', 'w4']] as const;
  const list = [
    ...Array.from({ length: spec.pattern.beats }, () => beat(spec.pattern.task, 0)),
    ...Array.from({ length: spec.twist.beats }, (_, i) => (spec.twist.task === 'reunion' ? beat(reunion[i % 3][0], 1, reunion[i % 3][1]) : beat(spec.twist.task, 1))),
  ];
  return [...list, { ...mk.write(finale, 'memory', true), phase: 2, pin: true }];
}

export const RECALL_MAX = 12;
/** How each due item was asked, to pass back as `last` next time. */
export const waysUsed = (steps: Step[]): Record<string, string> => Object.fromEntries(steps.flatMap((s) => (s.way ? [[s.way.key, s.way.how]] : [])));
export function buildRecall(all: { itemId: string; itemType: ItemType; skill: Skill }[], h: History, seed: number, last: Record<string, string> = {}): Step[] {
  // A saved card can outlive its item when content changes.
  const has = { glyph: glyphs, word: words, sentence: sentences }, due = all.filter((d) => (has[d.itemType] as { id: string }[]).some((x) => x.id === d.itemId));
  const r = rng(seed), G = uniq([...h.glyphs, ...due.filter((d) => d.itemType === 'glyph').map((d) => d.itemId)]);
  const mk = new Maker(r, allLevels[0], h, G), W = uniq([...h.words, ...due.filter((d) => d.itemType === 'word').map((d) => d.itemId)]), S = uniq([...h.sentences, ...due.filter((d) => d.itemType === 'sentence').map((d) => d.itemId)]);
  // With very little learned so far there may be nothing to choose between, so borrow from the same world.
  const fillG = G.length >= 4 ? G : uniq([...G, ...glyphs.filter((g) => g.world === 'w1').map((g) => g.id)]); mk.setPool(fillG);
  const fillW = W.length >= 3 ? W : uniq([...W, ...words.slice(0, 4).map((w) => w.id)]), fillS = S.length >= 3 ? S : uniq([...S, ...sentences.slice(0, 3).map((s) => s.id)]);
  // Several ways to ask for each skill. The one used last time comes last, so an item never looks the same twice running (CR-10).
  const ways = (d: (typeof due)[number]): Record<string, () => Step | undefined> => {
    const x = d.itemId, k = d.skill;
    if (d.itemType === 'glyph') {
      if (k === 'write') return { memory: () => mk.write(x, 'memory'), missing: () => mk.missing(x) };
      if (k === 'listen') return { sound: () => mk.glyph(x, 'sound', 'char'), tone: () => mk.tone(x), sense: () => mk.glyph(x, 'sound', 'meaning') };
      if (k === 'build') return getGlyph(x).parts.length === 2 ? { parts: () => mk.parts(x) } : { find: () => mk.glyph(x, 'meaning', 'char'), mean: () => mk.glyph(x, 'char', 'meaning') };
      return { mean: () => mk.glyph(x, 'char', 'meaning'), find: () => mk.glyph(x, 'meaning', 'char'), peek: () => { const st = mk.glyph(x, 'char', 'meaning'); return st?.kind === 'choose' ? { ...st, peek: true } : undefined; } };
    }
    if (d.itemType === 'word') {
      if (k === 'build') return { word: () => mk.word(x, 'meaning'), byEar: () => mk.word(x, 'sound') };
      if (k === 'listen') return { sense: () => mk.chooseWord(x, 'sound', 'meaning', fillW), sound: () => mk.chooseWord(x, 'sound', 'char', fillW) };
      return { mean: () => mk.chooseWord(x, 'char', 'meaning', fillW), find: () => mk.chooseWord(x, 'meaning', 'char', fillW) };
    }
    if (k === 'build') return { order: () => mk.order(x, 'meaning'), byEar: () => mk.order(x, 'sound'), gap: () => mk.cloze(x) };
    if (k === 'listen') return { sense: () => mk.understand(x, 'sound', fillS), byEar: () => mk.order(x, 'sound') };
    return { mean: () => mk.understand(x, 'char', fillS), gap: () => mk.cloze(x) };
  };
  const make = (d: (typeof due)[number]): Step | undefined => {
    const key = `${d.itemId}|${d.skill}`, w = ways(d), names = shuffle(Object.keys(w), r).sort((a, b) => +(a === last[key]) - +(b === last[key]));
    for (const how of names) { const st = w[how](); if (st) return { ...st, way: { key, how } }; }
    return undefined;
  };
  const tier: Record<Skill, number> = { read: 1, listen: 1.4, build: 2, write: 2.4 };
  return arrange([], due.slice(0, RECALL_MAX).map((d) => ({ step: make(d), tier: tier[d.skill] })), r);
}

// ---------- running ----------
export interface Answer { step: Step; correct: boolean; ms: number; hinted: boolean; reviews: ReviewEvent[] }
export interface Run { queue: Step[]; at: number; planned: number; answers: Answer[] }
export const startRun = (steps: Step[]): Run => ({ queue: steps, at: 0, planned: steps.length, answers: [] });
export const currentStep = (run: Run): Step | undefined => run.queue[run.at];
const RETRIES = 2;

/** Records an answer and moves on. A miss comes back three to six steps later, at most twice (R-09). */
export function answer(run: Run, a: Omit<Answer, 'step'>): Run {
  const step = run.queue[run.at]; if (!step) return run;
  const queue = [...run.queue];
  if (!a.correct && isRetrieval(step) && !step.pin && (step.retry ?? 0) < RETRIES) {
    const again = again_(step);
    // The finishing move of a boss stays last.
    const pin = queue.findIndex((s, i) => i > run.at && s.pin);
    queue.splice(Math.min(queue.length, run.at + 5, pin < 0 ? Infinity : pin), 0, again);
  }
  return { ...run, queue, at: run.at + 1, answers: [...run.answers, { ...a, step }] };
}
const again_ = (s: Step): Step => {
  const retry = (s.retry ?? 0) + 1, id = `${s.id}r${retry}`;
  // Options move, so the learner remembers the answer and not its place.
  const turn = <T,>(o: T[]) => [...o.slice(1), o[0]];
  if (s.kind === 'write' && s.mode === 'memory') return { ...s, id, retry, mode: 'help' };
  if (s.kind === 'order') { const sen = getSentence(s.sentence); let o = turn(s.options); for (let i = 0; i < 6 && orderOk(sen, o); i++) o = turn(o); return { ...s, id, retry, options: o }; }
  if (s.kind === 'choose' || s.kind === 'cloze' || s.kind === 'pair' || s.kind === 'parts' || s.kind === 'word') return { ...s, id, retry, options: turn(s.options) } as Step;
  return { ...s, id, retry } as Step;
};

/** Never goes backwards: planned steps finished, over planned steps. */
export const progress = (run: Run) => { const done = run.queue.slice(0, run.at).filter((s) => !s.retry).length; const left = run.queue.length - run.at; return left === 0 ? 1 : Math.min(0.97, done / run.planned); };

/** How much of a character has been painted back: 0 line only, 1 wash, 2 half colour, 3 alive. One coat per right answer (CR-08). */
export const coats = (run: Run, glyph: string, done?: { step: Step; correct: boolean } | null): 0 | 1 | 2 | 3 => {
  const all: { step: Step; correct: boolean }[] = done ? [...run.answers, done] : run.answers;
  return Math.min(3, all.filter((a) => a.correct && isRetrieval(a.step) && glyphOf(a.step) === glyph).length) as 0 | 1 | 2 | 3;
};

/** Keeps most answers right without making it empty (R-11). Uses the last ten first tries: fewer choices when it is hard,
 *  and producing instead of choosing when it is easy. */
export function adapt(step: Step, run: Run): Step {
  const last = run.answers.filter((a) => isRetrieval(a.step) && !a.step.retry).slice(-10);
  if (last.length < 5 || step.kind !== 'choose' || step.options.length <= 2) return step;
  const rate = last.filter((a) => a.correct).length / last.length;
  if (rate === 1 && last.length === 10 && step.ask === 'meaning' && step.item.type === 'glyph' && !step.retry && getGlyph(step.item.id).strokes <= 6
    && run.answers.filter((a) => a.step.kind === 'write' && a.step.mode === 'memory').length < 1) return { id: step.id, kind: 'write', glyph: step.item.id, mode: 'memory' };
  if (rate >= 0.7) return step;
  const keep = step.options.filter((o) => o !== step.item.id).slice(0, rate < 0.5 ? 1 : 2);
  return { ...step, options: step.options.filter((o) => o === step.item.id || keep.includes(o)) };
}

export function result(level: { id: string; glyphs?: string[] }, run: Run, learned: string[] = []) {
  const firsts = run.answers.filter((a) => isRetrieval(a.step) && !a.step.retry);
  // Three stars in a fight need the finishing character written without help.
  const helped = run.answers.some((a) => a.step.pin && (a.hinted || !a.correct));
  const acc = firsts.length ? firsts.filter((a) => a.correct).length / firsts.length : 1;
  return { levelId: level.id, stars: (acc >= 0.9 && !helped ? 3 : acc >= 0.7 ? 2 : 1) as 1 | 2 | 3, passed: true, score: Math.round(acc * 100), reviews: run.answers.flatMap((a) => a.reviews), learned };
}
export type { Word };
export { getGrammar };
