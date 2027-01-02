// Paints every figure, scene and portrait to WebP. node tools/art/bake.mjs [name prefix ...]   --force repaints unchanged ones
// Output: src/art/baked/<name>.webp and src/art/generated/baked.json (size, bytes, source hash).
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { finish, svg } from './paint/kit.mjs';
import { paintFigure, paintLayers } from './paint/brushwork.mjs';
import { jobs } from './paint/jobs.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../../src/art/', import.meta.url), file = new URL('generated/baked.json', root), dir = new URL('baked/', root);
mkdirSync(dir, { recursive: true });
const args = process.argv.slice(2), force = args.includes('--force'), want = args.filter(a => !a.startsWith('--'));
const book = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, all = jobs(), names = Object.keys(all);
for (const k of Object.keys(book)) if (!all[k]) delete book[k];
const brush = readFileSync(new URL('paint/brushwork.mjs', import.meta.url), 'utf8'), b = await chromium.launch(), p = await b.newPage();
for (const name of names.filter(n => !want.length || want.some(w => n.startsWith(w)))) {
  // box: part of the page to keep. out: pixel width. max: byte ceiling. solid: opaque background with paper finish.
  const { page: [W, H], box = [0, 0, W, H], out, max, solid, draw, layers, fig } = all[name], body = draw(), L = layers?.();
  const inner = solid ? body + finish(W, H) : body, hash = createHash('sha1').update((L ? JSON.stringify(L) + brush : svg(W, H, inner) + (fig ? JSON.stringify(fig) + brush : '')) + out + max + box).digest('hex').slice(0, 10);
  if (!force && book[name]?.hash === hash && existsSync(new URL(name + '.webp', dir))) continue;
  const k = out / box[2], w = out, h = Math.round(box[3] * k);
  const html = z => `<body style="margin:0;background:transparent;overflow:hidden"><div style="position:absolute;left:${-box[0] * z}px;top:${-box[1] * z}px;width:${W * z}px;height:${H * z}px">${svg(W, H, inner).replace(/width="\d+" height="\d+"/, `width="${W * z}" height="${H * z}" style="overflow:visible"`)}</div></body>`;
  const done = L ? await paintLayers(p, L, W, H) : fig && await paintFigure(p, html(fig.zoom ?? 1), Math.round(box[2] * (fig.zoom ?? 1)), Math.round(box[3] * (fig.zoom ?? 1)), fig);
  await p.setViewportSize({ width: w, height: h });
  if (done) { await p.setContent(`<body style="margin:0;background:transparent;overflow:hidden"><img src="${done}" style="display:block;width:${w}px;height:${h}px"></body>`); await p.evaluate(() => document.images[0].decode()); }
  else await p.setContent(html(k));
  const png = (await p.screenshot({ omitBackground: !solid })).toString('base64');
  const [q, data] = await p.evaluate(async ([png, max]) => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); let q = .88, d; do { d = c.toDataURL('image/webp', q).split(',')[1]; q -= .06; } while (d.length * .75 > max && q > .3); return [q + .06, d]; }, [png, max]);
  const buf = Buffer.from(data, 'base64'); writeFileSync(new URL(name + '.webp', dir), buf);
  book[name] = { w, h, bytes: buf.length, hash }; console.log(name, `${w}x${h}`, Math.round(buf.length / 1024) + ' KB', 'q' + q.toFixed(2));
}
await b.close();
writeFileSync(file, '{\n' + Object.keys(book).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(book[k])}`).join(',\n') + '\n}\n');
console.log('total', Math.round(Object.values(book).reduce((s, x) => s + x.bytes, 0) / 1024), 'KB in', Object.keys(book).length);
