// Reads the address, applies preferences and picks the first screen.
import type { Locale } from '@/contract/types';
import { unlockAudio } from '@/audio';
import { allLevels } from '@/content';
import { warmUp } from './lazy';
import { startPrefs, touched } from './prefs';
import { startOffline } from './pwa';
import { fromHash, go, route, start } from './router';
import { recordResult, save, unlockEverything, update } from './store';

export function boot(): void {
  // Inside a sandboxed frame the address can be unreadable; the defaults are then fine.
  let q = new URLSearchParams(), hash = '';
  try { q = new URLSearchParams(location.search); hash = location.hash; } catch { /* keep defaults */ }
  const lang = q.get('lang'), level = q.get('level');
  startPrefs(lang === 'en' || lang === 'vi' ? (lang as Locale) : null);
  unlockEverything.value = q.get('unlock') === 'all';

  const linked = fromHash(hash);
  const known = save.value.welcomed || unlockEverything.value;
  if (level && allLevels.some((l) => l.id === level)) { start({ at: 'map' }); go({ at: 'play', level }); }
  else if (!known) start({ at: 'title' });
  else if (linked && linked.at !== 'map' && linked.at !== 'settings' && linked.at !== 'story') { start({ at: 'map' }); go(linked); }
  else start(linked?.at === 'map' ? linked : { at: 'map' });

  const wake = () => { touched.value = true; unlockAudio(); };
  for (const e of ['pointerdown', 'keydown', 'touchend'] as const) addEventListener(e, wake, { capture: true, passive: true });

  // For the browser checks only. Players never need it.
  Object.assign(window.__han, {
    save: () => JSON.parse(JSON.stringify(save.value)),
    go, route: () => route.value, levels: () => allLevels.map((l) => l.id),
    finish: (id: string, stars: 0 | 1 | 2 | 3 = 3) => recordResult({ levelId: id, stars, passed: stars > 0, score: 0, reviews: [], learned: [] }, 'level'),
    passUntil: (id: string) => { for (const l of allLevels) { if (l.id === id) return; recordResult({ levelId: l.id, stars: 2, passed: true, score: 0, reviews: [], learned: l.kind === 'lesson' ? l.glyphs : [] }, 'level'); } },
    patch: (x: object) => update(() => x),
  });

  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));
  idle(() => void warmUp().then((ok) => { if (ok) startOffline(); }));
}
