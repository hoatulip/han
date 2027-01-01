// Everything the shell uses that another lane is still making. Each falls back to a plain stand-in, and switches to the
// real one the moment that lane exports it. When all are in, delete ./placeholder and the fallbacks.
import type { JSX } from 'preact';
import * as art from '@/art';
import type { Mood } from '@/art';
import { Card, hasCard } from '@/cards';
import type { L10n, WorldId } from '@/contract/types';
import storyData from '@/content/data/story.json';
import { BlankCard, HeroPlaceholder, LandmarkPlaceholder, MapPlaceholder, PortraitPlaceholder } from './placeholder';

export type LandmarkKind = 'lesson' | 'puzzle' | 'brush' | 'boss';
export type LandmarkState = 'locked' | 'open' | 'done';
type Painting<P> = ((p: P) => JSX.Element) & { paintsRoad?: boolean };
interface FromArt {
  MapArt?: Painting<{ world: WorldId }>;
  Landmark?: Painting<{ kind: LandmarkKind; state: LandmarkState; world: WorldId }>;
  Hero?: Painting<{ pose?: 'stand' | 'walk' | 'cast'; mood?: Mood; size?: number }>;
  Portrait?: Painting<{ who: string; mood?: Mood; size?: number }>;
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
export function CharCard({ id, size = 96, faded = 0 }: { id: string; size?: number; faded?: number }) {
  return (
    <span class="card-pic" aria-hidden="true" style={{ width: `${size}px`, height: `${size}px`, '--faded': faded } as never}>
      <span class="card-ink">{hasCard(id) ? <Card id={id} size={size} /> : <BlankCard id={id} size={size} />}</span>
    </span>
  );
}

/** Names of the people in the story: Mo, Dot, Jing, Master Bai, the Moon Weaver. Guardians are named by their world. */
export const castNames: Record<string, L10n> = Object.fromEntries(storyData.cast.map((c) => [c.id, c.name]));
