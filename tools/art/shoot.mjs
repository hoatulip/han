// Photographs contact sheets. Usage: node tools/art/shoot.mjs out.png "sheet=ui" [width] [height] [dpr]
// Starts its own vite server, waits for images, reports page errors.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, query = 'sheet=ui', w = '390', h = '800', dpr = '2'] = process.argv.slice(2);
const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const port = server.httpServer.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
page.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
await page.goto(`http://localhost:${port}/tools/art/gallery.html?${query}`);
await page.waitForLoadState('networkidle');
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => {}))]));
await page.waitForTimeout(250);
await page.screenshot({ path: out, fullPage: true });
await browser.close(); await server.close(); process.exit(0);
