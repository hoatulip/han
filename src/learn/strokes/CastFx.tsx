// The world answers: a burst in the character's element. Flat paint shapes, moved by CSS only.
import { useMemo } from 'preact/hooks';
import { ELEMENT_INK, type Element } from './elements';

const SHAPE: Record<Element, string> = {
  fire: 'M0 -26C6 -14 16 -8 12 6C10 16 -10 16 -12 6C-14 -4 -4 -8 0 -26Z',
  water: 'M0 -20C8 -8 13 -2 13 6A13 13 0 0 1 -13 6C-13 -2 -8 -8 0 -20Z',
  wood: 'M0 -22C16 -14 16 8 0 20C-16 8 -16 -14 0 -22ZM0 -12L0 20',
  earth: 'M-14 8L-10 -10L4 -14L15 -2L10 12L-6 14Z',
  metal: 'M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5Z',
  light: 'M0 -22L4 -4L22 0L4 4L0 22L-4 4L-22 0L-4 -4Z',
  wind: 'M-22 4C-8 -12 10 -10 20 0C8 -4 -6 -2 -22 4Z',
};
export function CastFx({ element, n = 16 }: { element: Element; n?: number }) {
  const [core, edge] = ELEMENT_INK[element];
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.283 + (i % 3) * 0.3, far = 300 + ((i * 97) % 190);
    return { x: 512 + Math.cos(a) * 210, y: 512 + Math.sin(a) * 210, dx: Math.cos(a) * far, dy: Math.sin(a) * far, s: 1.5 + ((i * 37) % 17) / 10, d: (i * 29) % 160, r: (a * 180) / Math.PI };
  }), [n]);
  return <svg class="lr-fx" data-element={element} viewBox="0 0 1024 1024" aria-hidden="true">
    <circle class="lr-ring" cx="512" cy="512" r="300" fill="none" stroke={core} stroke-width="26" />
    {bits.map((b, i) => <g key={i} transform={`translate(${b.x} ${b.y})`}><g class="lr-bit" style={{ '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--r': `${b.r}deg`, animationDelay: `${b.d}ms` } as any}><path d={SHAPE[element]} transform={`scale(${b.s})`} fill={i % 3 ? core : edge} /></g></g>)}
  </svg>;
}
