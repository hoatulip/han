// Look at baked pictures by name before baking: node tools/art/paint/names-look.mjs out.png mo-,dot- columns cell [background]
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { at, svg, g } from './kit.mjs'; import { jobs } from './jobs.mjs';
const [,,out,pre,cols,cell,bg='#f3e9d2'] = process.argv, J = jobs(), N = Object.keys(J).filter(n => pre.split(',').some(p => n.startsWith(p))), c=+cols, W=+cell;
const H = Math.max(...N.map(n => { const b=J[n].box ?? [0,0,...J[n].page]; return W*b[3]/b[2]; }));
const body = N.map((n,i)=>{ const b=J[n].box ?? [0,0,...J[n].page], k=W/b[2]; return `<svg x="${i%c*W}" y="${Math.floor(i/c)*H}" width="${W}" height="${H}" viewBox="${b.join(' ')}" preserveAspectRatio="xMinYMin" overflow="hidden">${g(J[n].draw(),'','filter="url(#figgrain)"')}</svg>`; }).join('');
const { chromium } = createRequire(import.meta.url)('playwright'); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: c*W, height: Math.ceil(Math.ceil(N.length/c)*H) } });
await p.setContent(`<body style="margin:0;background:${bg}">${svg(c*W, Math.ceil(N.length/c)*H, body)}</body>`); await p.screenshot({ path: out }); await b.close();
