// node tools/art/paint/scene-look.mjs out.png w1 [scale]
import { shoot } from '../../art-benchmark/kit.mjs';
import { finish, svg } from './kit.mjs';
const [out, name, k = .5] = process.argv.slice(2), m = await import(`./scene-${name}.mjs`);
await shoot(svg(1080, 1920, m.back() + finish(1080, 1920) + (m.front?.() ?? '')), out, 1080, 1920, +k);
