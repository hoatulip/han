// What one tile looks like, including the mark of a special tile. Specials differ in shape, never only in colour.
import type { JSX } from 'preact';
import { TileArt } from '@/art';
import type { Special, Tile } from './engine';

/** Pigments for petals and chips. One per character, steady for the whole game. */
const PAINT = ['#f6a23c', '#7f8bd0', '#6fa84f', '#35a28f', '#e2573c', '#86cbe0', '#f5a8b4', '#a486dd', '#ffd35c', '#4aa585'];
export const paintOf = (id: string) => PAINT[(id.codePointAt(0) ?? 0) % PAINT.length];

export function Mark({ sp }: { sp: Special }): JSX.Element {
  if (sp === 'lantern') return (
    <svg class="hp-mark" viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="31" r="27" fill="#ffe08a" opacity=".55" />
      <path d="M30 3v7" stroke="#7a4210" stroke-width="2.6" stroke-linecap="round" />
      <rect x="20" y="9" width="20" height="5" rx="2.5" fill="#98500a" />
      <path d="M30 13c15 0 22 8 22 18s-7 17-22 17S8 41 8 31s7-18 22-18z" fill="#e2573c" />
      <path d="M30 13c6 0 9 8 9 18s-3 17-9 17-9-7-9-17 3-18 9-18z" fill="#f6a23c" />
      <path d="M14 22c4-5 9-6 12-6" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8" />
      <rect x="20" y="46" width="20" height="5" rx="2.5" fill="#98500a" />
      <path d="M26 51v6M30 51v8M34 51v6" stroke="#b0341f" stroke-width="2.2" stroke-linecap="round" />
    </svg>);
  if (sp === 'bloom') return (
    <svg class="hp-mark is-bloom" viewBox="0 0 60 60" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="30" cy="9" rx="8.5" ry="8" fill="#f5a8b4" stroke="#a5385a" stroke-width="1.6" transform={`rotate(${a} 30 30)`} />)}
    </svg>);
  return (
    <svg class="hp-mark" viewBox="0 0 60 60" aria-hidden="true" style={sp === 'col' ? { transform: 'rotate(90deg)' } : undefined}>
      <path d="M1 45c9-5 20-2 30-3 11-1 19-4 28 0-5 3-4 6 1 8-9 3-19 1-29 2-11 1-19 4-28 0 4-2 3-5-2-7z" fill="#24343a" />
      <path d="M1 30l9-7v14zM59 30l-9-7v14z" fill="#24343a" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" />
    </svg>);
}

export function TileFace({ tile, size }: { tile: Tile; size: number }): JSX.Element {
  if (tile.sp === 'lantern') return <Mark sp="lantern" />;
  return <>{tile.sp === 'bloom' && <Mark sp="bloom" />}<span class={`hp-art${tile.sp ? ' is-sp' : ''}`}><TileArt id={tile.id} size={Math.round(size * (tile.sp === 'bloom' ? 0.72 : 0.9))} /></span>{(tile.sp === 'row' || tile.sp === 'col') && <Mark sp={tile.sp} />}</>;
}
