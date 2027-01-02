// Browser checks on the real build, under the same base path as the public site. About a minute.
// node tests/emu/run.mjs [--quick] [--shots dir] [--only screens|play] [--dist dir]   (run `npm run build` first)
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { join, extname, resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true; };
const dist = resolve(opt('dist', 'dist')), shots = opt('shots', 'emu-shots'), quick = opt('quick', false), only = opt('only', '');
if (!existsSync(join(dist, 'index.html'))) { console.error('No build in ' + dist + '. Run npm run build first.'); process.exit(2); }
mkdirSync(shots, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.opus': 'audio/ogg', '.ogg': 'audio/ogg', '.wasm': 'application/wasm' };
const BASE = '/han/';
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!path.startsWith(BASE)) { r.writeHead(404).end(); return; }        // anything outside the base path is a broken link on Pages
  const file = join(dist, path.slice(BASE.length) || 'index.html');
  if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size });
  createReadStream(file).pipe(r);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const home = `http://127.0.0.1:${server.address().port}${BASE}`;

const problems = new Map();                       // text -> places, so one fault on 20 screens is one line
const bad = (where, text) => { const p = problems.get(text) ?? []; p.push(where); problems.set(text, p); };
const browser = await chromium.launch();

async function open(size, lang, query, where) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, isMobile: size[0] < 700, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => bad(where(), 'page error: ' + String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad(where(), 'console: ' + m.text().slice(0, 200)); });
  page.on('response', (r) => { if (r.status() >= 400) bad(where(), `missing file: ${new URL(r.url()).pathname}`); });
  page.on('request', (r) => { if (!r.url().startsWith(home) && /^http/.test(r.url())) bad(where(), 'asks another server: ' + r.url().slice(0, 100)); });
  await page.goto(`${home}?lang=${lang}&${query}`);
  await page.waitForFunction(() => window.__han?.route, null, { timeout: 15000 });
  return { ctx, page };
}

/** Rules every screen must keep. */
const inspect = (lang) => {
  const out = [], name = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]} "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24)}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways');
  const top = [...document.querySelectorAll('dialog[open]')].pop() ?? document.body;
  for (const e of top.querySelectorAll('button:not([disabled]), a[href], input, select, [role=button]')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!r.width || s.visibility === 'hidden' || s.opacity === '0' || (e.tabIndex < 0 && e.getAttribute('aria-hidden') === 'true')) continue;
    if (r.width < 43.5 || r.height < 43.5) { const l = e.closest('label')?.getBoundingClientRect(); if (!l || l.width < 43.5 || l.height < 43.5) out.push(`small target ${Math.round(r.width)}x${Math.round(r.height)} ${name(e)}`); }
    if (r.left < -1 || r.right > innerWidth + 1) { let p = e.parentElement, ok = false; for (; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) ok = true; if (!ok) out.push(`cut at the side ${name(e)}`); }
    if (!(e.getAttribute('aria-label') || e.textContent?.trim() || e.closest('label')?.textContent?.trim() || e.getAttribute('aria-labelledby') || e.title)) out.push(`no name ${name(e)}`);
  }
  for (const e of top.querySelectorAll('button, h1, h2, h3, p, span')) if (!e.classList.contains('sr') && e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).overflow === 'hidden') out.push(`text cut ${name(e)}`);
  const text = top.innerText;
  const odd = text.match(/undefined|\bNaN\b|\[object|\{\w+\}|\[[a-z]+\.[\w.]+\]|\u2014/);
  if (odd) out.push(`bad text "${odd[0]}"`);
  if (!text.trim() && !top.querySelector('canvas,svg,img')) out.push('empty screen');
  if (document.documentElement.lang.slice(0, 2) !== lang) out.push('wrong page language');
  return out;
};

const SIZES = quick ? [[375, 629], [1280, 800]] : [[320, 568], [375, 629], [390, 844], [430, 932], [844, 390], [768, 1024], [1280, 800]];
const SCREENS = [
  ['title', { at: 'title' }], ['map', { at: 'map' }], ['sheet-lesson', { at: 'map', level: 'w1-l1' }], ['sheet-puzzle', { at: 'map', level: 'w1-p1' }],
  ['scroll', { at: 'scroll' }], ['card', { at: 'scroll', glyph: '木' }], ['write', { at: 'write', glyph: '木' }], ['recall', { at: 'recall' }],
  ['story', { at: 'story', world: 'w1' }], ['settings', { at: 'settings' }], ['play-puzzle', { at: 'play', level: 'w1-p1' }], ['play-boss', { at: 'play', level: 'w1-b1' }],
  ['play-lesson', { at: 'play', level: 'w6-l3' }],
];

const levels = await (async () => { const o = await open([375, 629], 'en', 'unlock=all', () => 'start'); const l = await o.page.evaluate(() => window.__han.levels()); await o.ctx.close(); return l; })();
const pick = (kind) => levels.find((l) => l.startsWith('w1-' + kind));
for (const s of SCREENS) if (s[1].level) { const id = s[1].level; if (!levels.includes(id)) s[1] = { ...s[1], level: pick(id[3]) ?? levels[0] }; }

async function screens(size, lang) {
  let at = ''; const tag = `${size.join('x')}-${lang}`;
  const { ctx, page } = await open(size, lang, 'unlock=all&seed=3', () => `${tag} ${at}`);
  // The arrival picture covers the map once per land. Look at it, then tap it away, so the map itself is checked too.
  at = 'arrival';
  await page.evaluate(() => window.__han.go({ at: 'map' })); await page.waitForTimeout(700);
  for (const p of await page.evaluate(inspect, lang)) bad(`${tag} arrival`, p);
  await page.screenshot({ path: join(shots, `arrival-${tag}.png`) });
  await page.touchscreen.tap(size[0] / 2, size[1] * 0.45); await page.waitForTimeout(900);
  at = 'story-scene';
  const skip = page.getByRole('button', { name: /^(Skip|Bỏ qua)$/ });
  if (await skip.count()) {
    for (const p of await page.evaluate(inspect, lang)) bad(`${tag} story-scene`, p);
    await page.screenshot({ path: join(shots, `story-scene-${tag}.png`) });
    await skip.first().click(); await page.waitForTimeout(700);
  } else bad(`${tag} story-scene`, 'the first story scene did not follow the arrival picture');
  if (await skip.count()) bad(`${tag} story-scene`, 'Skip does not leave the story');
  for (const [name, route] of SCREENS) {
    at = name;
    await page.evaluate((r) => window.__han.go(r), route);
    await page.waitForTimeout(650);
    for (const p of await page.evaluate(inspect, lang)) bad(`${tag} ${name}`, p);
    await page.screenshot({ path: join(shots, `${name}-${tag}.png`) });
  }
  await ctx.close();
}

/** Wins or loses a board with real touches, using the game's own best move. */
async function board(level, lang) {
  let moves = 0, seen = 0, waits = 0; const where = () => `board ${level} ${lang}`;
  const { ctx, page } = await open([375, 629], lang, `unlock=all&seed=5&level=${level}`, where);
  try {
    await page.waitForFunction(() => window.__hanPuzzle, null, { timeout: 15000 });
    for (; moves < 60; moves++) {
      // A discovery covers the board until the player taps on.
      await page.waitForFunction(() => { const p = window.__hanPuzzle; return !p || p.over || !p.busy || [...document.querySelectorAll('button')].some((b) => /^(Keep playing|Chơi tiếp)$/.test(b.textContent.trim())); }, null, { timeout: 15000 });
      for (let i = 0; i < 4; i++) { const go = page.getByRole('button', { name: /^(Keep playing|Chơi tiếp)$/ }); if (!(await go.count())) break; if (!i && !seen++) await page.screenshot({ path: join(shots, `found-${level}-${lang}.png`) }); await go.first().click(); await page.waitForTimeout(250); }
      if (await page.evaluate(() => window.__hanPuzzle && !window.__hanPuzzle.over && window.__hanPuzzle.busy)) { await page.waitForTimeout(100); if (++waits > 150) throw new Error('board stays busy'); moves--; continue; }
      waits = 0;
      const m = await page.evaluate(() => { const p = window.__hanPuzzle; if (!p || p.over) return null; const b = p.bestMove(); return b ? { a: p.center(b.a), b: p.center(b.b), left: p.state.movesLeft ?? p.state.moves } : 'none'; });
      if (!m) break;
      if (m === 'none') { bad(where(), 'no legal move offered'); break; }
      await page.touchscreen.tap(...m.a); await page.waitForTimeout(60); await page.touchscreen.tap(...m.b); await page.waitForTimeout(120);
      if (moves === 2) await page.screenshot({ path: join(shots, `board-${level}-${lang}.png`) });
    }
    await page.waitForTimeout(1500);
    console.log(`  ${where()}: ended after ${moves} moves`);
    if (!moves || moves >= 60) bad(where(), `board did not reach an ending (${moves} moves)`);
    for (const p of await page.evaluate(inspect, lang)) bad(where() + ' end', p);
    await page.screenshot({ path: join(shots, `board-end-${level}-${lang}.png`) });
  } catch (e) { bad(where(), 'stuck: ' + String(e).split('\n')[0].slice(0, 160)); await page.screenshot({ path: join(shots, `board-stuck-${level}-${lang}.png`) }); }
  await ctx.close();
}

/** The learn lane's player draws real strokes through a whole lesson or fight. */
const lesson = (level, lang, extra = []) => new Promise((done) => {
  const url = `${home}?unlock=all&seed=3&lang=${lang}&level=${level}`;
  const p = spawn('node', ['src/learn/tools/play-level.mjs', level, '--url', url, '--lang', lang, '--calm', '--shots', 'none', '--out', join(shots, `learn-${level}-${lang}`), ...extra]);
  let out = '', err = ''; p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (err += d));
  const t = setTimeout(() => p.kill(), 100_000);
  p.on('close', () => {
    clearTimeout(t); const where = `learn ${level} ${lang}`;
    try { const r = JSON.parse(out); r.errors.forEach((e) => bad(where, 'page error: ' + e.slice(0, 200))); r.layout.forEach((e) => bad(where, e)); if (r.steps < 5) bad(where, `only ${r.steps} steps`); console.log(`  ${where}: ${r.steps} steps, ${r.strokes} strokes, ${r.seconds}s`); }
    catch { bad(where, 'did not finish: ' + (err.trim().split('\n').find((l) => /Error/.test(l)) ?? 'timeout').slice(0, 200)); }
    done();
  });
});

const jobs = [];
if (only !== 'play') for (const s of SIZES) for (const l of ['en', 'vi']) jobs.push(() => screens(s, l));
if (only !== 'screens') {
  const boards = levels.filter((l) => /-p\d/.test(l));
  for (const [i, l] of (quick ? boards.slice(0, 1) : [boards[0], boards[7], boards.at(-1)]).entries()) jobs.push(() => board(l, i % 2 ? 'vi' : 'en'));
  jobs.unshift(() => lesson(pick('l'), 'en'), () => lesson(pick('b'), 'vi'));
  if (!quick) jobs.unshift(() => lesson(levels.filter((l) => /-b\d/.test(l)).at(-1), 'en'), () => lesson(pick('l'), 'vi', ['--wrong', '0.3']));
}
const t0 = Date.now(), total = jobs.length;
const only1 = async () => { for (let j; (j = jobs.shift()); ) await j().catch((e) => bad('runner', String(e).split('\n')[0])); };
await Promise.all(Array.from({ length: 4 }, only1));
await browser.close(); server.close();
const list = [...problems].map(([text, places]) => ({ text, count: places.length, places: [...new Set(places)].slice(0, 4) })).sort((a, b) => b.count - a.count);
writeFileSync(join(shots, 'report.json'), JSON.stringify(list, null, 1));
for (const p of list.slice(0, 60)) console.log(`✗ ${p.text}  [${p.count}x: ${p.places.join(', ')}]`);
console.log(`${list.length ? 'FAIL' : 'ok'}: ${total} jobs, ${list.length} different problems, ${Math.round((Date.now() - t0) / 1000)}s. Pictures in ${shots}`);
process.exit(list.length ? 1 : 0);
