// Everything the shell uses that another lane is still making. Each falls back to a plain stand-in, and switches to the
// real one the moment that lane exports it. When all are in, delete ./placeholder and the fallbacks.
import { createContext, type JSX } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';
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
interface SceneProps { world: WorldId | 'home' | 'title'; dim?: boolean; faded?: number; from?: number }
const Painted = art.Scene as (p: Omit<SceneProps, 'from'>) => JSX.Element;
/** How pale the land is around the level being played, so a lesson looks like the map it was opened from. */
export const LandLight = createContext(0);
/** How far the light reaches, as a share of the distance to the farthest corner. */
export const reach = (faded: number) => `${faded >= 1 ? 0 : 30 + 120 * (1 - faded)}%`;
/** The painted land. Colour spreads from the place where the sun was written; what the Blank still holds lies pale around it.
 *  `faded` runs from 1, all pale, to 0, all colour. `from` starts there and lets the light grow to `faded`. */
export function Scene({ world, dim, faded, from }: SceneProps): JSX.Element {
  const around = useContext(LandLight), to = Math.min(1, Math.max(0, faded || around)), [now, setNow] = useState(from ?? to);
  useEffect(() => { const id = setTimeout(() => setNow(to), from === undefined ? 0 : 450); return () => clearTimeout(id); }, [to]);
  if (from === undefined && (to === 0 || to === 1)) return <Painted world={world} dim={dim} faded={to} />;
  return <><Painted world={world} dim={dim} faded={1} /><div class="sunlit" aria-hidden="true" style={{ '--lit': reach(now) } as never}><Painted world={world} dim={dim} faded={0} /></div></>;
}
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
