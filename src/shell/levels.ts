// What the map, the intro sheet and the results know about a level. Pure.
import type { Level, LevelResult, ReviewEvent, Skill, World } from '@/contract/types';
import type { IconName } from '@/art';

export const kindIcon: Record<Level['kind'], IconName> = { lesson: 'book', puzzle: 'puzzle', brush: 'brush', boss: 'crown' };

// ---------- the winding path ----------
export const GATE = 176, FIRST = 92, STEP = 118, TOP = 132;
const SWAY = [0, 0.8, 1, 0.35, -0.5, -1, -0.7, 0];
export interface Spot { x: number; y: number }                       // from the centre line, and up from the bottom of its world
export interface Section { world: World; start: number; bottom: number; height: number; spots: Spot[] }

/** Lays the worlds out from the bottom up. `start` is the index of the world's first level among all levels. */
export function layoutMap(worlds: World[], sway: number, minHeight = 0): { sections: Section[]; height: number } {
  let bottom = 0, start = 0;
  const sections = worlds.map((world, w) => {
    const n = world.levels.length;
    const spots = world.levels.map((_, i) => ({
      x: Math.round(SWAY[i % SWAY.length]! * sway * (w % 2 ? -1 : 1)),
      y: GATE + FIRST + i * STEP,
    }));
    const height = Math.max(minHeight, GATE + FIRST + Math.max(0, n - 1) * STEP + TOP);
    const s: Section = { world, start, bottom, height, spots };
    bottom += height; start += n;
    return s;
  });
  return { sections, height: bottom };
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
