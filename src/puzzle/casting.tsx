// Ink and charms below the board, and the moment of writing a character into the air.
import type { ComponentType, JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Icon } from '@/art';
import { getGlyph } from '@/content';
import type { ReviewEvent } from '@/contract/types';
import { t } from '@/i18n';
import * as learn from '@/learn';
import type { Cast, PuzzleState } from './engine';
import { Ink, Line, Pinyin, short } from './panels';
import { BIG, BRUSHFUL, elementOf, PAINT, powers } from './powers';

const paint = (id: string) => { const [core, edge, spark] = PAINT[elementOf(id)]; return { '--core': core, '--edge': edge, '--spark': spark } as Record<string, string>; };

/** A paper tag on a red cord. Ink rises in it; full means ready. Asleep until its character is first made on this board. */
export function Charm({ id, s, big, on, onTap }: { id: string; s: PuzzleState; big: boolean; on: boolean; onTap: () => void }): JSX.Element {
  const h = s.helpers.find((x) => x.id === id)!, need = BRUSHFUL * (id === BIG || (big && powers[id]?.big) ? 2 : 1), full = h.awake && s.ink >= need;
  const state = !h.awake ? t('puzzle.charmAsleep') : full ? t('puzzle.charmReady') : t('puzzle.charmInk', { n: need - s.ink });
  return (
    <button class={`hp-charm${h.awake ? '' : ' is-asleep'}${full ? ' is-ready' : ''}${on ? ' is-on' : ''}${big && !powers[id]?.big && id !== BIG ? ' is-dim' : ''}`} data-charm={id} style={paint(id)}
      aria-pressed={on} aria-label={`${id}, ${getGlyph(id).pinyin}, ${short(id)}. ${state}`} onClick={onTap}>
      <span class="hp-paper"><span class="hp-fill" style={{ transform: `scaleY(${h.awake ? Math.min(1, s.ink / need) : 0})` }} />
      <Ink id={id} size={34} />
      {!h.awake && <i class="hp-doze">z</i>}</span>
    </button>);
}
/** How much ink the brush holds: one drop is one cast. */
export function InkDrops({ s }: { s: PuzzleState }): JSX.Element {
  return <span class="hp-drops" role="img" aria-label={t('puzzle.inkLabel', { n: s.ink, m: s.gear[0] })}>{Array.from({ length: s.gear[0] / BRUSHFUL }, (_, i) => {
    const f = Math.max(0, Math.min(1, s.ink / BRUSHFUL - i));
    return <svg key={i} class={f === 1 ? 'is-full' : ''} viewBox="0 0 20 26" width="18" height="23" aria-hidden="true">
      <path d="M10 1c3 6 9 10 9 16a9 8.5 0 0 1-18 0C1 11 7 7 10 1z" fill="#fffaf0" stroke="#24343a" stroke-width="1.8" /><clipPath id={`hp-d${i}`}><rect x="0" y={26 - 25 * f} width="20" height="26" /></clipPath><path clip-path={`url(#hp-d${i})`} d="M10 1c3 6 9 10 9 16a9 8.5 0 0 1-18 0C1 11 7 7 10 1z" fill="#24343a" /></svg>;
  })}</span>;
}

interface Written { char: string; ok: boolean; hinted: boolean; ms: number; skipped: boolean; misses: number }
type Writer = ComponentType<{ char: string; mode: 'trace' | 'help' | 'memory'; canSkip?: boolean; onDone: (r: Written) => void }>;
/** The learn lane's writing square. Until it is there the character is shown and only the Cast button works. */
const WriteCast = (learn as unknown as { WriteCast?: Writer }).WriteCast;

/** Writing 大火 means writing 大, then 火. The last stroke sets it off. Cast does the same without writing. */
export function CastPad({ id, big, known, onCast, onBack }: { id: string; big: boolean; known: (id: string) => boolean; onCast: (how: Cast['written'], reviews: ReviewEvent[]) => void; onBack: () => void }): JSX.Element {
  const word = big ? [BIG, id] : [id], [at, setAt] = useState(0), [done, setDone] = useState<Written[]>([]);
  const wrote = (r: Written) => {
    if (r.skipped) { onCast('skipped', []); return; }
    const all = [...done, r];
    setDone(all);
    if (at + 1 < word.length) { setAt(at + 1); return; }
    const reviews = all.map((x): ReviewEvent => ({ itemId: x.char, itemType: 'glyph', skill: 'write', correct: x.ok, hinted: x.hinted || !known(x.char), ms: Math.round(x.ms) }));
    onCast(all.every((x) => x.ok && !x.hinted && known(x.char)) ? 'memory' : 'helped', reviews);
  };
  const c = word[at]!;
  return (
    <div class="hp-pad" role="dialog" aria-modal="true" aria-label={t('puzzle.writeIt', { c: word.join('') })} style={paint(id)}>
      <div class="hp-pad-in">
        <p class="hp-pad-title">{big ? <Line k="puzzle.writeIt" zh={{ c: word.join('') }} /> : <Line k="puzzle.writeIt" zh={{ c: id }} />} <Pinyin id={c} /></p>
        <div class="hp-pad-box">{WriteCast ? <WriteCast key={`${at}${c}`} char={c} mode={known(c) ? 'memory' : 'help'} canSkip={false} onDone={wrote} /> : <div class="hp-flare"><i /><Ink id={c} size={170} /></div>}</div>
        <div class="hp-pad-acts">
          <button class="hl-btn" onClick={onBack}>{t('puzzle.notNow')}</button>
          <button class="hl-btn is-sun" data-cast onClick={() => onCast('skipped', [])}><Icon name="brush" size={22} />{t('puzzle.castNow')}</button>
        </div>
      </div>
    </div>);
}
