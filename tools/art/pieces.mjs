// Paints every puzzle piece with the same brush as the scenes (paint/brushwork.mjs): pigment laid in strokes on stone, paper or leaf, then the exact character in ink.
// node tools/art/pieces.mjs [characters]   Output: src/art/pieces/<code point>.webp and src/art/generated/pieces.json (measured colour and contrast, read by the tests)
import { createRequire } from 'node:module'; import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { createServer } from 'vite';
import { mix, rng } from './paint/kit.mjs'; import { brushwork } from './paint/brushwork.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url), dir = new URL('src/art/pieces/', root), file = new URL('src/art/generated/pieces.json', root);
mkdirSync(dir, { recursive: true });
const vite = await createServer({ root: root.pathname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' }), { partsOf, hasTile } = await vite.ssrLoadModule('/src/art/tiles.ts'), { glyphs } = await vite.ssrLoadModule('/src/content/index.ts');
const book = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, want = process.argv[2], ids = glyphs.map(g => g.id).filter(id => hasTile(id) && (!want || want.includes(id)));
const f = n => Math.round(n * 10) / 10, N = 440, OUT = 168, view = '-10 -8 220 220';
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${N}" height="${N}">${body}</svg>`;
/** The sketch under the strokes: light falls from the top left, the same as in every scene. */
function sketch({ d, c, dk, pig, kind, seed }) {
  const R = rng(seed + 9), dark = ['seal', 'night', 'pine'].includes(pig), up = mix(c, '#fff3d6', dark ? .13 : pig === 'paper' ? .5 : .34), low = mix(dk, '#1c2434', dark ? .2 : .1), cool = mix(c, '#4b7f9c', dark ? .1 : .16), warm = mix(c, '#e0934e', dark ? .09 : .17);
  const band = (y, tilt, rough, col, o = 1) => { let p = ''; for (let x = -14; x <= 214; x += 12) p += `L${x} ${f(y - x * tilt + (R() - .5) * rough)}`; return `<path d="M-14 220${p}L214 220Z" fill="${col}" opacity="${o}"/>`; };
  const blot = (x, y, rx, ry, col, o) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${col}" opacity="${o}" transform="rotate(${f(R() * 50 - 40)} ${f(x)} ${f(y)})"/>`;
  return svg(`<clipPath id="a"><path d="${d}"/></clipPath><rect x="-10" y="-8" width="220" height="220" fill="${mix(dk, '#1c2434', .62)}"/><path d="${d}" fill="${c}"/><g clip-path="url(#a)">`
    + blot(40 + R() * 30, 34, 62, 34, up, .9) + blot(150 + R() * 24, 66 + R() * 20, 44, 26, kind === 'leaf' ? warm : cool, .75) + blot(34 + R() * 20, 116, 30, 22, warm, .7)
    + band(136 + R() * 12, .28, 12, dk) + band(188 + R() * 8, .36, 10, low)
    + `<path d="${d}" fill="none" stroke="${low}" stroke-width="15" transform="translate(-8 -9)" opacity=".38"/><path d="${d}" fill="none" stroke="${up}" stroke-width="9" transform="translate(5 6)" opacity=".36"/></g>`);
}
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<body></body>');
for (const id of ids) {
  let r; const x = partsOf(id);
  const src = 'data:image/svg+xml,' + encodeURIComponent(sketch(x)), deep = mix(x.dk, '#1c2434', .55), R = rng(x.seed + 3);
  const painted = await p.evaluate(`(${brushwork})(${JSON.stringify(src)}, ${JSON.stringify({ w: N, h: N, seed: x.seed, sizes: [30, 16, 9, 5.5], vary: ['seal', 'night', 'pine'].includes(x.pig) ? 1 : 1.35, flat: -22, keep: .1 })})`);
  // the edge: cut, then eaten by a few dry bristles
  const nick = Array.from({ length: 5 }, () => { const a = R() * 6.283, q = 78 + R() * 34, X = 100 + Math.cos(a) * q, Y = 100 + Math.sin(a) * q; return `<path d="M${f(X)} ${f(Y)}l${f(9 + R() * 13)} ${f(-5 - R() * 4)}" stroke="#000" stroke-width="${f(.8 + R() * 1.1)}" stroke-linecap="round"/>`; }).join('');
  const shape = svg(`<mask id="m"><rect x="-10" y="-8" width="220" height="220" fill="#fff"/>${nick}</mask><path d="${x.d}" fill="#fff" mask="url(#m)"/>`), under = svg(`<path d="${x.d}" transform="translate(3 4.5)" fill="${deep}" stroke="${deep}" stroke-width="1.5" stroke-linejoin="round"/>`), glyph = svg(x.em);
  // the strokes keep the pigment they stand for: their mean is pulled back to it, and they calm down until the character reads everywhere
  for (let k = 1; k > .3; k -= .1) { r = await p.evaluate(async ({ painted, shape, under, glyph, N, OUT, ink, c, k: calm }) => {
    const load = async s => { const i = new Image(); i.src = s.startsWith('data') ? s : 'data:image/svg+xml,' + encodeURIComponent(s); await i.decode(); return i; }, cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const [pc, P] = cv(N); P.drawImage(await load(painted), 0, 0); P.globalCompositeOperation = 'destination-in'; P.drawImage(await load(shape), 0, 0, N, N);
    { const D = P.getImageData(0, 0, N, N), q = D.data, to = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), s = [0, 0, 0]; let n = 0; for (let i = 0; i < q.length; i += 4) if (q[i + 3] > 250) { n++; for (let j = 0; j < 3; j++) s[j] += q[i + j]; } for (let i = 0; i < q.length; i += 4) for (let j = 0; j < 3; j++) q[i + j] = to[j] * .97 + (q[i + j] - s[j] / n) * calm; P.putImageData(D, 0, 0); }
    const [gc, G] = cv(N); G.drawImage(await load(glyph), 0, 0, N, N); const [out, O] = cv(OUT); O.imageSmoothingQuality = 'high';
    O.drawImage(await load(under), 0, 0, OUT, OUT); O.drawImage(pc, 0, 0, OUT, OUT); const bare = O.getImageData(0, 0, OUT, OUT).data, [hc, H] = cv(OUT); H.imageSmoothingQuality = 'high'; H.drawImage(gc, 0, 0, OUT, OUT); const g = H.getImageData(0, 0, OUT, OUT).data; O.drawImage(gc, 0, 0, OUT, OUT);
    const L = (r, g, b) => { const q = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * q(r) + .7152 * q(g) + .0722 * q(b); }, ki = L(...[1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16))), ks = [], sum = [0, 0, 0]; let n = 0;
    const [mc, M] = cv(OUT); M.drawImage(pc, 0, 0, OUT, OUT); const m = M.getImageData(0, 0, OUT, OUT).data;
    for (let y = 0; y < OUT; y++) for (let x = 0; x < OUT; x++) { const i = (y * OUT + x) * 4; if (m[i + 3] > 250) { n++; for (let k = 0; k < 3; k++) sum[k] += bare[i + k]; } let by = false; for (let v = -3; v <= 3 && !by; v++) for (let u = -3; u <= 3; u++) { const j = ((y + v) * OUT + x + u) * 4; if (g[j + 3] > 120) { by = true; break; } } if (by) { const l = L(bare[i], bare[i + 1], bare[i + 2]); ks.push((Math.max(l, ki) + .05) / (Math.min(l, ki) + .05)); } }
    ks.sort((a, b) => a - b); return { url: out.toDataURL('image/webp', .84), mean: '#' + sum.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join(''), low: ks[Math.floor(ks.length * .02)] };
  }, { painted, shape, under, glyph, N, OUT, ink: x.ink, c: x.c, k }); if (r.low >= 4.55) break; }
  const buf = Buffer.from(r.url.split(',')[1], 'base64'), name = id.codePointAt(0).toString(16); writeFileSync(new URL(name + '.webp', dir), buf);
  book[id] = { file: name, look: `${x.pig} ${x.seed}`, mean: r.mean, contrast: f(r.low), bytes: buf.length };
}
await b.close(); await vite.close();
writeFileSync(file, '{\n' + Object.keys(book).filter(hasTile).map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(book[k])}`).join(',\n') + '\n}\n');
const all = Object.values(book); console.log(ids.length, 'painted,', Math.round(all.reduce((s, x) => s + x.bytes, 0) / 1024), 'KB in all, weakest contrast', Math.min(...all.map(x => x.contrast)));
process.exit(0);
