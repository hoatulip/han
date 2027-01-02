// What the map, the intro sheet and the results know about a level. Pure.
import type { Level, LevelResult, ReviewEvent, Skill, World } from '@/contract/types';
import type { IconName } from '@/art';

export const kindIcon: Record<Level['kind'], IconName> = { lesson: 'book', puzzle: 'puzzle', brush: 'brush', boss: 'crown' };

// ---------- the winding path ----------
// One world is a painting 400 units wide and, with eight levels, 1320 units tall. Everything is in these units, measured
// from the centre line and up from the bottom edge. The screen scales the whole painting. The art lane paints to the same numbers.
export const MAP_W = 400, GATE = 170, FIRST = 90, STEP = 130, TOP = 150;
const SWAY = [0, 62, 78, 26, -42, -78, -54, 0];
export interface Spot { x: number; y: number }
/** start: index of the world's first level among all levels. way: the road, from the bottom edge to the top edge. */
export interface Section { world: World; start: number; bottom: number; height: number; spots: Spot[]; way: Spot[] }

export function spotsFor(count: number, mirror = false): Spot[] {
  return Array.from({ length: count }, (_, i) => ({ x: SWAY[i % SWAY.length]! * (mirror ? -1 : 1), y: GATE + FIRST + i * STEP }));
}
export const heightFor = (count: number) => GATE + FIRST + Math.max(0, count - 1) * STEP + TOP;
/** Lays the worlds out from the bottom up. */
export function layoutMap(worlds: World[]): { sections: Section[]; height: number } {
  let bottom = 0, start = 0;
  const sections = worlds.map((world, w) => {
    const spots = spotsFor(world.levels.length, w % 2 === 1), height = heightFor(world.levels.length);
    const way = [{ x: 0, y: 0 }, { x: 0, y: GATE * 0.6 }, ...spots, { x: 0, y: height }];
    const s: Section = { world, start, bottom, height, spots, way };
    bottom += height; start += spots.length;
    return s;
  });
  return { sections, height: bottom };
}
/** A point on the road between two stones, `k` from 0 to 1. The same curve as pathThrough draws. */
export function between(a: Spot, b: Spot, k: number): Spot {
  const u = 1 - k, p = u * u * u, q = 3 * u * u * k, r = 3 * u * k * k, t = k * k * k, mid = (a.y + b.y) / 2;
  return { x: a.x * (p + q) + b.x * (r + t), y: a.y * p + mid * (q + r) + b.y * t };
}
/** A smooth path through the spots, in a box whose y axis points down and whose centre line is x = 0. */
export function pathThrough(points: Spot[], height: number): string {
  return points.map((p, i) => {
    const y = height - p.y;
    if (!i) return `M${p.x} ${y}`;
    const q = points[i - 1]!, mid = (height - q.y + y) / 2;
    return `C${q.x} ${mid} ${p.x} ${mid} ${p.x} ${y}`;
  }).join('');
}

// ---------- results ----------
/** What the learner showed they can do: an item counts when its last answer in this skill was right without a hint. */
export function canDo(r: Pick<LevelResult, 'reviews'>): Record<Skill, string[]> {
  const last = new Map<string, ReviewEvent>();
  for (const e of r.reviews) last.set(`${e.skill}|${e.itemId}`, e);
  const out: Record<Skill, string[]> = { read: [], listen: [], write: [], build: [] };
  for (const e of last.values()) if (e.correct && !e.hinted) out[e.skill].push(e.itemId);
  return out;
}

/** The first sense only, for tight places: "sun, day" becomes "sun". Notes in brackets go, unless the note is all there is. */
export const gloss = (meaning: string): string => meaning.replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]!.trim() || meaning.trim();
