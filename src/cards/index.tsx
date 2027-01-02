// Character card API. Owned by the cards lane. Drawings are painted in code by tools/cards and baked to src/cards/generated.
import type { JSX } from 'preact';
import { hasOld, OldForm } from './OldForm';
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
/** Evolution stages that honestly exist for this character. Oracle and seal forms only where the linguist has checked them (old.ts). */
export const stagesOf = (id: string): ('picture' | 'oracle' | 'seal' | 'modern')[] => (hasOld(id) ? ['picture', 'oracle', 'seal', 'modern'] : ['picture', 'modern']);
export { OldForm };
/** The way from picture to today's character. `progress`: 0 picture, 1 oracle bone, 2 small seal, 3 modern. Pass today's character as `modern`. Without old forms the picture fades straight into it. */
export function Evolve(p: { id: string; progress: number; size?: number; modern: JSX.Element }): JSX.Element {
  const n = p.size ?? 160, at = Math.min(3, Math.max(0, p.progress)), is = hasOld(p.id), up = (a: number) => Math.min(1, Math.max(0, at - a));
  const layer = (o: number, x: JSX.Element | null) => o > 0 && <span style={{ gridArea: '1 / 1', opacity: o }}>{x}</span>;
  const now = is ? up(2) : up(1);
  return <span data-progress={p.progress} style={{ display: 'inline-grid', placeItems: 'center', width: `${n}px`, height: `${n}px` }}>
    {layer(is ? (at < 1 ? 1 : 0) : 1 - now, <Card id={p.id} size={n} />)}
    {is && layer(at <= 2 ? up(0) : 1 - now, <OldForm id={p.id} k={up(1)} size={n} />)}
    {layer(now, p.modern)}
  </span>;
}
