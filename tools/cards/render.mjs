// node tools/cards/render.mjs 山水 [--px 900] [--out f.png] [--small] [--fig] : paint cards, measure them, lay out a contact sheet.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { glyph, launch, ROOT } from './lib.mjs';
const arg = process.argv.slice(2), opt = (n, d) => { const i = arg.indexOf(`--${n}`); return i < 0 ? d : arg[i + 1]; }, has = (n) => arg.includes(`--${n}`);
export async function studio() {
  const s = await launch(1200, 1200); await s.page.setContent('<body style="margin:0"></body>');
  const dir = path.join(ROOT, 'tools/cards');
  // node built-ins are only used by the art kit to read files and take screenshots, which a card never does
  const stub = { name: 'stub', setup: (b) => { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const readFileSync = () => "{}"; export const createRequire = () => () => ({}); export default { readFileSync };' })); } };
  const art = await build({ entryPoints: [path.join(dir, 'art.mjs')], bundle: true, write: false, format: 'iife', globalName: 'Art', define: { 'import.meta.url': '"http://card/"' }, plugins: [stub] });
  await s.page.addScriptTag({ content: art.outputFiles[0].text + ';window.Art = Art;' });
  await s.page.addScriptTag({ path: path.join(dir, 'brush.js') }); await s.page.addScriptTag({ path: path.join(dir, 'measure.js') });
  for (const f of fs.readdirSync(path.join(dir, 'draw')).sort()) await s.page.addScriptTag({ path: path.join(dir, 'draw', f) });
  return s;
}
export const paint = (page, c, px) => page.evaluate(([c, g, px]) => window.paintCard(c, g, px), [c, glyph(c), px]);
if (process.argv[1].endsWith('render.mjs')) {
  const chars = [...arg[0]], px = +opt('px', 900), out = opt('out', 'sheet.png'), cols = +opt('cols', Math.min(4, chars.length));
  const { page, close } = await studio(); const items = [];
  for (const c of chars) { const m = await paint(page, c, px); console.log(c, m.line); }
  await page.evaluate(([chars, px, cols, small, fig]) => {
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#f7efdd;padding:14px;width:max-content'; const g = document.createElement('div'); g.style.cssText = `display:grid;grid-template-columns:repeat(${cols},${px}px);gap:14px`; document.body.append(g);
    for (const c of chars) { const k = window.Cards[c]; const e = fig ? window.figView(c) : k.card; e.style.borderRadius = px * 0.08 + 'px'; g.append(e); }
    if (small) { const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:10px;padding-top:14px'; for (const s of [64, 40]) for (const c of chars) { const i = new Image(); i.src = window.Cards[c].card.toDataURL(); i.width = i.height = s; i.style.borderRadius = s * 0.16 + 'px'; r.append(i); } document.body.append(r); }
  }, [chars, px, cols, has('small'), has('fig')]);
  await page.waitForTimeout(200); await page.setViewportSize({ width: cols * (px + 14) + 14, height: 200 }); await (await page.$('body')).screenshot({ path: out }); await close();
}
