// node tools/art/paint/names-look.mjs out.png mo-,dot-sad [columns] [cell] [background]: pictures by name, painted as they are baked.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { paintFigure, paintLayers } from './brushwork.mjs';
import { jobs } from './jobs.mjs';
import { finish, svg } from './kit.mjs';
const [out, want, cols = 4, cell = 320, bg = '#8fb0a4'] = process.argv.slice(2), { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage(), C = +cols, Z = +cell, pics = [];
for (const [n, j] of Object.entries(jobs())) if (want.split(',').some(w => n.startsWith(w))) { const [W, H] = j.page, [x, y, w, h] = j.box ?? [0, 0, W, H], body = j.draw(), z = j.fig?.zoom ?? 1, html = `<body style="margin:0;background:transparent;overflow:hidden"><div style="position:absolute;left:${-x}px;top:${-y}px;transform-origin:${x}px ${y}px;transform:scale(${z})">${svg(W, H, body + (j.solid ? finish(W, H) : '')).replace('<svg ', '<svg style="overflow:visible;display:block" ')}</div></body>`; pics.push([j.layers ? await paintLayers(p, j.layers(), W, H) : await paintFigure(p, html, w * z, h * z, j.fig ?? j.paint), w, h]); }
await p.setViewportSize({ width: C * Z, height: Math.ceil(pics.length / C) * Z }); await p.setContent(`<body style="margin:0;background:${bg};display:grid;grid-template-columns:repeat(${C},${Z}px);grid-auto-rows:${Z}px">${pics.map(([u]) => `<img src="${u}" style="width:${Z}px;height:${Z}px;object-fit:contain">`).join('')}</body>`); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
writeFileSync(out, await p.screenshot()); await b.close();
