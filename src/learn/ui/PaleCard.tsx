// A character standing in the land, washed out by the Blank and painted back coat by coat (GDD, "Four pale cards").
import type { JSX } from 'preact';
import { Card, hasCard } from '@/cards';
import { t } from '@/i18n';
import { strokeData } from '../strokes/data';
import { ELEMENT_INK, elementOf } from '../strokes/elements';

export type Coat = 0 | 1 | 2 | 3;
export function PaleCard({ id, coat, size = 48, now, hide, label = true }: { id: string; coat: Coat; size?: number; now?: boolean; /** the colour stays, the character goes: a question is open and the tiles must not answer it */ hide?: boolean; label?: boolean }): JSX.Element {
  const [core, edge] = ELEMENT_INK[elementOf(id)], d = strokeData(id);
  return <span class={`lr-pale ${now ? 'is-now' : ''} ${hide ? 'is-hidden' : ''}`} data-pale={hide ? '' : id} data-coat={coat} role={label ? 'img' : undefined} aria-hidden={label ? undefined : true} aria-label={label ? t('learn.coats', { c: hide ? '?' : id, n: coat }) : undefined}
    style={{ width: `${size}px`, height: `${size}px`, '--el': core, '--el-d': edge } as any}>
    {coat === 3 && !hide && hasCard(id) ? <Card id={id} size={size} /> : <svg viewBox="0 0 1024 1024" key={coat} class={coat ? 'is-painted' : ''} aria-hidden="true">
      {coat > 0 && <g class="lr-wash"><path d="M90 560C60 300 210 120 470 110C760 90 950 250 930 520C920 800 760 930 500 920C260 930 110 800 90 560Z" />{coat > 1 && <path class="lr-wash2" d="M120 640C300 560 420 700 600 620C740 560 860 610 930 560C910 800 760 930 500 920C280 930 150 810 120 640Z" />}</g>}
      {!hide && <g class="lr-paleink">{d?.s.map((s, i) => <path key={i} d={s} />)}</g>}</svg>}
  </span>;
}
