import { beforeEach, expect, it, vi } from 'vitest';
import { back, go, holdBack, route, start } from '@/shell/router';

const at = () => route.value.at;
const settle = () => new Promise((ok) => setTimeout(ok, 60));
beforeEach(() => { start({ at: 'map' }); go({ at: 'play', level: 'w1-l1' }); });

it('the phone\'s back button asks the level, and the level stays open', async () => {
  const ask = vi.fn(), free = holdBack(ask);
  history.back(); await settle();
  expect([ask.mock.calls.length, at(), location.hash]).toEqual([1, 'play', '#/play/w1-l1']);
  history.back(); await settle();
  expect([ask.mock.calls.length, at()]).toEqual([2, 'play']);
  free();
});
it('when the level lets go, it closes, and the next back is free', async () => {
  const free = holdBack(() => back());
  history.back(); await settle(); await settle();
  expect([at(), location.hash]).toEqual(['map', '#/map']);
  free();
});
it('the app\'s own way back is never held', async () => {
  const ask = vi.fn(), free = holdBack(ask);
  back(); await settle();
  expect([ask.mock.calls.length, at()]).toEqual([0, 'map']);
  free();
});
