// The board and the learning screens are their own chunks, so the title appears fast. In the one-file build these resolve at once.
import { useEffect, useState } from 'preact/hooks';
import { report } from './errors';

const loaders = { learn: () => import('@/learn'), puzzle: () => import('@/puzzle') };
type Loaded = { learn: typeof import('@/learn'); puzzle: typeof import('@/puzzle') };
type Name = keyof Loaded;
const ready: Partial<Loaded> = {};
const pending: Partial<Record<Name, Promise<unknown>>> = {};

export function load(name: Name): Promise<unknown> {
  return (pending[name] ??= loaders[name]().then((m) => { (ready as Record<Name, unknown>)[name] = m; }, (e) => { delete pending[name]; throw e; }));
}
/** Undefined while loading. `failed` flips when the network drops the chunk; `retry` asks again. */
export function useModule<N extends Name>(name: N): { mod: Loaded[N] | undefined; failed: boolean; retry: () => void } {
  const [, redraw] = useState(0);
  const [failed, setFailed] = useState(false);
  const fetchIt = () => {
    setFailed(false);
    load(name).then(() => redraw((n) => n + 1), (e) => { report(`chunk ${name}`, e); setFailed(true); });
  };
  const mod = ready[name] as Loaded[N] | undefined;
  // Judged by what was drawn, not by what is ready now: the chunk may land between the drawing and this effect.
  useEffect(() => { if (!mod) fetchIt(); }, [name]);
  return { mod, failed, retry: fetchIt };
}
/** Fetches both while the learner is looking at the map, so play starts at once and works offline afterwards. */
export const warmUp = () => Promise.all([load('learn'), load('puzzle')]).then(() => true, () => false);
