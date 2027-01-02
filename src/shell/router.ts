// Where the learner is. The address bar mirrors it when the page is allowed to (#/scroll/日), so the phone's back button
// works; inside a sandboxed frame the same stack lives in memory.
import { signal } from '@preact/signals';

export type Route =
  | { at: 'title' }
  | { at: 'map'; level?: string }      // level: its intro sheet is open
  | { at: 'play'; level: string }
  | { at: 'scroll'; glyph?: string }
  | { at: 'write'; glyph: string }     // practise one character
  | { at: 'recall'; go?: boolean }     // go: the session itself
  | { at: 'story'; world: string }     // the story so far, over the map
  | { at: 'settings' };                // a sheet over whichever tab was open

export function toHash(r: Route): string {
  const part = encodeURIComponent;
  switch (r.at) {
    case 'title': return '#/';
    case 'map': return r.level ? `#/map/${part(r.level)}` : '#/map';
    case 'play': return `#/play/${part(r.level)}`;
    case 'scroll': return r.glyph ? `#/scroll/${part(r.glyph)}` : '#/scroll';
    case 'write': return `#/write/${part(r.glyph)}`;
    case 'recall': return r.go ? '#/recall/go' : '#/recall';
    case 'settings': return '#/settings';
    case 'story': return `#/story/${part(r.world)}`;
  }
}
export function fromHash(hash: string): Route | null {
  const [, at, raw] = hash.split('/');
  let arg: string | undefined;
  try { arg = raw ? decodeURIComponent(raw) : undefined; } catch { arg = undefined; }
  switch (at) {
    case 'map': return { at, level: arg };
    case 'play': return arg ? { at, level: arg } : { at: 'map' };
    case 'scroll': return { at, glyph: arg };
    case 'write': return arg ? { at, glyph: arg } : { at: 'scroll' };
    case 'recall': return { at, go: arg === 'go' };
    case 'settings': return { at };
    case 'story': return arg ? { at, world: arg } : { at: 'map' };
    default: return null;
  }
}

export const route = signal<Route>({ at: 'title' });
const stack: Route[] = [];
let native = true;                     // the browser's own history is usable
let depth = 0;                         // entries we have pushed beyond the first

const write = (how: 'pushState' | 'replaceState', r: Route) => {
  if (!native) return;
  try { history[how]({ han: depth }, '', toHash(r)); }
  catch { native = false; }
};

export function start(first: Route): void {
  depth = 0; stack.length = 0;
  route.value = first;
  write('replaceState', first);
}
/** Opens a screen on top of this one: back returns here. */
export function go(r: Route): void {
  if (toHash(r) === toHash(route.value)) return;
  stack.push(route.value); depth++;
  route.value = r;
  write('pushState', r);
}
/** Swaps this screen for another: back skips it. */
export function swap(r: Route): void {
  route.value = r;
  write('replaceState', r);
}
/** A level in progress may hold the phone's back button: it is then asked to leave in its own way, with its question and its answers. */
let guard: (() => void) | null = null;
let ours = false;                      // the next step back was asked for by the app itself
let returning = false;                 // we are stepping forward again to where the learner was
export function holdBack(ask: () => void): () => void {
  guard = ask;
  return () => { if (guard === ask) guard = null; };
}
/** Steps back at once. The phone's back button does the same, except that a level may ask first. `home` is where to go when there is nothing behind us. */
export function back(home: Route = { at: 'map' }): void {
  if (native && depth > 0) { ours = true; history.back(); return; }
  if (!native && stack.length) { route.value = stack.pop()!; return; }
  swap(home);
}
if (typeof window !== 'undefined') {
  addEventListener('popstate', (e) => {
    const to = typeof e.state?.han === 'number' ? e.state.han as number : null;
    if (returning) { returning = false; guard?.(); return; }
    if (guard && !ours && to !== null && to < depth) { returning = true; history.go(depth - to); return; }
    ours = false;
    depth = to ?? 0;
    stack.length = Math.min(stack.length, depth);
    const r = fromHash(location.hash);
    if (r) route.value = r;
    else if (route.value.at !== 'title') route.value = { at: 'title' };
  });
}
