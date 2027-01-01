// The whole cast on one sheet: node tools/art/paint/cast-sheet.mjs out.png [scale]
import { shoot } from '../../art-benchmark/kit.mjs';
import { at, g, svg } from './kit.mjs';
import { mo } from './mo.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
import { guard, who } from './people.mjs';
const out = process.argv[2], k = +(process.argv[3] ?? 1), W = 2400, H = 3000;
const frame = (s, x, y, z) => `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 300 300">${g(s, '', 'filter="url(#figgrain)"')}</svg>`;
const row = (list, y, z, step, x0 = 30) => list.map((s, i) => frame(s, x0 + i * step, y, z)).join('');
await shoot(svg(W, H, `<rect width="${W}" height="${H}" fill="#f4ead3"/><rect y="1290" width="${W}" height="720" fill="#8d9fb2"/>`
  + g(['idle', 'walk', 'cast', 'hurt', 'cheer', 'write'].map((p, i) => at(mo(p), -20 + i * 385, 60, .56)).join('')
    + ['idle', 'happy', 'wow', 'run', 'sad', 'sleepy', 'sly', 'cross'].map((m, i) => at(otter(m), 40 + i % 4 * 590, 590 + Math.floor(i / 4) * 340, .58)).join('')
    + ['calm', 'angry', 'hurt'].map((m, i) => at(scholar(m), 60 + i * 790, 1300, .78)).join(''), '', 'filter="url(#figgrain)"')
  + row(['idle', 'happy', 'wow', 'sad', 'sleepy'].map(who.mo).concat(['idle', 'sly', 'cross'].map(who.dot)), 2040, 280, 296) + row(['idle', 'happy', 'sad'].map(who.jing).concat(['idle', 'happy', 'sad'].map(who.weaver), ['idle', 'sad'].map(who.bai)), 2350, 280, 296)
  + row(['w1', 'w2', 'w3', 'w4', 'w5'].map(w => guard(w, 'troubled')), 2660, 280, 296)), out, W, H, k);
