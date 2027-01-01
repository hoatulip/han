// Character card API. Owned by the cards lane. Drawings are painted in code by tools/cards and baked to src/cards/generated.
import type { JSX } from 'preact';
import manifest from './generated/manifest.json';
const urls = import.meta.glob<string>('./generated/*.webp', { eager: true, query: '?url', import: 'default' });
const files = manifest as Record<string, { file: string } | undefined>;
const urlOf = (id: string): string | undefined => { const f = Object.hasOwn(files, id) ? files[id] : undefined; return f && urls[`./generated/${f.file}`]; };
/** The character drawn so that its strokes are the thing it means. Square. Without a drawing it shows the plain character. */
export function Card(p: { id: string; size?: number; title?: string }): JSX.Element {
  const size = p.size ?? 96, label = p.title ?? p.id, src = urlOf(p.id);
  if (!src) return <span role="img" aria-label={label} style={{ fontSize: `${size * 0.7}px` }}>{p.id}</span>;
  return <img src={src} alt={label} width={size} height={size} decoding="async" draggable={false} style={{ display: 'block', borderRadius: '9%' }} />;
}
/** True when a finished drawing exists. */
export const hasCard = (id: string): boolean => urlOf(id) !== undefined;
/** Evolution stages that honestly exist for this character. Oracle and seal forms are added only once redrawn and checked. */
export const stagesOf = (_id: string): ('picture' | 'oracle' | 'seal' | 'modern')[] => ['picture', 'modern'];
