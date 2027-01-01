import type { Mood } from '../index';
import { body, box, face, glyphOnPage, ground, hash, leaf } from '../kit';
import { nature } from './nature';
import type { Draw } from './types';
export const spirits: Record<string, Draw> = { ...nature };

const pots = ['#8cc2b0', '#e8a679', '#a9b6e6', '#e6c56c', '#d99ab8', '#9cc47a'];
/** Anyone without a portrait: a round leaf-eared spirit holding its character on a paper sign. */
const generic = (id: string): Draw => m => {
  const c = pots[parseInt(hash(id).slice(1), 36) % pots.length];
  return ground(100, 184, 60) + leaf(78, 36, 30, -125, '#8cc257', .6) + leaf(122, 36, 30, -55, '#8cc257', .6)
    + body('100,26 138,36 160,72 164,124 148,172 100,180 52,172 36,124 40,72 62,36', c) + face(100, 66, 1.1, m)
    + body(box(56, 92, 88, 76, 12, 2), '#fff8e6', { dark: '#f3e2bd', dabs: 0, ink: '#8a6a48' })
    + `<g transform="translate(63 95) scale(.37)">${glyphOnPage(id, '#24343a')}</g>`;
};
const cache = new Map<string, string>();
export function spiritSvg(id: string, mood: Mood): string {
  const k = id + mood; let s = cache.get(k);
  if (!s) { s = (spirits[id] ?? generic(id))(mood); cache.set(k, s); }
  return s;
}
