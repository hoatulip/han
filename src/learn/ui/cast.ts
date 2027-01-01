// Names and faces of the people who speak, for fights and for going back to a moment.
import type { WorldId } from '@/contract/types';
import { speakerName } from '@/content';
import { tl } from '@/i18n';

/** "Grandpa Moss, the napping mountain" is his title; when he talks he is Grandpa Moss. */
export const nameOf = (who: string, world: WorldId): string => tl(speakerName(who, world)).split(',')[0];
export const shortName = (world: WorldId): string => nameOf('guardian', world);
export const faceOf = (who: string, world: WorldId): string => (who === 'guardian' ? `guardian-${world}` : who);
