// Names and faces of the people who speak, for fights and for going back to a moment.
import type { WorldId } from '@/contract/types';
import { getWorld } from '@/content';
import story from '@/content/data/story.json';
import { tl } from '@/i18n';
import { castNames } from '@/shell/parts';

/** "Grandpa Moss, the napping mountain" is his title; when he talks he is Grandpa Moss. */
export const shortName = (world: WorldId): string => tl(getWorld(world).guardian).split(',')[0];
export const nameOf = (who: string, world: WorldId): string => {
  if (who === 'guardian') return shortName(world);
  const other = /^guardian-(w\d)$/.exec(who)?.[1] as WorldId | undefined;
  if (other) return shortName(other);
  const said = castNames[who] ?? story.cast.find((x) => x.id === who)?.name;
  return said ? tl(said) : who;
};
export const faceOf = (who: string, world: WorldId): string => (who === 'guardian' ? `guardian-${world}` : who);
