import type { JSX } from 'preact';
import { strokeData } from './strokes/data';

/** Characters drawn from real stroke outlines, the same everywhere in the game. Falls back to text where there is no outline.
 *  Accepts a whole word too. Punctuation is set as text. */
export function Hanzi(p: { char: string; size?: number; color?: string; decorative?: boolean }): JSX.Element {
  const size = p.size ?? 64, list = [...p.char];
  const a11y = p.decorative ? { 'aria-hidden': true as const } : { role: 'img' as const, 'aria-label': p.char };
  return <span class="hz" lang="zh-Hans" {...a11y} style={{ display: 'inline-flex', verticalAlign: 'middle', lineHeight: '1', color: p.color ?? 'currentColor' }}>
    {list.map((c, i) => {
      const d = strokeData(c);
      if (d) return <svg key={i} viewBox="0 0 1024 1024" width={size} height={size} style={{ display: 'block', width: `${size}px`, height: `${size}px`, fill: 'currentColor' }}>{d.s.map((s, k) => <path key={k} d={s} />)}</svg>;
      const mark = /[，。？！、]/.test(c);
      return <span key={i} style={{ font: `500 ${size * (mark ? 0.6 : 0.88)}px/${size}px var(--font-hanzi, serif)`, width: mark ? `${size * 0.52}px` : undefined, marginLeft: mark ? `${size * -0.14}px` : undefined, height: `${size}px`, overflow: 'visible' }}>{c}</span>;
    })}
  </span>;
}
