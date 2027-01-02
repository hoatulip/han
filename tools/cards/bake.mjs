// [PX=1152] node tools/cards/bake.mjs [chars]  : paint, measure, write src/cards/generated/<hex>.webp and manifest.json. Refuses cards that fail M1 to M4.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';
import { studio, paint } from './render.mjs';
const out = path.join(ROOT, 'src/cards/generated'), mf = path.join(out, 'manifest.json'); fs.mkdirSync(out, { recursive: true });
const SIZE = 384, LIMIT = 30000, old = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {};
const PX = +(process.env.PX ?? 768), save = () => fs.writeFileSync(mf, JSON.stringify(Object.fromEntries(Object.entries(old).sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0))), null, 1) + '\n');
const first = await studio(), chars = process.argv[2] ? [...process.argv[2]] : await first.page.evaluate(() => Object.keys(window.Draw)); await first.close(); let bad = 0; const pct = (n) => Math.round(n * 1000) / 10;
for (const c of chars) {
  const { page, close } = await studio(); // a fresh page per card: twelve paintings in one page run out of memory and crawl
  const m = await paint(page, c, PX); if (!m.ok) { bad++; console.log('REFUSED', c, m.line); await close(); continue; }
  const [b64, q] = await page.evaluate(([c, S, L]) => { const k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(window.Cards[c].card, 0, 0, S, S); let u = ''; for (let q = 0.84; q >= 0.5; q -= 0.06) { u = k.toDataURL('image/webp', q).split(',')[1]; if (u.length * 0.75 <= L) return [u, q]; } return [u, 0.5]; }, [c, SIZE, LIMIT]);
  const buf = Buffer.from(b64, 'base64'), f = `${c.codePointAt(0).toString(16)}.webp`; fs.writeFileSync(path.join(out, f), buf); old[c] = { file: f, bytes: buf.length, m1: pct(m.m1), m2: pct(m.m2), m3: m.m3, m4: pct(m.m4) }; console.log(c, m.line, `${(buf.length / 1024).toFixed(1)} KB q${q.toFixed(2)}`);
  await close(); save();
}
if (bad) process.exitCode = 1;
