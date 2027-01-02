// Film strip of a cast: node tools/art/power-look.mjs out.png [characters]  Rows: 火 big 火, 水, big 水, 山, big 山, 明, 雨. Columns: moments in time.
import { createRequire } from 'node:module';
import { build } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const src = new URL('../../src/art/power.ts', import.meta.url).pathname, r = await build({ logLevel: 'error', configFile: false, build: { write: false, minify: false, lib: { entry: src, formats: ['iife'], name: 'Pw' } } });
const code = (Array.isArray(r) ? r[0] : r).output[0].code;
const row = y => [0, 1, 2, 3, 4, 5, 6].map(x => [x, y]), list = [
  ['火', 0, row(3)], ['火', 1, [...row(2), ...row(3), ...row(4)]], ['水', 0, [...[1, 2, 3, 4, 5].map(y => [3, y]), [1, 5], [2, 5], [4, 5], [5, 5]]], ['水', 1, [...[2, 3, 4].flatMap(x => [1, 2, 3, 4, 5].map(y => [x, y])), [1, 5], [5, 5]]],
  ['山', 0, [[3, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5]]], ['山', 1, [[3, 1], [3, 2], [2, 3], [3, 3], [4, 3], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], ...row(5)]], ['明', 0, [[1, 1], [4, 2], [2, 4], [5, 5], [6, 1]]], ['雨', 0, [[0, 2], [2, 1], [3, 4], [5, 3], [6, 5]]], ['雪', 0, [...row(4), ...row(5)]], ['吃', 0, [[0, 2], [3, 4], [6, 1]]], ['去', 0, [[1, 1], [3, 3], [2, 5]]], ['喝', 0, [[1, 1], [4, 2], [2, 4], [5, 5]]]];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 6 * 250, height: list.length * 222 } });
await p.setContent('<body style="margin:0"><canvas id="c"></canvas>'); await p.addScriptTag({ content: code });
const only = process.argv[3], rows = only ? list.filter(l => only.includes(l[0])) : list, W = 250, H = 222, times = [.2, .36, .44, .54, .66, .84];
// Every frame is painted on its own clear sheet, as in the game, then laid over a board: the paint is rubbed away, never the board.
await p.evaluate(([rows, times, W, H]) => { const c = document.getElementById('c'); c.width = W * times.length * 2; c.height = rows.length * H * 2; c.style.width = W * times.length + 'px'; const G = c.getContext('2d'); rows.forEach(([id, big, cells], j) => times.forEach((t, i) => { const f = document.createElement('canvas'); f.width = W * 2 - 4; f.height = H * 2 - 4; const g = f.getContext('2d'); g.scale(50, 50); g.translate(1.44, 1.2); Pw.paintPower(g, { id, big: !!big, cells }, t); G.fillStyle = '#e9dfc4'; G.fillRect(i * W * 2, j * H * 2, W * 2 - 4, H * 2 - 4); G.fillStyle = '#d8cba6'; G.fillRect(i * W * 2 + 72, j * H * 2 + 60, 350, 300); G.drawImage(f, i * W * 2, j * H * 2); })); }, [rows, times, W, H]);
await (await p.$('#c')).screenshot({ path: process.argv[2] }); await b.close();
