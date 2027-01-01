// Film strip of a cast: node tools/art/power-look.mjs out.png   Rows: 火 big 火, 水, big 水, 山, big 山, 明, 雨. Columns: moments in time.
import { createRequire } from 'node:module';
import { build } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const src = new URL('../../src/art/power.ts', import.meta.url).pathname, r = await build({ logLevel: 'error', configFile: false, build: { write: false, minify: false, lib: { entry: src, formats: ['iife'], name: 'Pw' } } });
const code = (Array.isArray(r) ? r[0] : r).output[0].code;
const row = y => [0, 1, 2, 3, 4, 5, 6].map(x => [x, y]), list = [
  ['火', 0, row(3)], ['火', 1, [...row(2), ...row(3), ...row(4)]], ['水', 0, [...[1, 2, 3, 4, 5].map(y => [3, y]), [1, 5], [2, 5], [4, 5], [5, 5]]], ['水', 1, [...[2, 3, 4].flatMap(x => [1, 2, 3, 4, 5].map(y => [x, y])), [1, 5], [5, 5]]],
  ['山', 0, [[3, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5]]], ['山', 1, [[3, 1], [3, 2], [2, 3], [3, 3], [4, 3], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], ...row(5)]], ['明', 0, [[1, 1], [4, 2], [2, 4], [5, 5], [6, 1]]], ['雨', 0, [[0, 2], [2, 1], [3, 4], [5, 3], [6, 5]]]];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 6 * 250, height: list.length * 222 } });
await p.setContent('<body style="margin:0"><canvas id="c"></canvas>'); await p.addScriptTag({ content: code });
await p.evaluate(list => { const c = document.getElementById('c'); c.width = 1500; c.height = list.length * 222; const g = c.getContext('2d'); list.forEach(([id, big, cells], j) => [.14, .28, .42, .56, .72, .88].forEach((t, i) => { g.save(); g.translate(i * 250, j * 222); g.beginPath(); g.rect(0, 0, 248, 220); g.clip(); g.fillStyle = '#e9dfc4'; g.fillRect(0, 0, 250, 222); g.translate(36, 30); g.fillStyle = '#d8cba9'; g.fillRect(0, 0, 175, 150); g.scale(25, 25); Pw.paintPower(g, { id, big: !!big, cells }, t); g.restore(); })); }, list);
await p.screenshot({ path: process.argv[2] }); await b.close();
