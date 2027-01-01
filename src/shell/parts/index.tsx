// Everything the shell uses that another lane is still making. Each falls back to a plain stand-in, and switches to the
// real one the moment that lane exports it. When all are in, delete ./placeholder and the fallbacks.
import type { JSX } from 'preact';
import * as art from '@/art';
import type { Mood } from '@/art';
import * as content from '@/content';
import type { L10n, WorldId } from '@/contract/types';
import { BlankCard, HeroPlaceholder, LandmarkPlaceholder, MapPlaceholder, PortraitPlaceholder, StorySeed } from './placeholder';

export type LandmarkKind = 'lesson' | 'puzzle' | 'brush' | 'boss';
export type LandmarkState = 'locked' | 'open' | 'done';
type Painting<P> = ((p: P) => JSX.Element) & { paintsRoad?: boolean };
interface FromArt {
  MapArt?: Painting<{ world: WorldId }>;
  Landmark?: Painting<{ kind: LandmarkKind; state: LandmarkState; world: WorldId }>;
  Hero?: Painting<{ pose?: 'stand' | 'walk' | 'cast'; mood?: Mood; size?: number }>;
  Portrait?: Painting<{ who: string; mood?: Mood; size?: number }>;
  CharCard?: Painting<{ id: string; size?: number; faded?: number }>;
}
const extra = art as unknown as FromArt;
/** Fills its box. The box is 800 x 1320 units with the road's centre line in the middle; phones see the middle 400. */
export const MapArt: Painting<{ world: WorldId }> = extra.MapArt ?? MapPlaceholder;
/** Fills a square box and stands on its bottom edge. */
export const Landmark: NonNullable<FromArt['Landmark']> = extra.Landmark ?? LandmarkPlaceholder;
/** Scene with the world's colour drained by `faded`, 0 to 1. */
export const Scene = art.Scene as (p: { world: WorldId | 'home' | 'title'; dim?: boolean; faded?: number }) => JSX.Element;
export const Hero: NonNullable<FromArt['Hero']> = extra.Hero ?? HeroPlaceholder;
export const Portrait: NonNullable<FromArt['Portrait']> = extra.Portrait ?? PortraitPlaceholder;
/** The painted title shows the hero writing. Until it does, the shell places the two of them itself. */
export const titleHasHero = extra.Hero !== undefined;
/** The character as a picture, square. `faded` 1 is blank paper, 0 is full colour. */
export const CharCard: NonNullable<FromArt['CharCard']> = extra.CharCard ?? BlankCard;

// ---------- story ----------
export interface StoryLine { who: string; text: L10n; zh?: string }
export interface StoryBeat { id: string; world: WorldId; when: 'arrive' | 'boss-intro' | 'boss-outro' | `after:${string}`; lines: StoryLine[] }
const told = content as unknown as { story?: StoryBeat[]; cast?: Record<string, L10n> };
export const story: StoryBeat[] = told.story?.length ? told.story : StorySeed;
/** Names of the people who speak. Story data may name them; otherwise the shell's own strings do. */
export const castNames: Record<string, L10n> = told.cast ?? {};
