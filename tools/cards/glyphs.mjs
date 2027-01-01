// Reference sheet: true strokes on a coordinate grid, numbered. node tools/cards/glyphs.mjs 山水 out.png
import { glyph, launch, D } from './lib.mjs';
const [chars, out] = process.argv.slice(2);
const col = ['#c33', '#36c', '#393', '#a5a', '#c80', '#088', '#844', '#555', '#c6c', '#66f', '#6a0', '#f66', '#099'];
const one = (c) => {
  const g = glyph(c); let s = '';
  for (let k = 0; k <= 1000; k += 100) s += `<path d="M${k},0V1024M0,${k}H1024" stroke="#0003"/><text x="${k}" y="14" font-size="18">${k}</text><text x="0" y="${k}" font-size="18">${k}</text>`;
  return `<svg width="620" height="620" viewBox="-10 -10 1044 1044" style="background:#fff">${g.strokes.map((d, i) => `<path d="${d}" fill="${col[i % 13]}" fill-opacity=".5" stroke="${col[i % 13]}"/><text x="${g.medians[i][0][0] + 12}" y="${g.medians[i][0][1]}" font-size="40">${i}</text>`).join('')}${s}</svg>`;
};
const n = [...chars].length, cols = Math.min(3, n);
const { page, close } = await launch(cols * 624, Math.ceil(n / cols) * 624);
await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},624px)">${[...chars].map(one).join('')}</body>`);
await page.screenshot({ path: out }); await close();
