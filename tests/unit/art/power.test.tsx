import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PowerFx } from '@/art';
import { boxOf, lasts, paintPower } from '@/art/power';

/** Records what is drawn, so that a frame can be compared with another. */
const recorder = () => { const log: string[] = []; const g = new Proxy({} as Record<string, unknown>, { get: (o, k) => k in o ? o[k as string] : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a: number[]) => { log.push(`${String(k)} ${a.map((v) => typeof v === 'number' ? v.toFixed(3) : '').join(' ')}`); }, set: (o, k, v) => { o[k as string] = v; return true; } }); return { g: g as unknown as CanvasRenderingContext2D, log }; };
const row: [number, number][] = [0, 1, 2, 3, 4].map((x) => [x, 2]);

describe('what a cast looks like', () => {
  it.each(['火', '水', '山', '明', '雨', '雪', '吃'])('%s paints real numbers, the same every time', (id) => {
    for (const big of [false, true]) for (const t of [0, .2, .5, .8, 1]) {
      const a = recorder(), b = recorder();
      paintPower(a.g, { id, big, cells: row }, t); paintPower(b.g, { id, big, cells: row }, t);
      expect(a.log).toEqual(b.log); expect(a.log.join()).not.toContain('NaN');
      if (t === .5) expect(a.log.length).toBeGreaterThan(20);
    }
  });
  it('stays inside 400 to 700 ms and measures its cells', () => {
    expect(lasts({ id: '火', cells: row })).toBeGreaterThanOrEqual(400); expect(lasts({ id: '火', big: true, cells: row })).toBeLessThanOrEqual(700);
    expect(boxOf(row)).toEqual([0, 2, 5, 3]);
  });
});
describe('PowerFx', () => {
  let host: HTMLElement;
  beforeEach(() => { vi.useFakeTimers(); host = document.body.appendChild(document.createElement('div')); });
  afterEach(() => { render(null, host); host.remove(); vi.useRealTimers(); delete document.documentElement.dataset.motion; });
  it.each(['full', 'less'])('calls onEnd once with motion %s, also with nothing to clear', async (motion) => {
    document.documentElement.dataset.motion = motion;
    for (const cells of [row, [] as [number, number][]]) { const end = vi.fn(); render(<PowerFx key={cells.length} id="水" cells={cells} cell={44} onEnd={end} />, host); await vi.advanceTimersByTimeAsync(2000); expect(end).toHaveBeenCalledTimes(1); }
  });
});
