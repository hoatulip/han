// Art API. Owned by the art lane. Signatures are the contract.
import './tokens.css';
import './art.css';
import type { Speaker, WorldId } from '@/contract/types';
import type { JSX } from 'preact';
import { Card } from '@/cards';
import { glyphOnPage } from './kit';
import { Painted } from './painted';
import { tileUri } from './tiles';
import icons from './generated/icons.json';

export { tileColor } from './tiles';

export type Mood = 'idle' | 'happy' | 'wow' | 'sad' | 'sleepy';
/** Evolution stages: 0 the thing itself as a spirit, 1 oracle bone form, 2 bronze or seal form, 3 modern character. */
export type Stage = 0 | 1 | 2 | 3;

/** The character's picture. A thin wrapper: the drawings belong to the cards lane. */
export function Spirit(p: { id: string; size?: number; mood?: Mood; title?: string }): JSX.Element {
  return <Card id={p.id} size={p.size} title={p.title} />;
}
/** Picture to modern character, a cross-fade until the cards lane exports its own. `progress` runs 0 to 3. */
export function Evolution(p: { id: string; progress: number; size?: number }): JSX.Element {
  const n = p.size ?? 160, k = Math.min(1, Math.max(0, p.progress - 1)), at = { gridArea: '1 / 1' };
  return <span data-progress={p.progress} style={{ display: 'inline-grid', placeItems: 'center', width: `${n}px`, height: `${n}px` }}>
    <span aria-hidden={k > .5} style={{ ...at, opacity: 1 - k }}><Card id={p.id} size={n} /></span>
    <svg aria-hidden="true" viewBox="0 0 200 200" width={n} height={n} style={{ ...at, opacity: k }} dangerouslySetInnerHTML={{ __html: glyphOnPage(p.id, '#25324a') }} /></span>;
}
/** Small flat version of a glyph for puzzle tiles: readable at 40 px, distinct in silhouette and colour. */
export function TileArt(p: { id: string; size?: number }): JSX.Element {
  const n = p.size ?? 44;
  return <img class="tile-art" src={tileUri(p.id)} width={n} height={n} alt={p.id} draggable={false} decoding="sync" style={{ display: 'block', width: `${n}px`, height: `${n}px`, pointerEvents: 'none', userSelect: 'none' }} />;
}
/** Full-bleed painted background for a world. */
export function Scene(p: { world: WorldId | 'home' | 'title'; dim?: boolean }): JSX.Element {
  return <div data-scene={p.world} style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#bfe3e0,#f6efcf)' }} />;
}
/** Dot, the river otter whose tail is a brush. */
export function Companion(p: { mood?: Mood; size?: number; running?: boolean }): JSX.Element {
  return <Painted name={`dot-${p.running ? 'run' : p.mood ?? 'idle'}`} size={p.size ?? 96} live />;
}
/** Mo, the hero, with a brush as tall as they are. Feet stay in place from pose to pose. */
export function Hero(p: { pose?: 'idle' | 'stand' | 'walk' | 'cast' | 'hurt' | 'cheer'; size?: number }): JSX.Element {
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
/** The boss of each world. `hp` runs 1 to 0. */
export function Guardian(p: { world: WorldId; hp: number; mood?: Mood; size?: number }): JSX.Element {
  return <span data-world={p.world} style={{ fontSize: `${(p.size ?? 160) * 0.7}px` }}>山</span>;
}
export type IconName = 'back' | 'close' | 'sound' | 'mute' | 'star' | 'lock' | 'brush' | 'puzzle' | 'book' | 'crown' | 'settings' | 'grove' | 'map' | 'hint' | 'play' | 'slow' | 'check' | 'redo' | 'recall';
/** One brush-cut set in a single ink. Takes the colour of the text around it. */
export function Icon(p: { name: IconName; size?: number }): JSX.Element {
  const n = p.size ?? 24;
  return <svg class="hl-icon" aria-hidden="true" data-icon={p.name} viewBox="0 0 100 100" width={n} height={n} fill="currentColor" style={{ display: 'inline-block', flex: 'none', verticalAlign: '-.16em' }}>{(icons as Record<string, string[]>)[p.name]!.map(d => <path d={d} fill-rule={d.indexOf('M', 1) > 0 ? 'evenodd' : 'nonzero'} />)}</svg>;
}
