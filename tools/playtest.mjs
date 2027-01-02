// A phone for a test player. Start one per player, then play one action at a time, looking at pictures like a person does.
// node tools/playtest.mjs start <port> <dist dir> <picture dir> [--size 375x667] [--lang en|vi] [--calm] [--big]   (run in the background)
// node tools/playtest.mjs <port> look            picture + visible text + buttons with their centres
//                                tap 120,300 | tap "Begin"     drag 100,200 100,250     draw "90,200 92,260 95,330"  (one pen stroke)
//                                wait 800 | key Escape | back | reload | size 1280x800 | scroll 300 | jump w3-p1 (only to sample later chapters)
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const [a, ...rest] = process.argv.slice(2);
if (a !== 'start') {
  const req = http.request({ host: '127.0.0.1', port: +a, method: 'POST', path: '/do' }, (r) => { let s = ''; r.on('data', (d) => { s += d; }); r.on('end', () => { console.log(s); process.exit(r.statusCode === 200 ? 0 : 1); }); });
  req.on('error', (e) => { console.log('no phone on this port:', e.message); process.exit(1); }); req.end(JSON.stringify(rest));
} else {
  const [port, dist, shots, ...o] = rest, opt = (k, d) => (o.includes(k) ? o[o.indexOf(k) + 1] : d), [w, h] = opt('--size', '375x667').split('x').map(Number), lang = opt('--lang', 'en');
  mkdirSync(shots, { recursive: true });
  const { chromium } = createRequire(import.meta.url)('playwright');
  const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 700, deviceScaleFactor: 1.5, locale: lang === 'vi' ? 'vi-VN' : 'en-US', reducedMotion: o.includes('--calm') ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(), errors = []; let n = 0;
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  const cdp = await ctx.newCDPSession(p), base = `http://127.0.0.1:${port}/han/`;
  const touch = (t, pts) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const stroke = async (pts, gap = 18) => { await touch('touchStart', [pts[0]]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], k = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12)); for (let j = 1; j <= k; j++) { await touch('touchMove', [[x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k]]); await p.waitForTimeout(gap); } } await touch('touchEnd', []); };
  const pt = (s) => s.split(',').map(Number);
  const look = async () => {
    const f = join(shots, `${String(++n).padStart(3, '0')}.png`); await p.screenshot({ path: f });
    const d = await p.evaluate(() => { const seen = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return null; const x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)) ? [Math.round(x), Math.round(y)] : null; };
      return { text: document.body.innerText.replace(/\s*\n\s*/g, ' / ').slice(0, 900), buttons: [...document.querySelectorAll('button,a,[role=button],input')].map((e) => { const c = seen(e); return c && `${(e.getAttribute('aria-label') || e.innerText || e.type || '').replace(/\s+/g, ' ').trim().slice(0, 44)} @${c}`; }).filter(Boolean).slice(0, 60) }; });
    return `picture ${f}\ntext: ${d.text}\nbuttons: ${d.buttons.join(' | ')}${errors.length ? `\nERRORS: ${errors.splice(0).join(' ; ')}` : ''}`;
  };
  const acts = {
    look: async () => {}, wait: (ms) => p.waitForTimeout(Math.min(+ms || 800, 15000)), key: (k) => p.keyboard.press(k), back: () => p.goBack().catch(() => {}), reload: () => p.reload(),
    tap: async (x) => { if (/^\d+,\d+$/.test(x)) { const c = pt(x); await touch('touchStart', [c]); await p.waitForTimeout(40); await touch('touchEnd', []); } else { const e = p.getByRole('button', { name: x }).first(); await ((await e.count()) ? e : p.getByText(x).first()).tap({ timeout: 3000 }); } },
    drag: (x, y) => stroke([pt(x), pt(y)], 12), draw: (s) => stroke(s.trim().split(/\s+/).map(pt)), scroll: (y) => p.mouse.wheel(0, +y), size: (s) => { const [W, H] = s.split('x').map(Number); return p.setViewportSize({ width: W, height: H }); },
    jump: (id) => p.evaluate((level) => window.__han.go({ at: 'play', level }), id),
  };
  http.createServer((q, r) => {
    if (q.method === 'POST') { let s = ''; q.on('data', (d) => { s += d; }); q.on('end', async () => { try { const [k, ...v] = JSON.parse(s); if (k === 'stop') { r.end('stopped'); await b.close(); process.exit(0); } if (!acts[k]) throw new Error(`unknown: ${k}. Use ${Object.keys(acts).join(', ')}, stop`); await acts[k](...v); await p.waitForTimeout(650); r.end(await look()); } catch (e) { r.statusCode = 500; r.end(String(e).slice(0, 300)); } }); return; }
    const f = normalize(join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/han\//, '/').replace(/\/$/, '/index.html')));
    if (!f.startsWith(normalize(dist)) || !existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', type[extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f));
  }).listen(+port, '127.0.0.1', async () => { await p.goto(base); console.log('phone ready on', port); });
}
