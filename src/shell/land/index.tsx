// The one place the shell asks for map paintings. The art lane's versions are used as soon as '@/art' exports them;
// until then the simple paintings in ./placeholder stand in. Delete the placeholder when both are in.
import type { JSX } from 'preact';
import * as art from '@/art';
import type { WorldId } from '@/contract/types';
import { MapPlaceholder, LandmarkPlaceholder } from './placeholder';

export type LandmarkKind = 'lesson' | 'puzzle' | 'brush' | 'boss';
export type LandmarkState = 'locked' | 'open' | 'done';
type Painting<P> = ((p: P) => JSX.Element) & { paintsRoad?: boolean };

const extra = art as unknown as { MapArt?: Painting<{ world: WorldId }>; Landmark?: Painting<{ kind: LandmarkKind; state: LandmarkState; world: WorldId }> };
/** Fills its box. The box is 800 x 1320 units with the road's centre line in the middle; phones see the middle 400. */
export const MapArt: Painting<{ world: WorldId }> = extra.MapArt ?? MapPlaceholder;
/** Fills a square box and stands on its bottom edge. */
export const Landmark: NonNullable<typeof extra.Landmark> = extra.Landmark ?? LandmarkPlaceholder;
/** Scene with the world's colour drained by `faded`, 0 to 1. */
export const Scene = art.Scene as (p: { world: WorldId | 'home' | 'title'; dim?: boolean; faded?: number }) => JSX.Element;
