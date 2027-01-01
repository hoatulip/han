// How well things are known, as the scroll and the recall page show it. Pure.
import type { Glyph, Skill } from '@/contract/types';
import { mastery, skillLevel, type SkillCard } from '@/learn/srs';

export const skills: Skill[] = ['read', 'listen', 'write', 'build'];
export type Growth = 0 | 1 | 2 | 3 | 4;

/** Bond: 0 not practised, 1 met, 2 remembered, 3 close, 4 kept, for one skill of one item. It is the spaced-repetition strength, nothing else. */
export function skillGrowth(cards: Record<string, SkillCard>, itemId: string, skill: Skill): Growth {
  const mine = Object.values(cards).filter((c) => c.itemId === itemId && c.skill === skill);
  return mine.length ? Math.min(...mine.map(skillLevel)) as Growth : 0;
}
export const glyphGrowth = (cards: Record<string, SkillCard>, id: string): Growth => mastery(cards, id);

/** The learner's level: how many characters are remembered or better. It only rises by remembering on another day. */
export const playerLevel = (cards: Record<string, SkillCard>, ids: string[]): number => ids.filter((id) => mastery(cards, id) >= 2).length;

/** How much colour a card is missing at each step. A card just learned already looks good. */
export const cardFade = [1, 0.4, 0.2, 0, 0] as const;

/** Days practised per month, newest month first. Every month keeps its plant for good. */
export function months(days: string[], today: string): { month: string; days: number }[] {
  const count = new Map<string, number>([[today.slice(0, 7), 0]]);
  for (const d of days) count.set(d.slice(0, 7), (count.get(d.slice(0, 7)) ?? 0) + 1);
  return [...count].map(([month, n]) => ({ month, days: n })).sort((a, b) => (a.month < b.month ? 1 : -1));
}

export const LANTERNS = 7;
/** Each finished recall lights one lantern. A full string stays lit and a new one begins. */
export const lanterns = (recalls: number): { lit: number; strings: number } =>
  recalls === 0 ? { lit: 0, strings: 0 } : { lit: ((recalls - 1) % LANTERNS) + 1, strings: Math.floor((recalls - 1) / LANTERNS) };

/** Characters made with this one. */
export const madeWith = (glyphs: Glyph[], id: string) => glyphs.filter((g) => g.parts.includes(id));
