// Quick look at any painter: node tools/art/paint/look.mjs out.png module.mjs "expression returning svg body" [w h scale bg]
import { shoot } from '../../art-benchmark/kit.mjs';
import * as kit from './kit.mjs';
const [out, mod, ex, w = 1200, h = 900, k = 1, bg = '#f2e7cf'] = process.argv.slice(2);
const m = { ...kit, ...(await import('./' + mod)) };
const body = new Function(...Object.keys(m), 'return ' + ex)(...Object.values(m));
await shoot(kit.svg(+w, +h, `<rect width="${w}" height="${h}" fill="${bg}"/>${body}`), out, +w, +h, +k);
