// Plays a level in a real browser, drawing strokes with touch events made from the medians plus hand wobble.
// node src/learn/tools/play-level.mjs <levelId> [--out dir] [--size 375x629] [--lang vi] [--wrong 0.2] [--strokes bad]
//   [--text largest] sets the text size.  [--quiet] presses "I can't listen now" the first time it is offered.
//   levelId `recall` makes 12 items due first and plays the daily recall.
//   [--calm] [--mute] [--keys] [--seed 3] [--port 8120] [--shots all|kinds|none] [--max n] [--url address]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf('--' + k);
  if (i < 0) return d;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
};
const level = args[0];
const out = opt('out', 'learn-shots');
const [W, H] = opt('size', '375x629').split('x').map(Number);
const wrong = Number(opt('wrong', 0));
const seed = Number(opt('seed', 3));
const shots = opt('shots', 'kinds');
const keys = opt('keys', false);
const max = Number(opt('max', 200));
mkdirSync(out, { recursive: true });

let state = seed * 7919;
const rnd = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
const spread = () => (rnd() + rnd() + rnd() - 1.5) * 1.2;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: W < 700, reducedMotion: opt('calm') ? 'reduce' : 'no-preference' });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const errors = [], layout = new Set(), log = [], seen = {};
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
const url = opt('url', `http://localhost:${opt('port', 8120)}/?level=${level}&seed=${seed}&lang=${opt('lang', 'en')}`);
await page.goto(url);
if (level === 'recall') {
  await page.evaluate((lang) => {
    const K = 'hanling.save', s = JSON.parse(localStorage.getItem(K) ?? '{}'), cards = {};
    const all = [['日', 'glyph'], ['月', 'glyph'], ['山', 'glyph'], ['水', 'glyph'], ['大', 'glyph'], ['明', 'glyph'], ['木', 'glyph'], ['大人', 'word'], ['山水', 'word'], ['w1-s02', 'sentence'], ['w1-s01', 'sentence'], ['人', 'glyph']];
    all.forEach(([itemId, itemType], i) => { const skill = ['read', 'listen', 'write', 'build'][i % 4] === 'write' && itemType !== 'glyph' ? 'build' : ['read', 'listen', 'write', 'build'][i % 4]; cards[`${itemId}|${skill}`] = { itemId, itemType, skill, due: 1, card: { due: 1, stability: 2, difficulty: 5, elapsed_days: 1, scheduled_days: 1, learning_steps: 0, reps: 2, lapses: 0, state: 2, last_review: 1 } }; });
    localStorage.setItem(K, JSON.stringify({ ...s, v: s.v ?? 1, locale: lang, welcomed: true, levels: { 'w1-l1': { stars: 3, passed: true } }, cards }));
  }, opt('lang', 'en'));
  await page.goto(`http://localhost:${opt('port', 8120)}/?seed=${seed}&lang=${opt('lang', 'en')}#/recall/go`); await page.reload();
}
await page.waitForFunction(() => window.__hanLearn?.current || document.querySelector('[data-turn], .talk-box'), null, { timeout: 15000 });

if (opt('text')) await page.evaluate((v) => { document.documentElement.dataset.text = v; }, opt('text'));
let idle = 0, n = 0, strokes = 0, bad = 0;
async function shot(name) {
  if (shots === 'none') return;
  seen[name] = (seen[name] ?? 0) + 1;
  if (shots === 'kinds' && seen[name] > 1) return;
  await page.screenshot({ path: `${out}/${String(n).padStart(2, '0')}-${name}.png` });
}
/** Layout rules that must hold on every screen. */
async function check(name) {
  const found = await page.evaluate(() => {
    const o = [], q = (s) => [...document.querySelectorAll(s)];
    if (document.documentElement.scrollWidth > innerWidth) o.push('page scrolls sideways');
    const body = document.querySelector('.lr-body');
    if (body && body.scrollWidth > body.clientWidth + 1) o.push('body scrolls sideways');
    for (const e of q('.lr button:not([disabled]), .lr input')) {
      const r = e.getBoundingClientRect();
      if (!r.width || e.closest('.is-done .lr-slots')) continue; // placed tiles do nothing after the answer
      if (r.width < 43.5 || r.height < 43.5) o.push(`small ${e.className} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (!e.classList.contains('lr-stone') && (r.left < -1 || r.right > innerWidth + 1)) o.push(`cut ${e.className}`);
    }
    for (const e of q('[data-primary],[data-next],[data-writer],[data-hint],[data-skip]')) {
      const r = e.getBoundingClientRect();
      if (r.bottom > innerHeight + 1 || r.top < 0) o.push(`off screen ${e.className} ${Math.round(r.bottom)}`);
    }
    const text = document.querySelector('.lr')?.innerText ?? '';
    if (/\[learn\.|undefined|NaN|\{\w+\}/.test(text)) o.push('bad text');
    return o;
  });
  for (const f of found) layout.add(`${name}: ${f}`);
}
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 8, radiusY: 8 }] });
async function stroke(kind = 'good') {
  const w = await page.evaluate(() => {
    const p = window.__hanLearn.writer, e = document.querySelector('[data-writer]');
    if (!p || !e) return null;
    const r = e.getBoundingClientRect();
    return { m: p.median, x: r.left, y: r.top, k: r.width / 1024 };
  });
  if (!w) return;
  let pts = [];
  for (let i = 1; i < w.m.length; i++) {
    const a = w.m[i - 1], c = w.m[i], d = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / 45));
    for (let j = 0; j < d; j++) pts.push([a[0] + ((c[0] - a[0]) * j) / d, a[1] + ((c[1] - a[1]) * j) / d]);
  }
  pts.push(w.m[w.m.length - 1]);
  const ox = spread() * 30, oy = spread() * 30;
  pts = pts.map((p, i) => [p[0] + ox + 9 * Math.sin(i * 0.5) + spread() * 4, p[1] + oy + 9 * Math.cos(i * 0.6) + spread() * 4]);
  if (kind === 'reversed') pts.reverse();
  if (kind === 'scribble') pts = Array.from({ length: 26 }, () => [200 + rnd() * 600, 200 + rnd() * 600]);
  const at = (p) => [w.x + p[0] * w.k, w.y + p[1] * w.k];
  await touch('touchStart', ...at(pts[0]));
  for (const p of pts.slice(1)) await touch('touchMove', ...at(p));
  await touch('touchEnd');
  strokes++;
}
const strokeNow = () => page.evaluate(() => document.querySelector('[data-writer]')?.dataset.stroke);

const t0 = Date.now();
for (; n < max; n++) {
  if (await page.$('.story-skip')) { await page.click('.story-skip'); await page.waitForTimeout(400); continue; }
  if (await page.$('[data-turn]')) {
    await page.waitForTimeout(300); await shot('turn-' + n); await check('turn');
    await page.click('[data-turn]'); await page.waitForTimeout(150); continue;
  }
  if (await page.$('.lr-turn .talk-box')) {
    await page.waitForTimeout(700); await shot('talk-' + n); await check('talk');
    for (let i = 0; i < 12 && await page.$('.lr-turn .talk-box'); i++) { await page.click('.lr-turn .talk-box'); await page.waitForTimeout(90); }
    continue;
  }
  const c = await page.evaluate(() => { const x = window.__hanLearn?.current; return x && document.querySelector('.lr') ? { ...x } : null; });
  if (!c) { if (log.length || idle++ > 25) break; await page.waitForTimeout(200); n--; continue; } // the page may still be settling
  const S = c.step, name = S.kind + (S.ask ? '-' + S.ask : '') + (S.mode ? '-' + S.mode : '') + (S.peek ? '-peek' : '') + (S.stones ? '-stones' : '') + (S.pin ? '-final' : '');
  const miss = S.kind !== 'meet' && S.kind !== 'tip' && rnd() < wrong;
  await page.waitForTimeout(n ? 290 : 620); // a tap in the first moment of a step is ignored on purpose
  if (await page.$('[data-note]')) { await shot('note'); await check('note'); log.push('note'); await page.click('[data-primary]'); await page.waitForTimeout(150); }
  if (opt('quiet') && await page.$('[data-quiet]')) { await shot('before-quiet'); await page.click('[data-quiet]'); await page.waitForTimeout(60); log.push('quiet'); }
  await check(name); await shot(name); log.push(name + (S.retry ? '*' : ''));
  const wait = () => page.waitForFunction((id) => window.__hanLearn.current?.step?.id !== id || document.querySelector('[data-next]') || document.querySelector('[data-turn], .talk-box'), S.id, { timeout: 20000 }).catch(async (e) => { await page.screenshot({ path: `${out}/zz-stuck.png` }); console.log('stuck at', name, log.join(' '), errors); throw e; });
  if (S.kind === 'meet') {
    for (const _ of S.newParts) { await shot('part'); await check('part'); await page.click('[data-primary]'); await page.waitForTimeout(150); }
    await page.click('[data-primary]'); await page.waitForTimeout(450); await shot('meet-mid');
    await page.waitForSelector('.lr-fold', { timeout: 8000 }); await page.waitForTimeout(350); await shot('meet-full'); await check('meet-full');
    if (!seen.fold) {
      seen.fold = 1; await page.click('.lr-fold'); await page.waitForTimeout(150);
      await page.$eval('.lr-body', (e) => e.scrollTo(0, 9999)); await shot('meet-history'); await check('meet-history');
    }
    await page.click('[data-primary]'); await wait();
  } else if (S.kind === 'tip') { await page.click('[data-primary]'); await wait(); }
  else if (S.kind === 'write' || S.kind === 'missing') {
    const mode = S.mode ?? 'missing';
    if (mode === 'trace') {
      await page.waitForTimeout(700); await shot('demo');
      await page.waitForFunction(() => !document.querySelector('.lr-demo'), null, { timeout: 20000 }); await shot('trace-ready');
    }
    for (let i = 0; i < 60; i++) {
      const at = await strokeNow();
      if (at === undefined || at === 'done') break;
      if ((miss || opt('strokes')) && i < 6 && i % 2 === 0) { await stroke(i % 4 ? 'scribble' : 'reversed'); await page.waitForTimeout(160); await shot(`miss${i}-${mode}`); bad++; }
      if (keys) {
        await page.focus('[data-writer]');
        for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { await page.keyboard.press(k); await page.waitForTimeout(20); if ((await strokeNow()) !== at) break; }
      } else await stroke();
      await page.waitForTimeout(i === 1 ? 90 : 30);
      if (i === 1) await shot('inking-' + mode);
    }
    await page.waitForTimeout(330); await shot('cast-' + mode + (S.pin ? '-final' : '')); await wait();
  } else if (S.kind === 'pair') {
    for (let i = 0; i < 2 && opt('calm'); i++) await page.click('[data-hide]');
    await page.waitForSelector('[data-tile]', { timeout: 6000 }); await shot('pair-pick'); await check('pair-pick');
    for (const x of miss ? [...c.answer].reverse() : c.answer) await page.locator(`[data-tile="${x}"]:not([disabled])`).first().click();
    await page.click('[data-primary]'); await wait();
  } else if (S.kind === 'match') {
    for (const x of c.answer) { await page.click(`[data-left="${x}"]`); await page.click(`[data-right="${x}"]`); }
    await wait();
  } else if (['parts', 'word', 'order'].includes(S.kind)) {
    for (const x of miss ? [...c.answer].reverse() : c.answer) await page.locator(`[data-tile="${x}"]:not([disabled])`).first().click();
    await shot('filled-' + S.kind); await page.click('[data-primary]'); await wait();
  } else {
    if (S.peek) { if (opt('calm')) await page.click('[data-hide]'); await page.waitForSelector('.lr-eyes.is-shut', { timeout: 6000 }).catch(async (e) => { await page.screenshot({ path: `${out}/zz-stuck.png` }); console.log('stuck', await page.evaluate(() => JSON.stringify(window.__hanLearn.current) + document.querySelector('.lr-paper')?.outerHTML.slice(0, 600)), errors); throw e; }); await shot('peek-shut'); await check('peek-shut'); }
    const o = miss ? S.options.map(String).find((x) => x !== c.answer) : c.answer;
    if (keys) await page.keyboard.press(await page.$eval(`[data-opt="${o}"]`, (e) => e.dataset.key));
    else if (S.stones && !opt('calm')) { // a rolling stone: aim where it is now
      const at = () => page.$eval(`[data-opt="${o}"]`, (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      for (let go = 0; go < 6 && !(await page.$('[data-next]')); go++) { let p = await at(); for (let i = 0; i < 200 && (p[0] < 80 || p[0] > W - 80); i++) { await page.waitForTimeout(50); p = await at(); } await touch('touchStart', ...p); await touch('touchEnd'); await page.waitForTimeout(150); }
    } else await page.click(`[data-opt="${o}"]`);
    await wait();
  }
  if (await page.$('[data-next]')) {
    await page.waitForTimeout(360);
    const k = await page.$eval('[data-feedback]', (e) => e.dataset.feedback);
    if (k !== 'good') log[log.length - 1] += `(${k})`;
    await shot(`fb-${k}-${S.kind}${S.ask ? '-' + S.ask : ''}`); await check('feedback ' + name);
    if (keys) await page.keyboard.press('Enter'); else await page.click('[data-next]');
    await page.waitForTimeout(60);
  }
}
await page.waitForTimeout(1800);
await page.screenshot({ path: `${out}/zz-end.png` });
console.log(JSON.stringify({ level, steps: log.length, strokes, bad, seconds: Math.round((Date.now() - t0) / 1000), errors, layout: [...layout], log: log.join(' ') }, null, 1));
await browser.close();
process.exit(errors.length ? 1 : 0);
