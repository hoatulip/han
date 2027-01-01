// Shape checks M1 to M3 on the figure layer alone. Runs in the page.
(() => {
  const { Kit, VIEW, poly } = window.Brush; window.Cards = {}; const N = 600; // measuring grid, 2 glyph units per pixel
  const raster = (fn) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); fn(x); const d = x.getImageData(0, 0, N, N).data, m = new Uint8Array(N * N); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0; return m; };
  const strokes = (g, ids, grow) => raster((x) => { const k = N / VIEW[2]; x.setTransform(k, 0, 0, k, -VIEW[0] * k, -VIEW[1] * k); x.lineJoin = x.lineCap = 'round'; x.lineWidth = grow * 2; for (const i of ids) { const p = new Path2D(g.strokes[i]); x.fill(p); if (grow) x.stroke(p); } });
  const label = (m, want = 1, min = 30) => { const l = new Int32Array(N * N); let n = 0; const size = [0]; for (let i = 0; i < m.length; i++) { if (m[i] !== want || l[i]) continue; const q = [i]; l[i] = ++n; let s = 0; while (q.length) { const j = q.pop(); s++; const x = j % N, y = (j / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && m[k] === want && !l[k]) { l[k] = n; q.push(k); } } } size.push(s); } return { l, big: size.map((s, i) => (i && s >= min ? i : 0)).filter(Boolean) }; };
  window.measure = (g, figCanvas) => {
    const all = g.strokes.map((_, i) => i), T = strokes(g, all, 0), W = strokes(g, all, 24), F = raster((x) => x.drawImage(figCanvas, 0, 0, N, N));
    let t = 0, tc = 0, f = 0, sp = 0; for (let i = 0; i < T.length; i++) { t += T[i]; tc += T[i] & F[i]; f += F[i]; sp += F[i] & (1 - W[i]); }
    const per = all.map((i) => { const s = strokes(g, [i], 0); let a = 0, b = 0; for (let j = 0; j < s.length; j++) { a += s[j]; b += s[j] & F[j]; } return b / a; });
    const A = label(T), B = label(F), ho = label(T, 0, 120).big.length - 1, hf = label(F, 0, 120).big.length - 1;
    const map = {}; let merged = false; const seen = {}; for (let i = 0; i < T.length; i++) if (T[i] && F[i]) { (map[A.l[i]] ||= new Set()).add(B.l[i]); (seen[B.l[i]] ||= new Set()).add(A.l[i]); }
    const main = new Set(Object.values(map).flatMap((s) => [...s].filter((v) => B.big.includes(v)))); merged = Object.values(seen).some((s) => s.size > 1);
    const broken = Object.values(map).some((s) => [...s].filter((v) => B.big.includes(v)).length > 1); const loose = B.big.filter((v) => !main.has(v)).length;
    const r = { m1: tc / t, minStroke: Math.min(...per), m2: sp / f, m3: !merged && !broken && loose === 0 && ho === hf, parts: [A.big.length, B.big.length], holes: [ho, hf], merged, broken, loose };
    r.ok = r.m1 >= 0.95 && r.m2 <= 0.3 && r.m3; r.line = `${r.ok ? 'PASS' : 'FAIL'} M1 ${(r.m1 * 100).toFixed(1)} (worst stroke ${(r.minStroke * 100).toFixed(0)}) M2 ${(r.m2 * 100).toFixed(1)} M3 ${r.m3} parts ${r.parts} holes ${r.holes}${merged ? ' MERGED' : ''}${broken ? ' BROKEN' : ''}${loose ? ' LOOSE' + loose : ''}`; return r;
  };
  window.paintCard = (c, g, px) => { const K = new Kit(g, px); if (!window.Draw[c]) throw new Error('no drawing for ' + c); window.Draw[c](K); const m = window.measure(g, K.fig.canvas); const card = K.canvas(); K.stamp(K.bg, card); K.stamp(K.fig, card); K.finish(card); window.Cards[c] = { K, g, card: card.canvas, m }; return m; };
  // figure layer on white with the true outline drawn over it, for checking
  window.figView = (c) => { const { K, g } = window.Cards[c], x = K.canvas(); x.fillStyle = '#fff'; x.fillRect(...VIEW.slice(0, 2), VIEW[2], VIEW[2]); K.stamp(K.fig, x); x.strokeStyle = '#f0f'; x.lineWidth = 3; g.strokes.forEach((d) => x.stroke(new Path2D(d))); return x.canvas; };
})();
