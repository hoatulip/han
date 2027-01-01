// A panel that rises from the bottom of a phone and floats in the middle of a larger screen.
// The native dialog gives us the focus trap, Escape, the inert page behind and the phone's back gesture.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Icon } from '@/art';
import { t } from '@/i18n';
import { calm } from '../prefs';

export function Sheet(p: { label: string; onClose: () => void; children: ComponentChildren; tall?: boolean; class?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(p.onClose);
  close.current = p.onClose;
  const drag = useRef<{ y: number; d: number } | null>(null);

  useEffect(() => {
    const d = ref.current!, from = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    // Start on the panel itself: a screen reader hears its name, and no button looks chosen.
    d.focus({ preventScroll: true });
    return () => { if (d.open) d.close(); if (from?.isConnected) from.focus({ preventScroll: true }); };
  }, []);

  const leave = () => {
    const d = ref.current;
    if (!d || calm()) { close.current(); return; }
    if (d.dataset.leaving) return;
    d.dataset.leaving = '1';
    setTimeout(() => close.current(), 170);
  };
  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    drag.current.d = Math.max(0, e.clientY - drag.current.y);
    ref.current!.style.translate = `0 ${drag.current.d}px`;
  };
  const drop = () => {
    if (!drag.current) return;
    const far = drag.current.d > 90;
    drag.current = null;
    if (far) leave(); else ref.current!.style.translate = '';
  };

  return (
    <dialog ref={ref} class={`hl sheet ${p.tall ? 'sheet-tall' : ''} ${p.class ?? ''}`} aria-label={p.label} tabIndex={-1}
      onCancel={(e) => { e.preventDefault(); leave(); }}
      onClick={(e) => { if (e.target === e.currentTarget) leave(); }}>
      <div class="sheet-body">
        <div class="sheet-grip" aria-hidden="true" onPointerDown={(e) => { drag.current = { y: e.clientY, d: 0 }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} />
        <button class="hl-btn is-round sheet-close" aria-label={t('shell.close')} onClick={leave}><Icon name="close" /></button>
        <div class="sheet-scroll">{p.children}</div>
      </div>
    </dialog>
  );
}
