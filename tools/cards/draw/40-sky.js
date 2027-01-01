// helpers for sky cards
(() => {
  const { rng, lerp, line, poly } = window.Brush;
  // affine fit of a drawing made for one character onto the same part inside another
  const fit = (d, f) => poly(d, 5).map((p) => p.map(f));
  const stars = (K, seed, n, x0 = -60, x1 = 1090, y1 = 900) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = -50 + r() * y1, s = 1.6 + r() * 3.4; if (r() > 0.8) K.fill(`M${x},${y - s * 3} Q${x + s * 0.4},${y - s * 0.4} ${x + s * 2.4},${y} Q${x + s * 0.4},${y + s * 0.4} ${x},${y + s * 3} Q${x - s * 0.4},${y + s * 0.4} ${x - s * 2.4},${y} Q${x - s * 0.4},${y - s * 0.4} ${x},${y - s * 3}Z`, '#fdf1c8', { r: 0, a: 0.9 }); else K.circle(x, y, s, '#f4ecd0', 0.4 + r() * 0.5, 0); } };
  window.SkyKit = { fit, stars };
})();
