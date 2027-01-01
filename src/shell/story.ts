// Which story beat is due, and when. Pure.
import type { Level, WorldId } from '@/contract/types';
import type { StoryBeat } from './parts';

/** Beats for a moment, in the order written. */
export const beatsAt = (all: StoryBeat[], world: WorldId, when: StoryBeat['when']) => all.filter((b) => b.world === world && b.when === when);

/** What plays when the map opens: the beat after the level just passed, then the arrival. Older unseen beats never pile up. */
export function dueOnMap(all: StoryBeat[], seen: string[], levels: Level[], now: number, lastPassed: boolean): StoryBeat[] {
  const here = levels[now]!, before = lastPassed ? here : levels[now - 1];
  return [
    ...(before ? all.filter((b) => b.when === `after:${before.id}`) : []),
    ...beatsAt(all, here.world, 'arrive'),
  ].filter((b) => !seen.includes(b.id));
}
/** Everything a learner may watch again in a world: seen beats, and any whose moment has passed. */
export const replayable = (all: StoryBeat[], seen: string[], world: WorldId, passed: (levelId: string) => boolean) =>
  all.filter((b) => b.world === world && (seen.includes(b.id) || (b.when.startsWith('after:') && passed(b.when.slice(6)))));
