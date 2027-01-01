// Turnaround sheet for hero, otter and Scholar: node tools/art/paint/cast-sheet.mjs out.png [scale]
import { shoot } from '../../art-benchmark/kit.mjs';
import { at, finish, g, grad, ridge, svg } from './kit.mjs';
import { head, hero } from './hero.mjs';
import { otter } from './otter.mjs';
import { scholar } from './scholar.mjs';
const out = process.argv[2], k = +(process.argv[3] ?? 1), W = 2200, H = 1500;
const fig = (s, x, y, z, f = 1) => at(s, f < 0 ? x + 900 * z : x, y, z, 0, f);
await shoot(svg(W, H, `<rect width="${W}" height="${H}" fill="#f4ead3"/><g filter="url(#paint)"><path d="${ridge(4, -20, W + 20, 560, 60, 760)}" fill="#dfe3cf"/><rect x="1500" y="0" width="720" height="${H}" fill="#8d9fb2"/></g>`
  + g(fig(hero('idle'), -130, 20, .78) + fig(hero('walk'), 190, 20, .78) + fig(hero('cast'), 560, 20, .84) + fig(hero('hurt'), 1000, 20, .78)
    + fig(hero('cheer'), -60, 720, .84)
    + ['calm', 'fierce', 'joy', 'shut', 'wide'].map((m, i) => at(head(m, { wind: 8 }), 560 + i * 185, 900, 1.15)).join('')
    + ['idle', 'happy', 'run', 'sleepy'].map((m, i) => at(otter(m), 440 + i * 262, 1120, .52)).join('')
    + fig(scholar('calm'), 1440, 30, .8) + fig(scholar('angry'), 1470, 750, .8), '', 'filter="url(#figgrain)"') + finish(W, H)), out, W, H, k);
