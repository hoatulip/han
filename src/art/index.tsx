// Art API. Owned by the art lane. Signatures are the contract.
import './generated/surfaces.css';
import './tokens.css';
import './art.css';
import type { Speaker, WorldId } from '@/contract/types';
import type { JSX } from 'preact';
import { Card } from '@/cards';
import * as cards from '@/cards';
import { glyphOnPage } from './kit';
import { Painted, urlOf } from './painted';
import { tileUri } from './tiles';
import pieces from './generated/pieces.json';
import icons from './generated/icons.json';

const painted = import.meta.glob<string>('./pieces/*.webp', { eager: true, query: '?url', import: 'default' });
/** The painted piece, or its flat drawing where none has been painted. */
const pieceUrl = (id: string) => painted[`./pieces/${(pieces as Record<string, { file: string }>)[id]?.file}.webp`] ?? tileUri(id);

export { tileColor } from './tiles';
export { PowerFx } from './PowerFx';

export type Mood = 'idle' | 'happy' | 'wow' | 'sad' | 'sleepy';
/** Evolution stages: 0 the thing itself as a spirit, 1 oracle bone form, 2 bronze or seal form, 3 modern character. */
export type Stage = 0 | 1 | 2 | 3;

/** The character's picture. A thin wrapper: the drawings belong to the cards lane. */
export function Spirit(p: { id: string; size?: number; mood?: Mood; title?: string }): JSX.Element {
  return <Card id={p.id} size={p.size} title={p.title} />;
}
type EvolveProps = { id: string; progress: number; size?: number; modern: JSX.Element };
/** The drawn steps belong to the cards lane too. Looked up by name so that either lane can be merged first. */
const Evolve = (cards as { Evolve?: (p: EvolveProps) => JSX.Element }).Evolve;
/** Picture to modern character by way of its old forms. `progress` runs 0 to 3. */
export function Evolution(p: { id: string; progress: number; size?: number }): JSX.Element {
  const n = p.size ?? 160, k = Math.min(1, Math.max(0, p.progress - 1)), at = { gridArea: '1 / 1' };
  const modern = <svg aria-hidden="true" viewBox="0 0 200 200" width={n} height={n} dangerouslySetInnerHTML={{ __html: glyphOnPage(p.id, '#25324a') }} />;
  if (Evolve) return <Evolve id={p.id} progress={p.progress} size={n} modern={modern} />;
  return <span data-progress={p.progress} style={{ display: 'inline-grid', placeItems: 'center', width: `${n}px`, height: `${n}px` }}>
    <span aria-hidden={k > .5} style={{ ...at, opacity: 1 - k }}><Card id={p.id} size={n} /></span><span style={{ ...at, opacity: k }}>{modern}</span></span>;
}
/** Small flat version of a glyph for puzzle tiles: readable at 40 px, distinct in silhouette and colour. */
export function TileArt(p: { id: string; size?: number }): JSX.Element {
  const n = p.size ?? 44;
  return <img class="tile-art" src={pieceUrl(p.id)} width={n} height={n} alt={p.id} draggable={false} decoding="sync" style={{ display: 'block', width: `${n}px`, height: `${n}px`, pointerEvents: 'none', userSelect: 'none' }} />;
}
/** Worlds still waiting for their own painting borrow another one under a wash of their key colour. */
const stand: Record<string, [string, string]> = { w2: ['home', '#e8823a'], w3: ['home', '#6a3a8a'], w4: ['w1', '#1f6a68'], w5: ['w1', '#7cc0e8'], w6: ['home', '#2c3a80'] };
const wash = (c: string) => <i aria-hidden="true" style={{ position: 'absolute', inset: 0, background: c, mixBlendMode: 'soft-light', opacity: '.8' }} />;
/** Full-bleed painted background. `faded` 0 to 1 is how far the Blank has drained it; `dim` lays a veil of paper under text. */
export function Scene(p: { world: WorldId | 'home' | 'title'; dim?: boolean; faded?: number }): JSX.Element {
  const own = urlOf(`scene-${p.world}`), swap = own ? undefined : stand[p.world], f = Math.min(1, Math.max(0, p.faded ?? 0));
  return <div class="hl-scene" data-scene={p.world} aria-hidden="true">
    <img src={own ?? urlOf(`scene-${swap?.[0] ?? 'home'}`)} alt="" draggable={false} style={{ opacity: String(1 - .5 * f), filter: f ? `saturate(${(1 - .88 * f).toFixed(2)}) brightness(${(1 + .14 * f).toFixed(2)})` : 'none' }} />
    {swap && f < 1 && wash(swap[1])}{p.dim && <i class="hl-scene-dim" />}
  </div>;
}
/** The land a road runs through: 800 x 1320 units, road included, matching src/shell/levels.ts. Fills its box. */
export function MapArt(p: { world: WorldId }): JSX.Element {
  const own = urlOf(`map-${p.world}`), mirror = +p.world.slice(1) % 2 === 0;
  return <div data-map={p.world} aria-hidden="true" style={{ position: 'relative', width: '100%', height: '100%' }}>
    <img src={own ?? urlOf('map-w1')} alt="" decoding="async" draggable={false} style={{ display: 'block', width: '100%', height: '100%', transform: !own && mirror ? 'scaleX(-1)' : 'none' }} />
    {!own && stand[p.world] && wash(stand[p.world]![1])}</div>;
}
MapArt.paintsRoad = true;
/** A place beside the road. Fills its box and stands on the bottom edge. `locked` is the same place with its colour gone. */
export function Landmark(p: { kind: 'lesson' | 'puzzle' | 'brush' | 'boss'; state: 'locked' | 'open' | 'done'; world?: WorldId; size?: number }): JSX.Element {
  const world = p.world ?? 'w1', s = p.state === 'done' ? 'done' : 'open';
  if (p.kind === 'boss') return <Guardian world={world} hp={p.state === 'done' ? 0 : 1} mood={p.state === 'done' ? 'happy' : 'sleepy'} size={p.size ?? 0} />;
  return <Painted name={urlOf(`place-${world}-${p.kind}-${s}`) ? `place-${world}-${p.kind}-${s}` : `place-w1-${p.kind}-${s}`} size={p.size ?? 0} pale={p.state === 'locked' ? .35 : 0} cls={s === 'done' ? 'is-lit' : ''} />;
}
/** Dot, the river otter whose paws are always wet with ink. Two moods more than the rest of the cast. */
export function Companion(p: { mood?: Mood | 'sly' | 'cross'; size?: number; running?: boolean }): JSX.Element {
  return <Painted name={`dot-${p.running ? 'run' : p.mood ?? 'idle'}`} size={p.size ?? 96} live />;
}
/** Mo, the hero: a brush as tall as a person, and one long sleeve soaked in ink. `write` is seen from behind. Feet stay in place from pose to pose. */
export function Hero(p: { pose?: 'idle' | 'stand' | 'walk' | 'cast' | 'hurt' | 'cheer' | 'write'; size?: number }): JSX.Element {
  return <Painted name={`mo-${!p.pose || p.pose === 'stand' ? 'idle' : p.pose}`} size={p.size ?? 160} live />;
}
/** Mo and Dot together. `pale` is the moment after a splash from the Blank. */
export function Traveller(p: { pose?: 'walk' | 'ready' | 'write' | 'cheer'; pale?: boolean; size?: number }): JSX.Element {
  return <Painted name={`pair-${p.pose ?? 'ready'}`} size={p.size ?? 180} live pale={p.pale ? 1 : 0} />;
}
/** Master Bai, the Pale Scholar. */
export function Villain(p: { mood?: 'calm' | 'angry' | 'hurt'; size?: number }): JSX.Element {
  return <Painted name={`bai-${p.mood ?? 'calm'}`} size={p.size ?? 200} live />;
}
const faces: Record<string, string> = { hero: 'mo', otter: 'dot', companion: 'dot', scholar: 'bai', villain: 'bai', moss: 'w1', ember: 'w2', ladle: 'w3', tabby: 'w4', crane: 'w5', w6: 'bai' };
/** Head and shoulders for the dialogue box. `who`: mo, dot, jing, bai, weaver, guardian (with `world`) or guardian-w1 to guardian-w6. */
export function Portrait(p: { who: Speaker; mood?: Mood; size?: number; world?: WorldId }): JSX.Element {
  const raw = p.who === 'guardian' ? p.world ?? 'w1' : p.who.replace(/^guardian-/, ''), id = faces[raw] ?? raw, m = p.mood ?? 'idle';
  const mood = id[0] === 'w' && id.length === 2 ? (m === 'happy' || m === 'sleepy' ? 'calm' : 'troubled') : id === 'bai' && (m === 'happy' || m === 'sleepy') ? 'idle' : m;
  return <Painted name={`face-${id}-${mood}`} size={p.size ?? 96} cls="hl-face" />;
}
/** The guardian of each world. `hp` runs 1 to 0: colour floods back as it falls. Size 0 fills the parent. */
export function Guardian(p: { world: WorldId; hp: number; mood?: Mood; size?: number }): JSX.Element {
  const calm = p.hp <= 0 || p.mood === 'happy', asleep = !calm && p.mood === 'sleepy' && p.world === 'w1';
  return <Painted name={`guardian-${p.world}-${calm ? 'calm' : asleep ? 'asleep' : 'troubled'}`} size={p.size ?? 160} live pale={calm ? 0 : Math.min(1, Math.max(0, p.hp)) * .75} cls={calm ? 'is-lit' : ''} />;
}
export type IconName = 'back' | 'close' | 'sound' | 'mute' | 'star' | 'lock' | 'brush' | 'puzzle' | 'book' | 'crown' | 'settings' | 'grove' | 'map' | 'hint' | 'play' | 'slow' | 'check' | 'redo' | 'recall';
/** One brush-cut set in a single ink. Takes the colour of the text around it. */
export function Icon(p: { name: IconName; size?: number }): JSX.Element {
  const n = p.size ?? 24;
  return <svg class="hl-icon" aria-hidden="true" data-icon={p.name} viewBox="0 0 100 100" width={n} height={n} fill="currentColor" style={{ display: 'inline-block', flex: 'none', verticalAlign: '-.16em' }}>{(icons as Record<string, string[]>)[p.name]!.map(d => <path d={d} fill-rule={d.indexOf('M', 1) > 0 ? 'evenodd' : 'nonzero'} />)}</svg>;
}
