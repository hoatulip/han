// Checks WritePad (CR-03) in a real browser: outcome, review, delay after the last stroke, no page scroll.
// node src/learn/tools/check-pad.mjs [port] [screenshot.png]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 629 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
await page.goto(`http://localhost:${process.argv[2] ?? 8120}/?level=w1-b1`);
await page.waitForFunction(() => window.__hanLearn);
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], radiusX: 8, radiusY: 8 }] : [] });
let bad = 0;
async function run(name, props, act, want) {
  await page.evaluate(async (props) => {
    const { mount } = await import('/src/learn/tools/pad-host.tsx');
    window.__out = null; mount(props, (o) => { window.__out = { ...o, at: performance.now() }; });
  }, props);
  await page.waitForSelector('#pad [data-writer]');
  const t = await act(); await page.waitForFunction(() => window.__out, null, { timeout: 4000 });
  const o = await page.evaluate(() => ({ ...window.__out, scroll: scrollY, wide: document.documentElement.scrollWidth > innerWidth }));
  const ok = o.how === want.how && (want.hinted === undefined ? !o.review : o.review?.skill === 'write' && o.review.hinted === want.hinted) && !o.scroll && !o.wide && (!t || o.at - t < 100);
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, o.how, 'hinted', o.review?.hinted, t ? `${Math.round(o.at - t)} ms after the last stroke` : '');
}
const write = async () => {
  for (let i = 0; i < 20; i++) {
    const w = await page.evaluate(() => { const e = document.querySelector('#pad [data-writer]'), p = window.__hanLearn.writer; if (!e || e.dataset.stroke === 'done' || !p) return null; const r = e.getBoundingClientRect(); return p.median.map((q) => [r.left + (q[0] * r.width) / 1024, r.top + (q[1] * r.width) / 1024]); });
    if (!w) break;
    await touch('touchStart', w[0]); for (let k = 1; k < w.length; k++) for (const f of [0.5, 1]) await touch('touchMove', [w[k - 1][0] + (w[k][0] - w[k - 1][0]) * f, w[k - 1][1] + (w[k][1] - w[k - 1][1]) * f]);
    await page.evaluate(() => addEventListener('pointerup', () => { window.__up = performance.now(); }, { capture: true, once: true })); await touch('touchEnd');
    if (i === 1 && process.argv[3]) await page.screenshot({ path: process.argv[3] });
    await page.waitForTimeout(40);
  }
  return page.evaluate(() => window.__up);
};
await run('water from memory, 240', { char: '水', help: 'none', size: 240 }, write, { how: 'memory', hinted: false });
await run('water in the air, 280', { char: '水', help: 'none', look: 'air' }, write, { how: 'memory', hinted: false });
await run('outline', { char: '水', help: 'outline' }, write, { how: 'helped', hinted: true });
await run('a hint', { char: '水', help: 'none' }, async () => { await page.click('#pad [data-hint]'); return write(); }, { how: 'helped', hinted: true });
await run('skipped', { char: '水', help: 'none' }, () => page.click('#pad [data-skip]'), { how: 'skipped' });
await browser.close(); process.exit(bad ? 1 : 0);
