// What the browser harness reads. Present in every build, never used by the game itself.
export interface Probe { current: Record<string, unknown> | null; writer: { char: string; mode: string; stroke: number; total: number; median: readonly (readonly number[])[] } | null }
export const probe: Probe = { current: null, writer: null };
if (typeof window !== 'undefined') (window as unknown as { __hanLearn: Probe }).__hanLearn = probe;
/** True when the learner asked for less motion, in the app or on the device. */
export const calm = (): boolean => {
  const m = document.documentElement.dataset.motion;
  return m ? m === 'less' : !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
};
