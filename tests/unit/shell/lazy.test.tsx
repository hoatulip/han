import { render } from 'preact';
import { useLayoutEffect } from 'preact/hooks';
import { expect, it } from 'vitest';
import { load, useModule } from '@/shell/lazy';

it('shows a chunk that lands between the drawing and the effect', async () => {
  await import('@/learn');                                             // so that the chunk lands within a few ms
  const box = document.createElement('div');
  const seen: boolean[] = [];
  let hold: Promise<unknown> | undefined;
  const real = globalThis.requestAnimationFrame;
  const waiting: FrameRequestCallback[] = [];
  globalThis.requestAnimationFrame = (f) => waiting.push(f);           // effects run when we say so
  const Screen = () => {
    const { mod } = useModule('learn');
    seen.push(!!mod);
    useLayoutEffect(() => { hold ??= load('learn'); }, []);
    return <p>{mod ? 'ready' : 'waiting'}</p>;
  };
  render(<Screen />, box);
  await hold;
  globalThis.requestAnimationFrame = real;
  waiting.forEach((f) => f(0));
  await new Promise((ok) => setTimeout(ok, 150));
  expect(seen[0]).toBe(false);
  expect(box.textContent).toBe('ready');
}, 20000);
