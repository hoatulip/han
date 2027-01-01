// Spaced repetition. Pure: no clock, no storage, no randomness. The shell lane keeps the cards and passes `now` in.
// FSRS (ts-fsrs) decides when; this file decides what an answer in the game means.
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { ReviewEvent, Skill } from '@/contract/types';

export interface SkillCard {
  itemId: string;
  itemType: 'glyph' | 'word' | 'sentence';
  skill: Skill;
  /** ms since epoch */
  due: number;
  /** FSRS state, plain JSON with dates as ms. Treat it as opaque. */
  card: unknown;
}

const DAY = 86_400_000;
// Day-scale only. A lesson already repeats an item within minutes, so sub-day steps would only make the recall badge nag.
// Fuzz is off so the same history always gives the same dates.
const engine = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9, maximum_interval: 365 });

export const cardKey = (itemId: string, skill: Skill): string => `${itemId}|${skill}`;

type Plain = Omit<Card, 'due' | 'last_review'> & { due: number; last_review?: number };
const pack = (c: Card): Plain => ({ ...c, due: +new Date(c.due), last_review: c.last_review ? +new Date(c.last_review) : undefined });
/** Saved data can be old or damaged. Anything unusable becomes a new card rather than an exception. */
const unpack = (x: unknown, now: number): Card => {
  const c = x as Plain | null | undefined;
  if (!c || typeof c !== 'object' || !Number.isFinite(c.stability) || !Number.isFinite(c.difficulty) || !Number.isFinite(+new Date(c.due))) return createEmptyCard(new Date(now));
  return { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined } as Card;
};

/** Quick enough that the answer was known rather than worked out. Writing and building are never "easy" by speed alone. */
const QUICK_MS: Partial<Record<Skill, number>> = { read: 2500, listen: 3000 };

/** Maps what happened on screen to an FSRS grade. */
export function gradeOf(e: ReviewEvent, seenBefore: boolean): Grade {
  if (!e.correct) return Rating.Again;
  if (e.hinted) return Rating.Hard;
  const quick = QUICK_MS[e.skill];
  // A fast answer on first meeting is short-term memory, so "easy" needs an earlier day's card.
  if (seenBefore && quick !== undefined && e.ms > 0 && e.ms < quick) return Rating.Easy;
  return Rating.Good;
}

/** Next state of one card. */
export function schedule(card: SkillCard, grade: Grade, now: number): SkillCard {
  const c = unpack(card.card, now);
  // A clock that moved backwards must not throw.
  const at = new Date(Math.max(now, c.last_review ? +c.last_review : 0));
  const next = engine.next(c, at, grade).card;
  return { ...card, due: +next.due, card: pack(next) };
}

export function applyReview(cards: Record<string, SkillCard>, e: ReviewEvent, now: number): Record<string, SkillCard> {
  const key = cardKey(e.itemId, e.skill);
  const old = cards[key];
  const base: SkillCard = old ?? { itemId: e.itemId, itemType: e.itemType, skill: e.skill, due: now, card: pack(createEmptyCard(new Date(now))) };
  const last = old ? (old.card as Plain | null)?.last_review : undefined;
  const sameDay = last !== undefined && now - last < DAY / 2;
  const grade = gradeOf(e, old !== undefined && !sameDay);
  // Within one sitting only a miss changes the plan: five right answers in five minutes are not five days of memory.
  if (sameDay && grade !== Rating.Again) return cards;
  return { ...cards, [key]: schedule(base, grade, now) };
}

export const due = (cards: Record<string, SkillCard>, now: number): SkillCard[] =>
  Object.values(cards).filter((c) => c.due <= now).sort((a, b) => a.due - b.due || (cardKey(a.itemId, a.skill) < cardKey(b.itemId, b.skill) ? -1 : 1));

/** Most overdue first, but one skill per item first, so a short recall covers many items. */
export function dueItems(cards: Record<string, SkillCard>, now: number, limit: number): SkillCard[] {
  const first: SkillCard[] = [], rest: SkillCard[] = [], seen = new Set<string>();
  for (const c of due(cards, now)) { (seen.has(c.itemId) ? rest : first).push(c); seen.add(c.itemId); }
  return [...first, ...rest].slice(0, Math.max(0, limit));
}

/** Stability is the number of days until recall drops to 90%. */
/** How well one skill of one item holds: 1 just met, 4 lasts a month or more. Unlike `mastery`, one skill alone can reach 4. */
export const skillLevel = (c: SkillCard): 1 | 2 | 3 | 4 => {
  const p = c.card as Plain | null;
  const s = p?.stability ?? 0;
  if (!p || p.state === State.New || p.state === State.Relearning) return 1;
  return s >= 30 ? 4 : s >= 10 ? 3 : s >= 4 ? 2 : 1;
};

/** 0 unseen .. 4 strong. The weakest practised skill decides; one skill alone never counts as strong. */
export function mastery(cards: Record<string, SkillCard>, itemId: string): 0 | 1 | 2 | 3 | 4 {
  const mine = Object.values(cards).filter((c) => c.itemId === itemId);
  if (!mine.length) return 0;
  const min = Math.min(...mine.map(skillLevel)) as 1 | 2 | 3 | 4;
  return mine.length < 2 && min === 4 ? 3 : min;
}
