// Art API. Owned by the art lane. Signatures are the contract; these bodies are placeholders.
import './tokens.css';
import type { WorldId } from '@/contract/types';
import type { JSX } from 'preact';

export type Mood = 'idle' | 'happy' | 'wow' | 'sad' | 'sleepy';
/** Evolution stages: 0 the thing itself as a spirit, 1 oracle bone form, 2 bronze or seal form, 3 modern character. */
export type Stage = 0 | 1 | 2 | 3;

/** The character as a living spirit. Falls back to a friendly generic spirit holding the character when it has no drawing. */
export function Spirit(p: { id: string; size?: number; mood?: Mood; title?: string }): JSX.Element {
  return <span role="img" aria-label={p.title ?? p.id} style={{ fontSize: (p.size ?? 96) * 0.7 }}>{p.id}</span>;
}
/** Picture to oracle form to modern character. `progress` runs 0 to 3; fractional values are mid-morph. */
export function Evolution(p: { id: string; progress: number; size?: number }): JSX.Element {
  return <span data-progress={p.progress} style={{ fontSize: (p.size ?? 160) * 0.7 }}>{p.id}</span>;
}
/** Small flat version of a glyph for puzzle tiles: readable at 40 px, distinct in silhouette and colour. */
export function TileArt(p: { id: string; size?: number }): JSX.Element {
  return <span style={{ fontSize: (p.size ?? 44) * 0.7 }}>{p.id}</span>;
}
/** Full-bleed painted background for a world. */
export function Scene(p: { world: WorldId | 'home' | 'title'; dim?: boolean }): JSX.Element {
  return <div data-scene={p.world} style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#bfe3e0,#f6efcf)' }} />;
}
/** The player's companion, an original character. */
export function Companion(p: { mood?: Mood; size?: number }): JSX.Element {
  return <span data-mood={p.mood ?? 'idle'} style={{ fontSize: (p.size ?? 96) * 0.7 }}>灵</span>;
}
/** The boss of each world. `hp` runs 1 to 0. */
export function Guardian(p: { world: WorldId; hp: number; mood?: Mood; size?: number }): JSX.Element {
  return <span data-world={p.world} style={{ fontSize: (p.size ?? 160) * 0.7 }}>山</span>;
}
export type IconName = 'back' | 'close' | 'sound' | 'mute' | 'star' | 'lock' | 'brush' | 'puzzle' | 'book' | 'crown' | 'settings' | 'grove' | 'map' | 'hint' | 'play' | 'slow' | 'check' | 'redo' | 'recall';
export function Icon(p: { name: IconName; size?: number }): JSX.Element {
  return <span aria-hidden="true" data-icon={p.name} style={{ fontSize: p.size ?? 24 }}>●</span>;
}
