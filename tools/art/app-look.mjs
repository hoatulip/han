// The art inside the running game: node tools/art/app-look.mjs folder   Writes app-*.png at 390 x 844 from a save with world 1 finished.
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const S = process.argv[2], server = await createServer({ root: new URL('../..', import.meta.url).pathname, server: { port: 0 }, logLevel: 'error' }); await server.listen();
const base = `http://localhost:${server.httpServer.address().port}/`, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5 });
p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.setDefaultTimeout(6000);
const shot = n => p.screenshot({ path: `${S}/app-${n}.png` }), rest = ms => p.waitForTimeout(ms), skip = async () => { for (let i = 0; i < 4; i++) { const q = p.getByText('Skip'); if (!await q.count()) break; await q.first().click().catch(() => {}); await rest(700); } };
const step = async (n, f) => { try { await f(); await shot(n); } catch (e) { console.log(n, e.message.split('\n')[0]); await shot(n); } };
await p.goto(base); await p.waitForLoadState('networkidle'); await rest(1500); await shot('title');
await step('first', async () => { await p.getByText('Begin').click(); await rest(1800); });
await step('sun', async () => { await p.getByText(/Just show me/).first().click(); await rest(2600); });
await step('arrive', async () => { await p.locator('.first-card .is-primary, .first-card button').last().click(); await rest(2600); });
await step('talk', async () => { await p.mouse.click(195, 500); await rest(2200); });
await skip();
// a save with world 1 finished, or only its first two levels
const seed = n => p.evaluate(n => { const levels = {}; for (const l of ['l1', 'p1', 'l2', 'p2', 'b1', 'l3', 'p3', 'boss'].slice(0, n)) levels['w1-' + l] = { stars: 3, best: 100, plays: 1, passed: true }; localStorage.setItem('hanling.save', JSON.stringify({ v: 1, locale: 'en', welcomed: true, levels, met: { 日: 1, 月: 1, 明: 1, 山: 1 }, cards: {}, days: [], recalls: [], arrived: ['w1', 'w2'], story: [] })); }, n);
for (const [n, k, h, w] of [['start', 2, '#/map', 1500], ['mid', 5, '#/map', 1500], ['lesson', 1, '#/play/w1-l1', 1500], ['puzzle', 1, '#/play/w1-p1', 2500], ['boss', 7, '#/play/w1-boss', 2500]]) await step(n, async () => { await seed(k); await p.goto(base + h); await p.reload(); await p.waitForLoadState('networkidle'); await rest(w); if (n !== 'lesson') await skip(); await rest(900); });
await b.close(); await server.close(); process.exit(0);
