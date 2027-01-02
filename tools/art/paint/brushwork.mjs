// Paints a picture stroke by stroke. The drawing from land.mjs is only the sketch: this lays it in with a wide brush,
// then goes back with smaller ones where there is something to say. Large forms stay loose and their pigment varies,
// edges turn soft or get lost where values are close, and only the places named in `focus` are finished with a fine brush.
// Runs inside the page (canvas), so the function must not use anything from outside.
/** o.cut: the image is a figure on nothing. Its colours are bled outward first, so that strokes at the edge are clean, and the original edge is cut again at the end.
 *  o.tint: [from the sky, from the ground, how much] soft colour caught from its place. A fourth number in `focus` is how much of the fine drawing is kept there. */
/** image: data URL. o: { w, h, seed, sizes, focus: [[x, y, r], ...], keep, vary, flat: angle of strokes where nothing else decides } */
export async function brushwork(image, o) {
  const { w, h } = o, im = new Image(); im.src = image; await im.decode();
  let a = (o.seed ?? 1) >>> 0; const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cv = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }, [out, O] = cv(), [src, Q] = cv();
  if (o.cut) { const [t1, A] = cv(); for (const b of [2, 5, 11, 24, 50]) { A.clearRect(0, 0, w, h); A.filter = `blur(${b}px)`; A.drawImage(im, 0, 0, w, h); A.filter = 'none'; for (let i = 0; i < 5; i++) A.drawImage(t1, 0, 0); Q.globalCompositeOperation = 'destination-over'; Q.drawImage(t1, 0, 0); } Q.fillStyle = '#6f7f86'; Q.fillRect(0, 0, w, h); Q.globalCompositeOperation = 'source-over'; }
  Q.drawImage(im, 0, 0, w, h);
  if (o.tint) { const [a0, b0, k] = o.tint, q = Q.createLinearGradient(w * .2, 0, w * .5, h); q.addColorStop(0, a0); q.addColorStop(.45, '#808080'); q.addColorStop(1, b0); Q.globalCompositeOperation = 'soft-light'; Q.globalAlpha = k; Q.fillStyle = q; Q.fillRect(0, 0, w, h); Q.globalAlpha = 1; Q.globalCompositeOperation = 'source-over'; }
  O.drawImage(src, 0, 0);
  const blurred = s => { const [, c] = cv(); c.filter = `blur(${s}px)`; c.drawImage(src, -2 * s, -2 * s, w + 4 * s, h + 4 * s); return c.getImageData(0, 0, w, h).data; };
  // which way the forms run: smoothed structure tensor on a coarse grid
  const G = 6, gw = Math.ceil(w / G), gh = Math.ceil(h / G), B = blurred(4), lum = (D, x, y) => { const i = (Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4; return .3 * D[i] + .59 * D[i + 1] + .11 * D[i + 2]; };
  let T = [0, 1, 2].map(() => new Float32Array(gw * gh)); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = i * G, y = j * G, gx = lum(B, x + 4, y) - lum(B, x - 4, y), gy = lum(B, x, y + 4) - lum(B, x, y - 4), k = j * gw + i; T[0][k] = gx * gx; T[1][k] = gy * gy; T[2][k] = gx * gy; }
  const box = (A, R) => { const H = new Float32Array(A.length), V = new Float32Array(A.length); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let s = 0, n = 0; for (let d = -R; d <= R; d++) if (i + d >= 0 && i + d < gw) { s += A[j * gw + i + d]; n++; } H[j * gw + i] = s / n; } for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let s = 0, n = 0; for (let d = -R; d <= R; d++) if (j + d >= 0 && j + d < gh) { s += H[(j + d) * gw + i]; n++; } V[j * gw + i] = s / n; } return V; };
  T = T.map(A => box(box(A, 2), 2)); const F0 = (o.flat ?? 0) * Math.PI / 180;
  const dir = (x, y) => { const k = Math.min(gh - 1, Math.max(0, Math.round(y / G))) * gw + Math.min(gw - 1, Math.max(0, Math.round(x / G))), A = T[0][k], C = T[1][k], D = T[2][k], e = 14; return .5 * Math.atan2(2 * D - e * Math.sin(2 * F0), A - C - e * Math.cos(2 * F0)) + Math.PI / 2; };
  const near = (x, y) => { let m = 0; for (const [fx, fy, fr] of o.focus ?? []) m = Math.max(m, 1 - Math.hypot(x - fx, y - fy) / fr); return Math.max(0, Math.min(1, m * 1.8)); };
  const sizes = o.sizes ?? [34, 17, 9, 5, 2.8], vary = o.vary ?? 1; O.lineCap = 'round'; O.lineJoin = 'round';
  for (let L = 0; L < sizes.length; L++) {
    const R = sizes[L], D = blurred(R * .42), cur = O.getImageData(0, 0, w, h).data, step = R * .95, list = [], tol = [0, 15, 17, 19, 15][L] ?? 15;
    const df = (x, y) => { const i = (y * w + x) * 4; return Math.abs(D[i] - cur[i]) + Math.abs(D[i + 1] - cur[i + 1]) + Math.abs(D[i + 2] - cur[i + 2]); };
    for (let cy = step / 2; cy < h + step; cy += step) for (let cx = step / 2; cx < w + step; cx += step) {
      const f = near(cx, cy); if (L === sizes.length - 1 && f < .12 && r() < .55) continue;
      let bx = 0, by = 0, bd = -1, sum = 0; for (let k = 0; k < 7; k++) { const x = Math.min(w - 1, Math.max(0, Math.round(cx + (r() - .5) * step * 1.2))), y = Math.min(h - 1, Math.max(0, Math.round(cy + (r() - .5) * step * 1.2))), d = L ? df(x, y) : 1; sum += d; if (d > bd) { bd = d; bx = x; by = y; } }
      if (L && sum / 7 < tol * (1.25 - .75 * f)) continue;
      const i = (by * w + bx) * 4, col = [D[i], D[i + 1], D[i + 2]], pts = [[bx, by]]; let x = bx, y = by, th = dir(x, y) + (r() < .5 ? Math.PI : 0), max = (L === 0 ? 5 : 7) + r() * 5;
      for (let k = 0; k < max; k++) { let t2 = dir(x, y); if (Math.cos(t2 - th) < 0) t2 += Math.PI; let dt = Math.atan2(Math.sin(t2 - th), Math.cos(t2 - th)); th += dt * .6; x += Math.cos(th) * R; y += Math.sin(th) * R; const X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= w || Y >= h) { pts.push([x, y]); break; } const q = (Y * w + X) * 4, e = Math.abs(D[q] - col[0]) + Math.abs(D[q + 1] - col[1]) + Math.abs(D[q + 2] - col[2]); if (k > 0 && e > (L ? 26 : 34) + 10 * (1 - f)) break; pts.push([x, y]); }
      if (pts.length < 2) pts.push([bx + Math.cos(th) * R * .6, by + Math.sin(th) * R * .6]); list.push([pts, col, r()]);
    }
    list.sort((p, q) => p[2] - q[2]);
    for (const [p, c] of list) {
      const n = Math.max(2, Math.min(11, Math.round(R * .62))), v = (r() - .5) * 13 * vary * (L > 2 ? .6 : 1), warm = (r() - .5) * 9 * vary * (L > 2 ? .5 : 1), N = p.length, nor = p.map((_, i) => { const A = p[Math.max(0, i - 1)], Z = p[Math.min(N - 1, i + 1)], l = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1; return [-(Z[1] - A[1]) / l, (Z[0] - A[0]) / l]; });
      for (let b = 0; b < n; b++) { const u = (b + .5) / n * 2 - 1, s = R * .92 * u, z = (r() - .5) * 11 * vary, t0 = r() * .5, t1 = r() * .8; O.strokeStyle = `rgba(${c[0] + v + z + warm},${c[1] + v + z},${c[2] + v + z - warm},${L ? .86 : .95})`; O.lineWidth = Math.max(1.1, 2.5 * R / n * (.8 + r() * .5)); O.beginPath();
        p.forEach(([x, y], i) => { let X = x + nor[i][0] * s, Y = y + nor[i][1] * s; if (!i) { X += (p[1][0] - x) * t0; Y += (p[1][1] - y) * t0; } else if (i === N - 1) { X -= (x - p[i - 1][0]) * t1; Y -= (y - p[i - 1][1]) * t1; } i ? O.lineTo(X, Y) : O.moveTo(X, Y); }); O.stroke(); }
    }
  }
  // the finest drawing comes back only at the focus, a breath of it elsewhere
  const [kc, K] = cv(); K.drawImage(src, 0, 0); K.globalCompositeOperation = 'destination-in'; const [mc, M] = cv(); M.fillStyle = `rgba(0,0,0,${o.keep ?? .16})`; M.fillRect(0, 0, w, h); for (const [x, y, q, a = .62] of o.focus ?? []) { const g = M.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(a > .8 ? .8 : .6, `rgba(0,0,0,${a * (a > .8 ? .95 : .75)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); M.fillStyle = g; M.fillRect(0, 0, w, h); } K.drawImage(mc, 0, 0); O.drawImage(kc, 0, 0);
  if (o.cut) { O.globalCompositeOperation = 'destination-in'; O.drawImage(im, 0, 0, w, h); }
  return out.toDataURL('image/png');
}
/** How figures are painted: two or three strokes to a fill, faces kept fine. k: pixels per page unit. Anything marked data-face in the drawing is a place to finish. */
export const figure = (k = 1, o = {}) => ({ cut: 1, sizes: [15, 8, 4.4, 2.4].map(v => v * k), vary: 1.7, keep: .2, flat: 62, seed: 5, tint: ['#a9c4e0', '#7f9a52', .5], ...o });
const faces = p => p.evaluate(() => [...document.querySelectorAll('[data-face]')].map(e => { const b = e.getBoundingClientRect(), g = +e.dataset.face || 1; return [b.x + b.width / 2, b.y + b.height / 2, Math.min(b.width, b.height) * .66 * g, .94]; }));
/** One figure on a transparent ground: html is what the page shows. */
export async function paintFigure(p, html, w, h, o) {
  await p.setViewportSize({ width: w, height: h }); await p.setContent(html); const focus = await faces(p), png = 'data:image/png;base64,' + (await p.screenshot({ omitBackground: true })).toString('base64');
  return p.evaluate(`(${brushwork})(${JSON.stringify(png)}, ${JSON.stringify({ w, h, ...o, focus: [...focus, ...(o.focus ?? [])] })})`);
}
/** Renders layers on an open browser page and returns one PNG data URL. layers: [{ svg, paint?: options }], drawn in order. */
export async function paintLayers(p, layers, W, H) {
  await p.setViewportSize({ width: W, height: H }); let under = '';
  const snap = async (body, clear) => { await p.setContent(`<body style="margin:0;background:transparent;overflow:hidden">${body}</body>`); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); return 'data:image/png;base64,' + (await p.screenshot({ omitBackground: clear })).toString('base64'); };
  for (const l of layers) {
    if (l.paint?.cut) { const cut = await paintFigure(p, `<body style="margin:0;background:transparent;overflow:hidden">${l.svg.replace('<svg ', '<svg style="display:block" ')}</body>`, W, H, l.paint); under = await snap(`<img src="${under}" style="position:absolute;left:0;top:0"><img src="${cut}" style="position:absolute;left:0;top:0">`, false); continue; }
    const img = under ? `<img src="${under}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px">` : '', s = `<div style="position:absolute;left:0;top:0">${l.svg.replace('<svg ', '<svg style="display:block" ')}</div>`; under = await snap(img + s, false); if (l.paint) under = await p.evaluate(`(${brushwork})(${JSON.stringify(under)}, ${JSON.stringify({ w: W, h: H, ...l.paint })})`); }
  return under;
}
