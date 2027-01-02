// Measures the contrast of every word that stands on an ink wash (title tagline, arrival cards) against the picture really behind it.
// node tools/art/wash-check.mjs   Needs a build in dist. Prints the weakest pixel behind each line; fails below 4.5:1.
import { createServer } from 'node:http'; import { createReadStream, existsSync } from 'node:fs'; import { extname, join } from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = new URL('../../dist', import.meta.url).pathname, type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { const p = join(dist, new URL(q.url, 'http://x').pathname.replace(/^\/han\//, '/').replace(/\/$/, '/index.html')); if (!p.startsWith(dist) || !existsSync(p)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': type[extname(p)] ?? 'application/octet-stream' }); createReadStream(p).pipe(r); });
await new Promise(k => server.listen(0, '127.0.0.1', k));
const browser = await chromium.launch(), reader = await (await browser.newContext()).newPage(); let worst = 99;
async function measure(page, name, where) {
  const lines = await page.evaluate(w => { const out = []; for (const el of document.querySelectorAll(w)) { const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const r = document.createRange(); r.selectNodeContents(walk.currentNode); for (const b of r.getClientRects()) if (b.width > 3) out.push({ x: b.x, y: b.y + b.height * .12, w: b.width, h: b.height * .76, c: getComputedStyle(walk.currentNode.parentElement).color, t: walk.currentNode.data.slice(0, 18) }); } } return out; }, where);
  await page.addStyleTag({ content: `${where.split(',').map(x => `${x}, ${x} *`).join(',')} { color: transparent !important; text-shadow: none !important; }` });
  const png = (await page.screenshot()).toString('base64');
  const res = await reader.evaluate(async ([png, lines]) => { const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode(); const c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0);
    const lum = (r, g, b) => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    return lines.map(l => { const a = lum(...l.c.match(/[\d.]+/g).map(Number)), d = c.getImageData(l.x, l.y, l.w, l.h).data; let low = 99; for (let i = 0; i < d.length; i += 4) { const b = lum(d[i], d[i + 1], d[i + 2]); low = Math.min(low, (Math.max(a, b) + .05) / (Math.min(a, b) + .05)); } return low; }); }, [png, lines]);
  const low = Math.min(...res); worst = Math.min(worst, low); console.log(`${low < 4.5 ? 'BAD ' : 'ok  '}${low.toFixed(1)}  ${name}  weakest line: ${lines[res.indexOf(low)].t}`);
}
for (const [w, h] of [[375, 629], [1280, 800]]) for (const lang of ['en', 'vi']) {
  const open = async () => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', serviceWorkers: 'block' }), page = await ctx.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/han/?lang=${lang}&unlock=all`); await page.waitForFunction(() => window.__han?.route); return page; };
  const at = `${w}x${h} ${lang}`; let page = await open(); await page.evaluate(() => window.__han.go({ at: 'title' })); await page.waitForTimeout(1000); await measure(page, `${at} title`, '.title-line'); await page.context().close();
  for (const n of [1, 2, 3, 4, 5, 6]) { page = await open(); if (n > 1) { await page.evaluate(() => window.__han.go({ at: 'map' })); await page.waitForTimeout(700); } await page.evaluate(n => { if (n > 1) window.__han.passUntil(`w${n}-l2`); window.__han.go({ at: 'map' }); }, n); await page.waitForTimeout(1200); if (await page.locator('.arrival').count()) await measure(page, `${at} arrival w${n}`, '.arrival-card'); else console.log('none', n); await page.context().close(); }
}
await browser.close(); server.close(); process.exit(worst < 4.5 ? 1 : 0);
