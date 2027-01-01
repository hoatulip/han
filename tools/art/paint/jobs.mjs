// What gets baked: name -> { page, box, out, max, solid, draw }
import { at } from './kit.mjs';
import { hero } from './hero.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
import { guardians } from './guardians.mjs';
import { guard, who } from './people.mjs';
import { landmark } from './landmarks.mjs';
import { maps } from './map.mjs';
import * as title from './scene-title.mjs';
import * as home from './scene-home.mjs';
import * as w1 from './scene-w1.mjs';
const scenes = { title, home, w1 };
const KB = 1024, moods = ['idle', 'happy', 'wow', 'sad', 'sleepy'];
export function jobs() {
  const J = {}, add = (n, page, out, max, draw, o = {}) => { J[n] = { page, out, max: max * KB, draw, ...o }; };
  for (const p of Object.keys(who)) for (const m of moods) if (!(p === 'bai' && (m === 'sleepy' || m === 'happy'))) add(`face-${p}-${m}`, [300, 300], 224, 11, () => who[p](m), { solid: true });
  for (const w of ['w1', 'w2', 'w3', 'w4', 'w5']) for (const m of ['troubled', 'calm']) add(`face-${w}-${m}`, [300, 300], 224, 12, () => guard(w, m), { solid: true });
  // one box for every pose, so feet stay put when the pose changes
  for (const p of ['idle', 'walk', 'cast', 'hurt', 'cheer']) add(`mo-${p}`, [900, 900], 440, 26, () => hero(p), { box: [-20, -90, 950, 950] });
  for (const m of [...moods, 'run']) add(`dot-${m}`, [600, 600], 300, 14, () => otter(m), { box: [-50, -40, 620, 620] });
  for (const m of ['calm', 'angry', 'hurt']) add(`bai-${m}`, [900, 900], 520, 30, () => scholar(m));
  const pair = (h, d, x, y, k = .62) => () => at(otter(d), x, y, k) + at(hero(h), 60, 0);
  for (const [n, f] of Object.entries({ walk: pair('walk', 'run', -30, 510), ready: pair('idle', 'idle', -10, 500), write: pair('cast', 'wow', -60, 510, .58), cheer: pair('cheer', 'happy', -30, 500) })) add(`pair-${n}`, [1000, 900], 560, 34, f, { box: [-70, -90, 1070, 963] });
  for (const w of Object.keys(guardians)) for (const m of ['troubled', 'calm']) add(`guardian-${w}-${m}`, [1000, 900], 640, 46, () => guardians[w](m), { box: [-20, -40, 1040, 960] });
  add('guardian-w1-asleep', [1000, 900], 640, 46, () => guardians.w1('asleep'), { box: [-20, -40, 1040, 960] });
  for (const [n, m] of Object.entries(scenes)) add(`scene-${n}`, [1080, 1920], 864, 150, () => m.back() + (m.front?.() ?? ''), { solid: true });
  for (const [w, f] of Object.entries(maps)) { add(`map-${w}`, [800, 1320], 1040, 170, f, { solid: true }); for (const k of ['lesson', 'puzzle', 'brush']) for (const s of ['open', 'done']) add(`place-${w}-${k}-${s}`, [240, 240], 300, 15, () => landmark(k, s, w)); }
  return J;
}
