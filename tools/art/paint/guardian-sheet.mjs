// node tools/art/paint/guardian-sheet.mjs out.png [scale]: each guardian troubled and calm, on a ground near its own world.
import { shoot } from '../../art-benchmark/kit.mjs';
import { at, finish, g, svg } from './kit.mjs';
import { guardians } from './guardians.mjs';
const [out, k = .5] = process.argv.slice(2), bg = { w1: '#bcd9cb', w2: '#40508c', w3: '#4a3366', w4: '#1f4f54', w5: '#a5d2e2', w6: '#3a4580' };
const ids = Object.keys(guardians), W = 3060, H = 1900;
await shoot(svg(W, H, ids.map((w, i) => { const x = (i % 3) * 1020, y = Math.floor(i / 3) * 950; return `<svg x="${x}" y="${y}" width="1020" height="950" viewBox="0 0 2040 1900"><rect width="2040" height="1900" fill="${bg[w]}"/>${g(at(guardians[w]('troubled'), 20, 90, 1.46), '', 'filter="url(#figgrain)"')}${g(at(guardians[w]('calm'), 1440, 20, .6), '', 'filter="url(#figgrain)"')}</svg>`; }).join('') + finish(W, H)), out, W, H, +k);
