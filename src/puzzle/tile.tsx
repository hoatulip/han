// What one tile looks like, including the mark of a special tile. Specials differ in shape, never only in colour.
import type { JSX } from 'preact';
import { TileArt, tileColor } from '@/art';
import type { Special, Tile } from './engine';

/** The pigment of petals and seeds thrown by this tile. */
export const paintOf = (id: string) => (id === '*' ? '#f6a23c' : tileColor(id));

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
    <svg class={`hp-mark is-${sp}`} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M-2 30L9 19c7-2 14 1 22 0 8-1 14-2 20 0L62 30 51 41c-8 2-14-1-21 0-8 1-15 2-21 0z" fill="#c9452b" stroke="#fffaf0" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M6 30l5-5v10zM54 30l-5-5v10z" fill="#fff0c2" />
    </svg>);
}

export function TileFace({ tile, size }: { tile: Tile; size: number }): JSX.Element {
  if (tile.sp === 'lantern') return <Mark sp="lantern" />;
  const scale = tile.sp === 'bloom' ? 0.72 : tile.sp === 'row' || tile.sp === 'col' ? 0.7 : 0.9;
  return <>{tile.sp && <Mark sp={tile.sp} />}<span class="hp-art"><TileArt id={tile.id} size={Math.round(size * scale)} /></span></>;
}
