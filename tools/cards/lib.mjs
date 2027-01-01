// Shared node side helpers: stroke data in "glyph space" (1024 box, y down) and a browser page to paint in.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'node_modules/hanzi-writer-data');
const r1 = (n) => Math.round(n * 10) / 10;
/** Path data uses only absolute M L Q C Z, so every number pair is a point: flip y as 900 - y. */
const flip = (d) => { const t = d.match(/[A-Za-z]|-?[\d.]+/g); let y = false; return t.map((v) => { if (/[A-Za-z]/.test(v)) { y = false; return v; } const o = y ? r1(900 - +v) : +v; y = !y; return o; }).join(' '); };
export const glyph = (c) => {
  const g = JSON.parse(fs.readFileSync(path.join(DATA, `${c}.json`), 'utf8'));
  return { strokes: g.strokes.map(flip), medians: g.medians.map((m) => m.map(([x, y]) => [x, 900 - y])) };
};
export const D = DATA;
export async function launch(width, height, scale = 1) {
  let req; try { req = createRequire('/usr/lib/node_modules/')('playwright'); } catch { req = createRequire(import.meta.url)('playwright'); }
  const b = await req.chromium.launch();
  const page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('pageerror', (e) => console.error('PAGE', e.message));
  page.on('console', (m) => console.log('page:', m.text()));
  return { page, close: () => b.close() };
}
