// Ink and charms below the board, and the moment of writing a character into the air.
import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon, Spirit } from '@/art';
import { say } from '@/audio';
import { getGlyph } from '@/content';
import type { ReviewEvent } from '@/contract/types';
import { t } from '@/i18n';
import { WritePad, type WriteOutcome } from '@/learn';
import type { Cast, PuzzleState } from './engine';
import { Ink, Line, Pinyin, short, soundOf } from './panels';
import { BIG, BRUSHFUL, elementOf, PAINT, powers } from './powers';

const paint = (id: string) => { const [core, edge, spark] = PAINT[elementOf(id)]; return { '--core': core, '--edge': edge, '--spark': spark } as Record<string, string>; };

/** A paper tag on a red cord. Ink rises in it; full means ready. Asleep until its character is first made on this board. */
export function Charm({ id, s, big, on, onTap, onHold }: { id: string; s: PuzzleState; big: boolean; on: boolean; onTap: () => void; onHold: () => void }): JSX.Element {
  const h = s.helpers.find((x) => x.id === id)!, need = BRUSHFUL * (id === BIG || (big && powers[id]?.big) ? 2 : 1), full = h.awake && s.ink >= need;
  const state = !h.awake ? t('puzzle.charmAsleep') : full ? t('puzzle.charmReady') : t('puzzle.charmInk', { n: need - s.ink });
  const hold = useRef(0), held = useRef(false), stop = () => clearTimeout(hold.current);
  useEffect(() => stop, []);
  return (
    <button class={`hp-charm${h.awake ? '' : ' is-asleep'}${full ? ' is-ready' : ''}${on ? ' is-on' : ''}${big && !powers[id]?.big && id !== BIG ? ' is-dim' : ''}`} data-charm={id} style={paint(id)}
      aria-pressed={on} aria-label={`${id}, ${soundOf(id)}, ${short(id)}. ${state}. ${t('puzzle.holdCharm')}`} onClick={() => { if (held.current) held.current = false; else onTap(); }}
      onPointerDown={() => { held.current = false; stop(); hold.current = window.setTimeout(() => { held.current = true; onHold(); }, 420); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.key === '?') { e.preventDefault(); onHold(); } }}>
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

/** Writing 大火 means writing 大, then 火. The last stroke sets it off. The Cast button does the same without writing. */
export function CastPad({ id, big, known, onCast, onBack }: { id: string; big: boolean; known: (id: string) => boolean; onCast: (how: Cast['written'], reviews: ReviewEvent[]) => void; onBack: () => void }): JSX.Element {
  const word = big ? [BIG, id] : [id], [done, setDone] = useState<WriteOutcome[]>([]), c = word[done.length] ?? id;
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => { host.current?.querySelector<HTMLElement>('[data-writer]')?.focus({ preventScroll: true }); }, [c]);
  const size = useMemo(() => Math.round(Math.max(200, Math.min(innerWidth - 56, innerHeight - 300, 380))), []);
  const wrote = (o: WriteOutcome) => {
    if (o.how === 'skipped') { onCast('skipped', done.flatMap((x) => x.review ?? [])); return; }
    const all = [...done, o];
    setDone(all);
    if (all.length === word.length) onCast(all.every((x) => x.how === 'memory') ? 'memory' : 'helped', all.flatMap((x) => x.review ?? []));
  };
  return (
    <div class="hp-pad" role="dialog" aria-modal="true" aria-label={t('puzzle.writeIt', { c: word.join('') })} style={paint(id)} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onBack(); } }}>
      <div class="hp-pad-in" ref={host}>
        <p class="hp-pad-title">{known(c) ? t('puzzle.writeIt', { c: '' }).trim() : <Line k="puzzle.writeIt" zh={{ c }} />} <Pinyin id={c} /> <small>{short(c)}</small></p>
        {done.length < word.length && <WritePad key={done.length} char={c} help={known(c) ? 'none' : 'outline'} look="air" size={size} skipLabel={t('puzzle.castNow')} onDone={wrote} onCancel={onBack} />}
      </div>
    </div>);
}
/** Hold a charm: its picture, sound and meaning, and what it does here. */
export function CharmCard({ id, onClose }: { id: string; onClose: () => void }): JSX.Element {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true }); void say(id); }, []);
  return (
    <div class="hp-pad" role="dialog" aria-modal="true" aria-label={short(id)} style={paint(id)} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <div class="hp-lore">
        <div class="hp-lore-pic"><Spirit id={id} size={116} /><Ink id={id} size={92} /></div>
        <div class="hp-lore-name"><button class="hl-btn is-round" aria-label={t('puzzle.listen')} onClick={() => void say(id)}><Icon name="sound" size={22} /></button><Pinyin id={id} /><b>{short(id)}</b></div>
        <p><Line k={id === BIG ? 'puzzle.bigNeeds' : `puzzle.power${id}`} zh={{ c: id, a: '日', b: '月' }} /></p>
        <button ref={btn} class="hl-btn is-sun" onClick={onClose}>{t('puzzle.gotIt')}</button>
      </div>
    </div>);
}
