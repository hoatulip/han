// Turns the one-file build into a page for a private preview, and plays its first minute inside a sandboxed frame without network.
// SINGLE=1 npx vite build --outDir <dir> && node tools/preview.mjs <dir> [screenshot folder]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dir, shots = dir] = process.argv.slice(2);
const SEARCH = 'Hanling is a game that teaches Chinese characters. Match painted stones and join parts to make characters, write strokes by finger to cast powers, and follow Mo and Dot the otter through a painted world that lost its colour. In English and Vietnamese. Also a match-three puzzle, a stroke order trainer and a language course.';
let html = readFileSync(`${dir}/index.html`, 'utf8');
if (!html.includes('claude:search')) html = html.replace('</title>', `</title>\n<meta name="claude:search" content="${SEARCH}">`);
writeFileSync(`${dir}/index.html`, html);
mkdirSync(shots, { recursive: true });
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await ctx.newPage(), errors = [], out = [];
p.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
await p.route('**/*', (r) => { const u = r.request().url(); if (u === 'http://host.test/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts" src="http://page.test/" style="border:0;width:100vw;height:100vh"></iframe>' }); if (u === 'http://page.test/') return r.fulfill({ contentType: 'text/html', body: html, headers: { 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; worker-src blob:" } }); out.push(u.slice(0, 120)); return r.abort(); });
await p.goto('http://host.test/');
const f = p.frames().at(-1);
await f.waitForSelector('button', { timeout: 20000 }); await p.screenshot({ path: `${shots}/p1-title.png` });
const press = async (re) => { const x = f.getByRole('button', { name: re }).first(); if (await x.count()) { await x.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900); return true; } return false; };
const text = async () => (await f.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 140);
console.log('title:', await text());
console.log('begin pressed:', await press(/^Begin/)); await p.waitForTimeout(1200); await p.screenshot({ path: `${shots}/p2-begin.png` }); console.log('next:', await text());
await f.evaluate(() => { window.__han.go({ at: 'play', level: 'w1-p1' }); }); await p.waitForTimeout(2500); await p.screenshot({ path: `${shots}/p3-board.png` });
console.log('board:', await f.evaluate(() => !!window.__hanPuzzle)); console.log('outside requests:', out.length, out.slice(0, 3)); console.log('errors:', errors);
await b.close(); process.exit(errors.length || out.length ? 1 : 0);
