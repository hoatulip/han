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
  | { kind: 'choose'; item: ItemRef; ask: 'oracle' | 'meaning' | 'char' | 'sound'; want: 'char' | 'meaning'; options: string[]; /** the character shows for a moment, then hides */ peek?: boolean; /** the answers roll past as stones, to be caught */ stones?: boolean }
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
    const wrong = shuffle(uniq(among).filter((x) => x !== id && !sharesMeaning(w, getWord(x)) && getWord(x).pinyin !== w.pinyin), this.r)
      .sort((a, b) => Math.abs([...a].length - [...id].length) - Math.abs([...b].length - [...id].length)).slice(0, 3);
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

/** Every character a step is about or is made of. */
export const glyphsIn = (s: Step): string[] => {
  const one = glyphOf(s); if (one) return [one];
  const it = itemOf(s);
  return s.kind === 'match' || s.kind === 'pair' ? [...s.glyphs] : it?.type === 'word' ? getWord(it.id).glyphs : it?.type === 'sentence' ? uniq(getSentence(it.id).tokens.flatMap(hanziOf)) : [];
};

const GAP = 3; // two other steps in between (R-02)
type Item = { step: Step | undefined; tier: number; after?: string[] };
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
// ---------- the plan of a chapter ----------
/** What a lesson has to carry so that nothing is lost when lessons are short. Worked out once, from the content alone.
 *  cards: sentence patterns that get a card here. hearts: characters written from memory here, this lesson's or an earlier one's. */
interface Plan { cards: string[]; hearts: string[] }
let plans: Map<string, Plan> | undefined;
const planOf = (level: LessonLevel): Plan => (plans ??= makePlans()).get(level.id) ?? { cards: [], hearts: level.glyphs.slice(0, 1) };
function makePlans(): Map<string, Plan> {
  const out = new Map<string, Plan>(), lessons = allLevels.filter((l): l is LessonLevel => l.kind === 'lesson'), carded = new Set<string>();
  const uses = (l: LessonLevel, g: string) => l.sentences.filter((x) => getSentence(x).grammar === g).length;
  lessons.forEach((l, i) => {
    // One card a lesson, for the pattern with most sentences; between equals, the one that stays away longest. A second card only for a pattern with four sentences.
    const back = (g: string) => { const k = lessons.slice(i + 1).findIndex((x) => uses(x, g)); return k < 0 ? 99 : k; };
    const order = uniq(l.sentences.map((x) => getSentence(x).grammar)).filter((g) => !carded.has(g)).sort((a, b) => uses(l, b) - uses(l, a) || back(b) - back(a));
    const cards = order.filter((g, k) => k === 0 || (k === 1 && uses(l, g) >= 4)); cards.forEach((g) => carded.add(g));
    out.set(l.id, { cards, hearts: [] });
  });
  // Every character is written from memory once in its chapter: most on the brush level, one by the guardian, the rest here, two a lesson.
  // One that waits for the next lesson is better remembered for it.
  for (const world of uniq(lessons.map((l) => l.world))) {
    const mine = lessons.filter((l) => l.world === world), taken = new Set(allLevels.flatMap((l) => (l.kind === 'brush' && l.world === world ? l.glyphs : [])));
    if (allLevels.some((l) => l.kind === 'boss' && l.world === world)) taken.add(bossSpec(world).finale.glyph);
    let wait: string[] = [];
    mine.forEach((l, i) => { wait.push(...l.glyphs.filter((g) => !taken.has(g))); const n = i === mine.length - 1 ? wait.length : 2; out.get(l.id)!.hearts = wait.slice(0, n); wait = wait.slice(n); });
  }
  return out;
}
/** Sentence patterns that get a card in this lesson (B-008). The others are understood from use, with a note after a miss. */
export const cardsOf = (level: LessonLevel, _h?: History): string[] => planOf(level).cards;
/** Characters written from memory in this lesson. */
export const heartsOf = (level: LessonLevel): string[] => planOf(level).hearts;

/** A lesson of three to four minutes (P1 to P4, cycle 1): four characters met and traced, each asked twice, one pattern, one word.
 *  Anything more is practice for a later day and lives in later lessons, on the boards, at the brush level and in Recall. */
/** `written`: characters the player has already met and written by hand in the opening. They are not taught again: the lesson opens with
 *  one stroke of them gone, and the hand remembers the rest. */
export function buildSession(level: LessonLevel, h: History, seed: number, written: readonly string[] = []): Step[] {
  const r = rng(seed), G = level.glyphs, everyone = uniq([...h.glyphs, ...G]), mk = new Maker(r, level, h, everyone);
  const firstLesson = h.lessons === 0;
  const items: Item[] = [], covered = new Set<string>();
  const add = (step: Step | undefined, tier: number, after: (Step | undefined)[] = []) => { if (step) { items.push({ step, tier, after: after.filter((x): x is Step => !!x).map((x) => x.id) }); if (isRetrieval(step)) glyphsIn(step).forEach((g) => covered.add(g)); } return step; };
  const fresh = (text: string) => G.filter((g) => text.includes(g)).length;

  // From memory: what this chapter still owes, older characters first.
  const hearts = planOf(level).hearts;
  const byHeart = hearts.map((g) => add(mk.write(g, 'memory'), G.includes(g) ? 4.3 : 1.8));

  // Sentences: one understood, the card with a second example, then one built (R-24, R-26).
  const S = level.sentences.map(getSentence), among = [...h.sentences, ...level.sentences], cards = planOf(level).cards;
  const build = (list: Sentence[], not: string | undefined, tier: number, after: (Step | undefined)[]) => {
    for (const s of [...list].sort((a, b) => +(a.id === not) - +(b.id === not) || fresh(b.tokens.join('')) - fresh(a.tokens.join('')))) { const o = mk.order(s.id, 'meaning'); if (o) return add(o, tier, after); }
    return undefined;
  };
  cards.forEach((gr, i) => {
    const list = S.filter((s) => s.grammar === gr), one = add(mk.understand(list[0].id, i ? 'sound' : 'char', among), 3 + i * 0.3);
    const tip = add(mk.tip(gr, list[1]?.id ?? h.sentences.find((x) => getSentence(x).grammar === gr) ?? list[0].id), 3.5 + i * 0.3, [one]);
    build(list, list[0].id, 4.6 + i * 0.4, [tip]);
  });
  // With no new pattern the lesson still understands and builds one line.
  const other = shuffle(S, r).sort((a, b) => fresh(b.tokens.join('')) - fresh(a.tokens.join('')))[0];
  if (other && !cards.length) build([other], undefined, 4.6, [add(mk.understand(other.id, 'sound', among), 3.2)]);

  // Who still needs a second question? Parts, a word and a tone each give one, and teach something of their own.
  const open = () => G.filter((g) => !covered.has(g)), has = (k: StepKind) => items.some((x) => x.step?.kind === k);
  const joins = (g: string) => getGlyph(g).parts.length === 2 && getGlyph(g).parts.every((p) => everyone.includes(p) || getGlyph(p).world === null);
  const words = level.words.filter((w) => getWord(w).glyphs.length > 1 && fresh(w) > 0), gain = (w: string) => open().filter((g) => w.includes(g)).length;
  const word = () => { const w = shuffle(words, r).sort((a, b) => gain(b) - gain(a) || fresh(b) - fresh(a))[0]; if (w) { words.splice(words.indexOf(w), 1); add(mk.word(w, 'meaning'), 3.6); } };
  const want = FIRST_TONES[h.locale], tone = (list: string[]) => { const g = shuffle(list.filter((x) => getGlyph(x).tone > 0), r).sort((a, b) => +want.includes(getGlyph(b).tone) - +want.includes(getGlyph(a).tone))[0]; if (g) add(mk.tone(g), 2.4); };
  const pieces = open().find(joins); if (pieces) add(mk.parts(pieces), 3.2);
  if (words.some((w) => gain(w) > 0)) word();
  if (open().length) tone(open());
  if (words.some((w) => gain(w) > 1)) word();
  if (open().length > 2) add(mk.match(G), 3);
  for (const g of open()) add(mk.glyph(g, 'sound', 'char', 4), 2.2);
  // What a full lesson leaves out comes back later: a tone, a word, a warm-up, in this order, while there is room.
  const room = () => G.length * 3 + items.length < (firstLesson ? 15 : G.length * 3 + 7);
  if (room() && !has('tone')) tone(G);
  if (room() && !has('word')) word();

  // First questions. Enough of them by ear for a quarter of all questions to start from sound alone (R-22).
  const byEar = new Set(G.filter((g) => hearts.includes(g))), warm = room() && h.glyphs.length >= 4 && !hearts.some((g) => !G.includes(g));
  const asked = items.length + G.length + +warm, heard = () => items.filter((x) => x.step && fromSoundAlone(x.step)).length + byEar.size;
  for (const g of shuffle(G, r)) if (heard() / asked < 0.25) byEar.add(g);
  const known = G.filter((g) => written.includes(g)), head: Step[] = [], pool = [...h.glyphs, ...known]; mk.setPool([...pool]);
  if (warm) { const s = mk.glyph(shuffle(h.glyphs.slice(-16), r)[0], 'char', 'meaning', 3); if (s) head.push(s); }
  for (const g of known) head.push(mk.missing(g) ?? mk.write(g, 'help'));
  const intro = (g: string) => { if (known.includes(g)) return; const m = mk.meet(g); pool.push(g); mk.setPool([...pool]); head.push(m, mk.write(g, 'trace')); };
  let pictures = 0;
  const first = (g: string) => {
    if (byEar.has(g)) return mk.glyph(g, 'sound', 'char', firstLesson && pool.length < 4 ? 2 : 3);
    // The old shape is a fair question only where an old shape is on record and really was a picture.
    const pic = pictures < 2 && getGlyph(g).originConfidence === 'attested' && ['pictograph', 'ideograph'].includes(getGlyph(g).kind);
    if (pic) pictures++;
    return mk.glyph(g, pic ? 'oracle' : 'meaning', 'char', firstLesson && pool.length < 4 ? 2 : 3);
  };
  // First pair, their first question, second pair (R-10).
  const A = G.slice(0, 2), B = G.slice(2);
  A.forEach(intro);
  // A character written a moment ago waits a little longer for its question.
  shuffle(A, r).sort((a, b) => +known.includes(a) - +known.includes(b)).forEach((g) => { const s = first(g); if (s) head.push(s); });
  B.forEach(intro);
  for (const g of B) { const s = first(g); if (!s) continue; items.push({ step: s, tier: 1 }); for (const x of items) if (x.step !== s && x.step && isRetrieval(x.step) && glyphsIn(x.step).includes(g)) x.after = [...(x.after ?? []), s.id]; }

  // Ends on something the learner makes, with one of today's characters in it: that is the last colour on the last tile.
  const end = items.filter((x) => x.step?.kind === 'order' && glyphsIn(x.step).some((g) => G.includes(g))).sort((a, b) => b.tier - a.tier)[0]?.step ?? [...byHeart].reverse().find((s) => s && G.includes(glyphOf(s)!)) ?? items.find((x) => x.step?.kind === 'word')?.step;
  return arrange(head, items, r, end);
}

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
    // The first guardian rolls stones, and it is stones that are caught: his, and again when he helps at the end.
    if (st.kind === 'choose' && task === 'hear-glyph' && st.ask === 'sound' && (by ?? level.world) === 'w1') st.stones = true;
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
/** Words and sentences of finished lessons that were never asked. Short lessons leave some out, and Recall is where they are met. */
export function neverAsked(h: History, known: (key: string) => boolean, n: number): { itemId: string; itemType: ItemType; skill: Skill }[] {
  const some = (['read', 'listen', 'build'] as const), fresh = (id: string) => !some.some((k) => known(`${id}|${k}`));
  const w = h.words.filter((x) => getWord(x).glyphs.length > 1 && fresh(x)).map((itemId) => ({ itemId, itemType: 'word' as const, skill: 'read' as Skill }));
  const s = h.sentences.filter((x) => getSentence(x).tokens.length > 1 && fresh(x)).map((itemId) => ({ itemId, itemType: 'sentence' as const, skill: 'read' as Skill }));
  // Two words for every sentence, oldest first.
  const out: typeof w | typeof s = []; for (let i = 0; out.length < n && (w.length || s.length); i++) { const x = i % 3 === 2 ? s.shift() ?? w.shift() : w.shift() ?? s.shift(); if (x) (out as { itemId: string; itemType: ItemType; skill: Skill }[]).push(x); }
  return out;
}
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
export interface Answer { step: Step; correct: boolean; ms: number; hinted: boolean; /** passed over: not wrong, but not done either */ skipped?: boolean; reviews: ReviewEvent[] }
export interface Run { queue: Step[]; at: number; planned: number; answers: Answer[] }
export const startRun = (steps: Step[]): Run => ({ queue: steps, at: 0, planned: steps.length, answers: [] });
export const currentStep = (run: Run): Step | undefined => run.queue[run.at];
const RETRIES = 1;

/** Where a missed step comes back: four steps on, or a little later if that spot would split a first meeting from its writing
 *  or ask the same thing twice in a row. Never sooner than after two other steps, so near the end it is left to Recall. */
function comeBack(queue: Step[], at: number, step: Step): number {
  const pin = queue.findIndex((s, i) => i > at && s.pin), last = pin < 0 ? queue.length : pin, mine = itemOf(step)?.id ?? step.id;
  const fits = (p: number) => queue[p - 1]?.kind !== 'meet' && queue[p - 1]?.kind !== 'tip' && [queue[p - 2], queue[p - 1], queue[p]].every((s, i) => !s || (p - 2 + i <= at) || (itemOf(s)?.id !== mine && !glyphsIn(s).includes(mine)));
  // The closing step stays the closing step while there is room before it.
  for (let p = at + 4; p <= Math.min(last - 1, at + 7); p++) if (fits(p)) return p;
  for (let p = Math.min(last, at + 7); p >= at + 3; p--) if (queue[p - 1]?.kind !== 'meet') return p;
  return -1;
}
/** Records an answer and moves on. A miss comes back once in the same sitting (R-09). Recall takes care of the rest. */
export function answer(run: Run, a: Omit<Answer, 'step'>): Run {
  const step = run.queue[run.at]; if (!step) return run;
  const queue = [...run.queue];
  if (!a.correct && isRetrieval(step) && !step.pin && (step.retry ?? 0) < RETRIES) { const p = comeBack(queue, run.at, step); if (p > 0) queue.splice(p, 0, again_(step)); }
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

const root = (s: Step) => s.id.replace(/r\d+$/, '');
/** The planned steps that are over and done with: answered, and not waiting to come back. `done` is the answer on screen now. */
const settled = (run: Run, done?: { step: Step; correct: boolean } | null) => {
  const wait = new Set(run.queue.slice(run.at).map(root)); if (done?.correct) wait.delete(root(done.step));
  return run.queue.filter((s) => !s.retry).map((s) => ({ s, over: !wait.has(root(s)) }));
};
/** Share of the planned steps that are settled. Honest both ways: it never goes back, and it is full only when nothing is left. */
export const progress = (run: Run, done?: { step: Step; correct: boolean } | null) => { const all = settled(run, done); return all.length ? all.filter((x) => x.over).length / all.length : 1; };
/** Steps still to come, this one included. */
export const stepsLeft = (run: Run) => run.queue.length - run.at;

/** How much of a character has been painted back: 0 line only, 1 wash, 2 half colour, 3 alive (CR-08).
 *  Its own share of this lesson: writing it over the model is the first coat, and the last thing asked with it is the last. */
export const coats = (run: Run, glyph: string, done?: { step: Step; correct: boolean } | null): 0 | 1 | 2 | 3 => {
  const mine = settled(run, done).filter(({ s }) => (isRetrieval(s) || s.kind === 'write') && glyphsIn(s).includes(glyph)), n = mine.filter((x) => x.over).length;
  return !n ? 0 : n === mine.length ? 3 : n / mine.length < 0.6 ? 1 : 2;
};

/** Keeps most answers right without making it empty (R-11). Uses the last ten first tries: fewer choices when it is hard,
 *  and producing instead of choosing when it is easy. */
export function adapt(step: Step, run: Run): Step {
  const last = run.answers.filter((a) => isRetrieval(a.step) && !a.step.retry).slice(-10);
  if (last.length < 5 || step.kind !== 'choose' || step.options.length <= 2) return step;
  const rate = last.filter((a) => a.correct).length / last.length;
  if (rate === 1 && last.length === 10 && step.ask === 'meaning' && step.item.type === 'glyph' && !step.retry && getGlyph(step.item.id).strokes <= 6
    && !run.queue.some((s) => s.kind === 'write' && s.mode === 'memory')) return { id: step.id, kind: 'write', glyph: step.item.id, mode: 'memory' };
  if (rate >= 0.7) return step;
  const keep = step.options.filter((o) => o !== step.item.id).slice(0, rate < 0.5 ? 1 : 2);
  return { ...step, options: step.options.filter((o) => o === step.item.id || keep.includes(o)) };
}

export function result(level: { id: string; glyphs?: string[] }, run: Run, learned: string[] = []) {
  const firsts = run.answers.filter((a) => isRetrieval(a.step) && !a.step.retry);
  const acc = firsts.length ? firsts.filter((a) => a.correct).length / firsts.length : 1;
  // Three stars say "perfect", so they are only for that: nothing missed, nothing passed over, no help with writing.
  const clean = run.answers.every((a) => !isRetrieval(a.step) ? !a.skipped : a.correct && !a.skipped && !(a.hinted && a.step.kind === 'write' && a.step.mode === 'memory'));
  return { levelId: level.id, stars: (clean ? 3 : acc >= 0.7 ? 2 : 1) as 1 | 2 | 3, passed: true, score: Math.round(acc * 100), reviews: run.answers.flatMap((a) => a.reviews), learned };
}
export type { Word };
export { getGrammar };
