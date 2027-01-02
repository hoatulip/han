// node tools/art/paint/scene-look.mjs out.png w1|map-w1 [scale] [x,y,w,h crop]   (raw = before the brush)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { paintLayers } from './brushwork.mjs';
import { mapSvg, sceneLayers } from './jobs.mjs';
const [out, name, k = .5, crop, raw] = process.argv.slice(2), { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage(), map = name.startsWith('map-'), W = map ? 1040 : 1080, H = map ? 1716 : 1920;
const t = Date.now(), L = map ? mapSvg(name.slice(4)) : sceneLayers(name), png = await paintLayers(p, raw ? L.map(l => ({ svg: l.svg })) : L, W, H), [x, y, w, h] = (crop && crop !== '-' ? crop.split(',').map(Number) : [0, 0, W, H]);
await p.setViewportSize({ width: Math.round(w * k), height: Math.round(h * k) }); await p.setContent(`<body style="margin:0;overflow:hidden"><img src="${png}" style="position:absolute;left:${-x * k}px;top:${-y * k}px;width:${W * k}px"></body>`); await p.evaluate(() => document.images[0].decode());
writeFileSync(out, await p.screenshot()); await b.close(); console.log(Date.now() - t, 'ms');
