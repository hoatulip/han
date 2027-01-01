// Small shared pieces.
import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { Companion, Icon, type Mood } from '@/art';
import { say } from '@/audio';
import type { Glyph } from '@/contract/types';
import { t } from '@/i18n';

export function Stars({ n, size = 20, label = true }: { n: number; size?: number; label?: boolean }) {
  return (
    <span class="hl-stars" data-n={n} role={label ? 'img' : undefined} aria-label={label ? t('shell.starsOf', { n }) : undefined} aria-hidden={label ? undefined : 'true'}>
      {[1, 2, 3].map((i) => <span key={i}><Icon name="star" size={size} /></span>)}
    </span>
  );
}

/** Chinese text, marked as Chinese so it is pronounced and drawn as Chinese. */
export const Zh = ({ children, class: c }: { children: ComponentChildren; class?: string }) => <span lang="zh-Hans" class={`hl-hanzi ${c ?? ''}`}>{children}</span>;
export const Pinyin = ({ children, tone }: { children: ComponentChildren; tone?: Glyph['tone'] }) => <span lang="zh-Latn-pinyin" class="hl-pinyin" data-tone={tone}>{children}</span>;

/** How the voice moves, as a small line. Always shown with the mark and a name, never alone. */
export function ToneLine({ tone }: { tone: Glyph['tone'] }) {
  const d = ['M15 10.5h.1', 'M4 5h22', 'M4 16C12 15 20 10 26 4', 'M4 8c5 10 12 13 15 8 2-3 5-8 7-11', 'M4 4c8 2 16 7 22 12'][tone];
  return <svg class="tone" viewBox="0 0 30 21" width="30" height="21" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" stroke-width={tone ? 3.5 : 6} stroke-linecap="round" /></svg>;
}

export function SayButton({ id, slow, label }: { id: string; slow?: boolean; label?: string }) {
  return (
    <button class={label ? 'hl-btn is-small' : 'hl-btn is-round is-sun'} aria-label={label ? undefined : t(slow ? 'shell.hearSlow' : 'shell.hear', { x: id })}
      onClick={() => void say(id, { slow })}>
      <Icon name={slow ? 'slow' : 'sound'} />{label && <span>{label}</span>}
    </button>
  );
}

export function Says({ mood = 'idle', size = 72, children }: { mood?: Mood; size?: number; children: ComponentChildren }) {
  return <div class="says"><span class="says-who" aria-hidden="true"><Companion mood={mood} size={size} /></span><p class="bubble">{children}</p></div>;
}

// ---------- a short message that goes away by itself ----------
const message = signal<{ text: string; id: number } | null>(null);
let timer: ReturnType<typeof setTimeout>;
export function toast(text: string): void {
  message.value = { text, id: (message.value?.id ?? 0) + 1 };
  clearTimeout(timer);
  timer = setTimeout(() => { message.value = null; }, 2600 + text.length * 45);
}
export function Toaster() {
  const m = message.value, box = useRef<HTMLDivElement>(null);
  // A popover sits above an open sheet. Browsers without popovers show it in the page.
  useLayoutEffect(() => {
    try { box.current?.hidePopover(); if (m) box.current?.showPopover(); } catch { /* older browser */ }
  }, [m]);
  return <div class="toaster" ref={box} popover="manual" role="status" aria-live="polite">{m && <div class="toast" key={m.id}><Companion size={44} mood="idle" /><span>{m.text}</span></div>}</div>;
}
