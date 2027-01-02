import { expect, it, vi } from 'vitest';
import { settle } from '@/shell/settle';

const tap = (b: HTMLElement) => { b.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })); };
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
it('lets fast taps go after a screen change, until they pause; keys always work', async () => {
  const b = document.body.appendChild(document.createElement('button')), got = vi.fn();
  b.addEventListener('click', got);
  settle(); tap(b); expect(got).toHaveBeenCalledTimes(1);           // nobody was tapping, so nothing is held
  settle(); tap(b); await wait(200); tap(b); await wait(250); tap(b); expect(got).toHaveBeenCalledTimes(1);
  b.click(); expect(got).toHaveBeenCalledTimes(2);                   // the keyboard's click
  await wait(450); tap(b); expect(got).toHaveBeenCalledTimes(3);
});
