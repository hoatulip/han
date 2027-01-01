// Art API. Owned by the art lane. Signatures are the contract.
import './tokens.css';
import './art.css';
import type { WorldId } from '@/contract/types';
import type { JSX } from 'preact';
import { spiritSvg } from './spirits';
import { tileUri } from './tiles';

export { tileColor } from './tiles';

export type Mood = 'idle' | 'happy' | 'wow' | 'sad' | 'sleepy';
/** Evolution stages: 0 the thing itself as a spirit, 1 oracle bone form, 2 bronze or seal form, 3 modern character. */
export type Stage = 0 | 1 | 2 | 3;

/** One inline picture. Small ones do not animate, so a full collection page stays smooth. */
function Picture(p: { svg: string; size: number; mood: Mood; title?: string; cls?: string }): JSX.Element {
  const a11y = p.title ? { role: 'img' as const, 'aria-label': p.title } : { 'aria-hidden': true as const };
  return <span class={`sp ${p.size >= 72 ? 'sp-live' : ''} ${p.cls ?? ''}`} data-mood={p.mood} {...a11y} style={{ width: `${p.size}px`, height: `${p.size}px` }}>
    <svg viewBox="0 0 200 200" width={p.size} height={p.size} dangerouslySetInnerHTML={{ __html: p.svg }} /></span>;
}

/** The character as a living spirit. Falls back to a friendly generic spirit holding the character when it has no drawing. */
export function Spirit(p: { id: string; size?: number; mood?: Mood; title?: string }): JSX.Element {
  const mood = p.mood ?? 'idle';
  return <Picture svg={spiritSvg(p.id, mood)} size={p.size ?? 96} mood={mood} title={p.title ?? p.id} />;
}
/** Picture to oracle form to modern character. `progress` runs 0 to 3; fractional values are mid-morph. */
export function Evolution(p: { id: string; progress: number; size?: number }): JSX.Element {
  return <span data-progress={p.progress} style={{ fontSize: `${(p.size ?? 160) * 0.7}px` }}>{p.id}</span>;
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
/** The player's companion, an original character. */
export function Companion(p: { mood?: Mood; size?: number }): JSX.Element {
  return <span data-mood={p.mood ?? 'idle'} style={{ fontSize: `${(p.size ?? 96) * 0.7}px` }}>灵</span>;
}
/** The boss of each world. `hp` runs 1 to 0. */
export function Guardian(p: { world: WorldId; hp: number; mood?: Mood; size?: number }): JSX.Element {
  return <span data-world={p.world} style={{ fontSize: `${(p.size ?? 160) * 0.7}px` }}>山</span>;
}
export type IconName = 'back' | 'close' | 'sound' | 'mute' | 'star' | 'lock' | 'brush' | 'puzzle' | 'book' | 'crown' | 'settings' | 'grove' | 'map' | 'hint' | 'play' | 'slow' | 'check' | 'redo' | 'recall';
export function Icon(p: { name: IconName; size?: number }): JSX.Element {
  return <span aria-hidden="true" data-icon={p.name} style={{ fontSize: `${p.size ?? 24}px` }}>●</span>;
}
