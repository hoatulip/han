// Opens the built game, presses real buttons and watches what reaches the speakers' end of the graph.
// usage: npm run build && npm run build:single && node tools/audio/play-check.mjs
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import { extname, join, resolve } from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const server = createServer((q, s) => { const f = join('dist', q.url.split('?')[0] === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); s.end(readFileSync(f)); }).listen(8193);
const browser = await chromium.launch(); let ok = true;
for (const [name, url] of [['dist', 'http://localhost:8193/'], ['single', 'file://' + resolve('dist-single/index.html')]]) {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } }), requests = [], errors = [];
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url())) requests.push(r.url()); }); page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.__played = []; const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { const d = this.buffer?.getChannelData(0); let p = 0; if (d) for (let i = 0; i < d.length; i += 7) p = Math.max(p, Math.abs(d[i])); window.__played.push({ rate: this.buffer?.sampleRate, s: this.buffer?.duration, peak: p, state: this.context.state }); return start.apply(this, a); };
    const dec = BaseAudioContext.prototype.decodeAudioData; window.__decoded = []; BaseAudioContext.prototype.decodeAudioData = async function (...a) { const n = a[0].byteLength, b = await dec.apply(this, a); window.__decoded.push({ bytes: n, s: +b.duration.toFixed(2) }); return b; };
    window.speechSynthesis && (window.speechSynthesis.speak = (u) => { window.__device = u.text; u.onend?.(); });
  });
  await page.goto(url + '?unlock=all#/scroll/日'); await page.waitForTimeout(1800);
  for (let i = 0; i < 8 && !(await page.evaluate(() => window.__decoded.length)); i++) { // press whatever speaks
    const b = page.locator('button[aria-label*="isten"], button[aria-label*="ear"], .meet-one, .is-round.is-sun').first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(700);
  }
  const r = await page.evaluate(() => ({ decoded: window.__decoded, played: window.__played.length, clip: window.__played.find((p) => window.__decoded.some((d) => Math.abs(d.s - p.s) < 0.006)), device: window.__device ?? null }));
  const outside = requests.filter((u) => !u.startsWith(url.startsWith('file') ? url : 'http://localhost:8193/')); const pass = !!r.clip && r.clip.state === 'running' && r.clip.peak > 0.1 && !outside.length && !errors.length && (name === 'dist' || requests.length === 1);
  ok &&= pass; console.log(name, pass ? 'PASS' : 'FAIL', JSON.stringify({ ...r, requests: requests.length, mp3: requests.filter((u) => u.includes('.mp3')).length, outside, errors })); await page.close();
}
await browser.close(); server.close(); process.exit(ok ? 0 : 1);
