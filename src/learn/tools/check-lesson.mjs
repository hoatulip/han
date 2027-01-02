// What the first playtest asked for, checked with real touches: node src/learn/tools/check-lesson.mjs [--port 8120] [--out dir]
// Painting by hand, a slash for a corner, skipping and taking it back, tapping through, quiet listening, history in view.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, out = opt('out', '');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 629 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), fails = [];
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const line = async (p, q, n = 12) => { await touch('touchStart', ...p); for (let i = 1; i <= n; i++) await touch('touchMove', p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n); await touch('touchEnd'); };
const ok = (name, good, more = '') => { console.log(good ? 'ok  ' : 'FAIL', name, more); if (!good) fails.push(name); };
const step = () => page.evaluate(() => { const c = window.__hanLearn.current; return c && { ...c.step, phase: c.phase, answer: c.answer }; });
const shot = (n) => out && page.screenshot({ path: `${out}/check-${n}.png` });
const open = async (level, lang, seed) => { await page.goto(`http://localhost:${opt('port', 8120)}/?level=${level}&seed=${seed}&lang=${lang}`); for (let i = 0; i < 60; i++) { if (await page.$('.story-skip')) await page.click('.story-skip'); if (await page.evaluate(() => !!window.__hanLearn?.current)) break; await page.waitForTimeout(150); } };
const strokes = async () => { for (let i = 0; i < 30; i++) { const w = await page.evaluate(() => { const p = window.__hanLearn.writer, e = document.querySelector('[data-writer]'); if (!p || !e) return null; const r = e.getBoundingClientRect(); return p.median.map(([x, y]) => [r.left + (x * r.width) / 1024, r.top + (y * r.width) / 1024]); }); if (!w) break; await touch('touchStart', ...w[0]); for (const q of w.slice(1)) await touch('touchMove', ...q); await touch('touchEnd'); await page.waitForTimeout(60); } };

await open('w1-l1', 'vi', 3);
let s = await step();
for (let i = 0; i < 6; i++) { await page.touchscreen.tap(187, 535); await page.waitForTimeout(130); }
ok('quick taps at the start press nothing', (await step()).id === s.id && !(await page.$('.lr-fold')));
await page.waitForTimeout(700);
for (let i = 0; i < 3 && !(await page.$('.lr-fold')); i++) await line([110, 300 + i * 20], [280, 330 + i * 20]);
await page.waitForTimeout(400);
ok('drawing across the outline paints it', !!(await page.$('.lr-fold')));
ok('Hán Việt is open in Vietnamese', /Hán Việt/.test(await page.innerText('.lr-card'))); await shot('hanviet');
await page.$eval('.lr-fold', (e) => e.click()); await page.waitForTimeout(700);
ok('history opens into view', await page.evaluate(() => { const r = document.querySelector('.lr-origin').getBoundingClientRect(), b = document.querySelector('.lr-body').getBoundingClientRect(); return r.bottom <= b.bottom + 2 && r.top >= b.top - 2; })); await shot('history');
await page.click('[data-primary]'); await page.waitForTimeout(400);
await page.click('[data-skip]'); await page.waitForSelector('[data-undo]'); await shot('skipped'); await page.waitForTimeout(350); await page.click('[data-undo]'); await page.waitForTimeout(400);
ok('a skipped character can be taken back', (await step()).mode === 'trace' && !!(await page.$('[data-writer]')));
await page.touchscreen.tap(187, 300); // ends the demonstration
await page.waitForTimeout(200);
// First stroke true, then one straight line for the corner.
const box = await page.$eval('[data-writer]', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width / 1024]; }), one = async () => { const m = await page.evaluate(() => window.__hanLearn.writer.median), at = (q) => [box[0] + q[0] * box[2], box[1] + q[1] * box[2]]; return m.map(at); };
const first = await one(); await touch('touchStart', ...first[0]); for (const q of first.slice(1)) await touch('touchMove', ...q); await touch('touchEnd'); await page.waitForTimeout(300);
const corner = await one(), before = await page.$eval('[data-writer]', (e) => e.dataset.stroke);
await line(corner[0], corner.at(-1)); await page.waitForTimeout(200);
ok('a slash is not the corner of 日', before === '1' && (await page.$eval('[data-writer]', (e) => e.dataset.stroke)) === '1', await page.innerText('.lr-say')); await shot('slash');
await strokes();
// On to the first listening question, then no more of them by ear.
let quiet = false, asked = 0, tones = 0;
for (let n = 0; n < 40; n++) {
  await page.waitForTimeout(360); s = await step(); if (!s) break;
  if (await page.$('[data-note]')) { await page.click('[data-primary]'); await page.waitForTimeout(330); }
  const sound = s.ask === 'sound' || s.kind === 'tone';
  if (sound) { const b = await page.$('[data-quiet]'); if (quiet) { asked++; ok('not asked again: ' + s.kind, !b, await page.innerText('[data-prompt]')); } else { ok('offered on ' + s.kind, !!b); await b.click(); quiet = true; await page.waitForTimeout(60); ok('the question no longer says hear', /đọc là|thanh nào/.test(await page.innerText('[data-prompt]')), await page.innerText('[data-prompt]')); } if (s.kind === 'tone') { tones++; await shot('tone'); } }
  if (s.kind === 'write') { await page.waitForTimeout(200); if (s.mode === 'trace') await page.waitForFunction(() => !document.querySelector('.lr-demo')); if (s.mode === 'memory') ok('tiles hide the character', (await page.$$('.lr-pale.is-hidden')).length === 4); await strokes(); await page.waitForTimeout(1000); }
  else if (s.kind === 'meet') { await page.click('[data-primary]'); await page.waitForSelector('.lr-fold'); await page.waitForTimeout(300); await page.click('[data-primary]'); continue; }
  else if (Array.isArray(s.answer)) { for (const x of s.answer) await page.locator(`[data-tile="${x}"]:not([disabled])`).first().click(); await page.click('[data-primary]'); }
  else { await page.click(`[data-opt="${s.answer}"]`); if (s.kind === 'tone') { await page.waitForTimeout(350); await shot('tone-done'); ok('a tone answer has a tick', !!(await page.$('.is-good .lr-tick'))); } }
  if (await page.waitForSelector('[data-next]', { timeout: 1500 }).catch(() => null)) { await page.waitForTimeout(330); await page.click('[data-next]'); }
}
ok('listening came back at least once after that', asked > 0, `${asked}, tones ${tones}`);
await page.waitForTimeout(1500); await shot('result');
await open('w1-l1', 'en', 3); await page.waitForTimeout(900); await page.click('[data-primary]'); await page.waitForSelector('.lr-fold'); await page.waitForTimeout(300); await page.$eval('.lr-fold', (e) => e.click()); await page.waitForTimeout(300);
ok('no Hán Việt in English', !/Sino|Hán Việt/.test(await page.innerText('.lr-card')));
console.log(fails.length ? `${fails.length} failed` : 'all fine'); await browser.close(); process.exit(fails.length ? 1 : 0);
