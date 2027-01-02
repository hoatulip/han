// Someone tapping fast through a story should not press the first button of the next screen. After a screen change, taps are let go
// until the tapping pauses: at least 0.4 s, never more than 1.5 s. Keyboard and screen readers are never held back.
const QUIET = 400, MOST = 1500;
let until = 0, cap = 0, last = -Infinity;

/** Call when a tap has just replaced what is under the finger. Does nothing when nobody was tapping. */
export function settle(now = performance.now()): void {
  if (now - last > 1000) return;
  until = now + QUIET;
  cap = now + MOST;
}
const hold = (e: Event) => {
  const now = performance.now(), tap = !(e instanceof MouseEvent && e.type === 'click' && e.detail === 0);
  if (!tap) return;
  if (now < until) {
    if (e.type === 'pointerdown') until = Math.min(cap, now + QUIET);
    e.preventDefault(); e.stopImmediatePropagation();
  }
  if (e.type === 'pointerdown') last = now;
};
if (typeof window !== 'undefined') for (const k of ['pointerdown', 'click']) addEventListener(k, hold, { capture: true });
