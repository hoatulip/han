// What gets baked: name -> { page, box, out, max, solid, draw }
import { at, finish, svg } from './kit.mjs';
import { mo as hero } from './mo.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
import { guardians } from './guardians.mjs';
import { guard, who } from './people.mjs';
import { landmark } from './landmarks.mjs';
import { figure } from './brushwork.mjs';
import { mapLayers, maps } from './map.mjs';
import * as title from './scene-title.mjs';
import * as home from './scene-home.mjs';
import * as w1 from './scene-w1.mjs';
import * as w2 from './scene-w2.mjs';
import * as w3 from './scene-w3.mjs';
import * as w4 from './scene-w4.mjs';
import * as w5 from './scene-w5.mjs';
import * as w6 from './scene-w6.mjs';
const scenes = { title, home, w1, w2, w3, w4, w5, w6 };
/** A scene as layers from back to front. Those with `paint` go under the brush (brushwork.mjs); figures stay crisp. */
export const sceneLayers = n => { const m = scenes[n]; return m.layers().map(([s, paint], i) => ({ svg: svg(1080, 1920, s + (i ? '' : finish(1080, 1920))), paint })); };
/** A map, drawn on 800 x 1320 and painted at the size it is kept. */
export const mapSvg = w => mapLayers(w).map(([s, paint]) => ({ svg: svg(800, 1320, s + finish(800, 1320)).replace('width="800" height="1320"', 'width="1040" height="1716"'), paint }));
/** Small portraits are painted at twice their size. */
const portrait = figure(.8, { zoom: 2, tint: null });
const KB = 1024, moods = ['idle', 'happy', 'wow', 'sad', 'sleepy'], otterMoods = [...moods, 'sly', 'cross'];
export function jobs() {
  const J = {}, add = (n, page, out, max, draw, o = {}) => { J[n] = { page, out, max: max * KB, draw, ...(o.solid ? {} : { fig: figure(page[0] / 900 * (n.startsWith('dot') ? 1.25 : 1)) }), ...o }; };
  for (const p of Object.keys(who)) for (const m of p === 'dot' ? otterMoods : moods) if (!(p === 'bai' && (m === 'sleepy' || m === 'happy'))) add(`face-${p}-${m}`, [300, 300], 224, 11, () => who[p](m), { solid: true, fig: portrait });
  for (const w of ['w1', 'w2', 'w3', 'w4', 'w5']) for (const m of ['troubled', 'calm']) add(`face-${w}-${m}`, [300, 300], 224, 12, () => guard(w, m), { solid: true, fig: portrait });
  // one box for every pose, so feet stay put when the pose changes
  for (const p of ['idle', 'walk', 'cast', 'hurt', 'cheer', 'write']) add(`mo-${p}`, [900, 900], 440, 27, () => hero(p), { box: [-50, -90, 980, 980] });
  for (const m of [...otterMoods, 'run']) add(`dot-${m}`, [600, 600], 300, 14, () => otter(m), { box: [-50, -26, 650, 612] });
  for (const m of ['calm', 'angry', 'hurt']) add(`bai-${m}`, [900, 900], 520, 32, () => scholar(m), { box: [-60, -80, 1000, 1000] });
  const pair = (h, d, x, y, k = .62) => () => at(hero(h), 20, 0) + at(otter(d), x, y, k);
  for (const [n, f] of Object.entries({ walk: pair('walk', 'run', 560, 500, .6), ready: pair('idle', 'sly', 610, 500, .6), write: pair('cast', 'wow', 640, 500, .6), cheer: pair('cheer', 'happy', 610, 505, .6) })) add(`pair-${n}`, [1000, 900], 560, 34, f, { box: [-60, -90, 1100, 963] });
  for (const w of Object.keys(guardians)) for (const m of ['troubled', 'calm']) add(`guardian-${w}-${m}`, [1000, 900], 640, 46, () => guardians[w](m), { box: [-20, -40, 1040, 960] });
  add('guardian-w1-asleep', [1000, 900], 640, 46, () => guardians.w1('asleep'), { box: [-20, -40, 1040, 960] });
  for (const n of Object.keys(scenes)) add(`scene-${n}`, [1080, 1920], 864, 200, () => '', { solid: true, layers: () => sceneLayers(n) });
  for (const w of Object.keys(maps)) { add(`map-${w}`, [1040, 1716], 1040, 230, () => '', { solid: true, layers: () => mapSvg(w) }); for (const k of ['lesson', 'puzzle', 'brush']) for (const s of ['open', 'done']) add(`place-${w}-${k}-${s}`, [240, 240], 300, 15, () => landmark(k, s, w)); }
  return J;
}
