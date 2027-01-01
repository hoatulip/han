// Which story beat is due, and when. Pure.
import type { Level, StoryBeat, WorldId } from '@/contract/types';

/** Beats for a moment, in the order written. */
export const beatsAt = (all: StoryBeat[], world: WorldId, when: StoryBeat['when']) => all.filter((b) => b.world === world && b.when === when);

/** The beat after the level just passed, when it has not been seen. Older unseen beats never pile up. */
export function dueAfter(all: StoryBeat[], seen: string[], levels: Level[], now: number, lastPassed: boolean): StoryBeat[] {
  const before = lastPassed ? levels[now] : levels[now - 1];
  return before ? all.filter((b) => b.when === `after:${before.id}` && !seen.includes(b.id)) : [];
}
export const dueArrival = (all: StoryBeat[], seen: string[], world: WorldId) => beatsAt(all, world, 'arrive').filter((b) => !seen.includes(b.id));

/** Everything a learner may watch again in a world: seen beats, and any whose moment has passed. */
export const replayable = (all: StoryBeat[], seen: string[], world: WorldId, passed: (levelId: string) => boolean) =>
  all.filter((b) => b.world === world && (seen.includes(b.id) || (b.when.startsWith('after:') && passed(b.when.slice(6)))));
