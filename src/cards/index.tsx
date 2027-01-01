// Character card API. Owned by the cards lane. Signatures are the contract; these bodies are placeholders.
import type { JSX } from 'preact';
/** The character drawn so that its strokes are the thing it means. Square. */
export function Card(p: { id: string; size?: number; title?: string }): JSX.Element {
  return <span role="img" aria-label={p.title ?? p.id} style={{ fontSize: `${(p.size ?? 96) * 0.7}px` }}>{p.id}</span>;
}
/** True when a finished drawing exists. */
export const hasCard = (_id: string): boolean => false;
/** Evolution stages that honestly exist for this character. */
export const stagesOf = (_id: string): ('picture' | 'oracle' | 'seal' | 'modern')[] => ['picture', 'modern'];
