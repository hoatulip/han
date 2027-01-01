// What one tile looks like, including the mark of a special tile. Specials differ in shape, never only in colour.
import type { JSX } from 'preact';
import { TileArt, tileColor } from '@/art';
import type { Special, Tile } from './engine';

/** The pigment of petals and seeds thrown by this tile. */
export const paintOf = (id: string) => (id === '*' ? '#bb4a33' : tileColor(id));

export function Mark({ sp }: { sp: Special }): JSX.Element {
  if (sp === 'lantern') return (
    <svg class="hp-mark" viewBox="0 0 60 60" aria-hidden="true">
      <path d="M2 30l7-5-5-8 9-1-1-9 9 3 3-8 6 6 6-6 3 8 9-3-1 9 9 1-5 8 7 5-7 5 5 8-9 1 1 9-9-3-3 8-6-6-6 6-3-8-9 3 1-9-9-1 5-8z" fill="#f9ebc0" />
      <path d="M30 2v9M21 10l18 .6-.4 4.400-17.400-.4zM21.500 46l17.200-.5.5 4.500-18 .3zM27 50l-.6 8 1.800.1.700-8zM33 50l.3 8 1.800-.2-.4-8z" fill="#5b4326" stroke="#5b4326" stroke-width="1.200" />
      <path d="M29 13.500c14-.6 23 7 22.600 17C51 41 43 47 30 47 16 47 8.400 40.500 8.300 30.400 8.200 20.500 16 14 29 13.500z" fill="#bb4a33" />
      <path d="M8.600 33c10 2.600 28 .6 43-4.600C52.500 40 43 47 30 47 17 47 9.400 41 8.600 33z" fill="#93372c" />
      <path d="M30 14c6.500.4 9.600 7.500 9.500 16.400C39.400 40 36 46.600 30 46.600s-9.700-7-9.600-16.300C20.500 21 23.600 13.700 30 14z" fill="#f3c45e" />
      <path d="M20.500 33c6 1 13 .4 19-1.600-.2 9-3.500 15.200-9.500 15.200S20.600 41 20.500 33z" fill="#dca63f" />
    </svg>);
  if (sp === 'bloom') return (
    <svg class="hp-mark is-bloom" viewBox="0 0 60 60" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a} 30 30)`}><path d="M30 0c6 1 9.500 6 8.600 11.500C37.800 16.500 34 19 30 19s-8-2.600-8.700-7.600C20.600 6 24.500.6 30 0z" fill="#e0b3bf" /><path d="M21.400 10c5 2.400 11 2.700 17.300.6-.5 5.800-4.500 8.400-8.700 8.400s-8.200-3-8.600-9z" fill="#b8607a" /></g>)}
    </svg>);
  return (
    <svg class={`hp-mark is-${sp}`} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M-2 31L8 18c8-3 14 2 22 .6 8-1.400 15-2.600 22-.2L62 29.500 51 42c-7 2-14-1.400-21-.4-8 1.200-15 2-22 .2z" fill="#bb4a33" />
      <path d="M-2 31c14 2 42 1.500 64-1.500L51 42c-7 2-14-1.400-21-.4-8 1.200-15 2-22 .2z" fill="#93372c" />
      <path d="M3 30.500l6.500-6.500.6 12zM57 29.700l-6.500-6 .2 12z" fill="#fbf4e4" />
    </svg>);
}

export function TileFace({ tile, size }: { tile: Tile; size: number }): JSX.Element {
  if (tile.sp === 'lantern') return <Mark sp="lantern" />;
  const scale = tile.sp === 'bloom' ? 0.72 : tile.sp === 'row' || tile.sp === 'col' ? 0.7 : 0.9;
  return <>{tile.sp && <Mark sp={tile.sp} />}<span class="hp-art"><TileArt id={tile.id} size={Math.round(size * scale)} /></span></>;
}
