// The whole cast on one sheet: node tools/art/paint/cast-sheet.mjs out.png [scale]
import { shoot } from '../../art-benchmark/kit.mjs';
import { at, finish, g, ridge, svg } from './kit.mjs';
import { head, hero } from './hero.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
import { guard, who } from './people.mjs';
const out = process.argv[2], k = +(process.argv[3] ?? 1), W = 2200, H = 2130, fig = (s, x, y, z) => at(s, x, y, z);
const frame = (s, x, y, z) => `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 300 300">${g(s, '', 'filter="url(#figgrain)"')}</svg>`;
await shoot(svg(W, H, `<rect width="${W}" height="${H}" fill="#f4ead3"/><g filter="url(#paint)"><path d="${ridge(4, -20, W + 20, 560, 60, 760)}" fill="#dfe3cf"/><rect x="1500" y="-20" width="740" height="1480" fill="#8d9fb2"/></g>`
  + g(fig(hero('idle'), -130, 20, .78) + fig(hero('walk'), 190, 20, .78) + fig(hero('cast'), 560, 20, .84) + fig(hero('hurt'), 960, 20, .76) + fig(hero('cheer'), -60, 720, .84)
    + ['calm', 'fierce', 'joy', 'shut', 'wide'].map((m, i) => at(head(m, { wind: 8 }), 560 + i * 185, 900, 1.15)).join('')
    + ['idle', 'happy', 'run', 'sleepy'].map((m, i) => at(otter(m), 440 + i * 262, 1120, .52)).join('')
    + fig(scholar('calm'), 1440, 30, .8) + fig(scholar('angry'), 1470, 730, .8), '', 'filter="url(#figgrain)"')
  + [...['mo', 'dot', 'jing', 'weaver', 'bai'].map(p => who[p]('idle')), who.jing('happy')].map((s, i) => frame(s, 40 + i * 356, 1470, 320)).join('')
  + ['w1', 'w2', 'w3', 'w4', 'w5'].map((w, i) => frame(guard(w, 'troubled'), 40 + i * 356, 1805, 300)).join('') + finish(W, H)), out, W, H, k);
