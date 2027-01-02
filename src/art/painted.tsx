// Pictures painted ahead of time by tools/art/bake.mjs. Width and height are known, so nothing jumps while they load.
import type { JSX } from 'preact';
import book from './generated/baked.json';

const files = import.meta.glob<string>('./baked/*.webp', { eager: true, query: '?url', import: 'default' });
const sizes = book as Record<string, { w: number; h: number }>;
export const urlOf = (name: string): string | undefined => files[`./baked/${name}.webp`];

/** Decorative by default: whoever places it gives the words. `size` is the width, or 0 to fill the parent. `pale` runs 0 to 1. */
export function Painted(p: { name: string; size: number; live?: boolean; pale?: number; cls?: string }): JSX.Element {
  const url = urlOf(p.name), z = sizes[p.name], pale = p.pale ?? 0;
  const style: Record<string, string> = p.size ? { width: `${p.size}px`, height: `${Math.round(p.size * (z ? z.h / z.w : 1))}px` } : { width: '100%', height: '100%' };
  if (pale) style.filter = `saturate(${(1 - .85 * pale).toFixed(2)}) brightness(${(1 + .07 * pale).toFixed(2)}) contrast(${(1 - .14 * pale).toFixed(2)})`;
  if (!url) return <span class="hl-art" data-art={p.name} aria-hidden="true" style={{ ...style, display: 'inline-block' }} />;
  return <img class={`hl-art ${p.live ? 'is-live' : ''} ${p.cls ?? ''}`} data-art={p.name} src={url} alt="" decoding="async" draggable={false} style={style} />;
}
