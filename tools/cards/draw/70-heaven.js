// 日 月 明 : lights that light something. The sun over a sea of cloud, the moon over a lake, both over one water.
(() => {
  const { rng, fbm, clamp, mix, ramp, css } = window.Brush; const { fit, stars } = window.SkyKit; const ID = (q) => q;
  const squircle = (x, y, a, b, n) => [Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * 6.28318, c = Math.cos(t), s = Math.sin(t); return [x + a * Math.sign(c) * Math.abs(c) ** (2 / n), y + b * Math.sign(s) * Math.abs(s) ** (2 / n)]; })];
  const map = (ps, f) => ps.map((p) => p.map(f));
  /** light that breaks on water: short level strokes, never a pillar */
  const glitter = (K, x, y0, y1, w0, w1, cols, n, seed, a = 0.8) => { const r = rng(seed); for (let k = 0; k < n; k++) { const t = r() ** 0.8, y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t, X = x + (r() + r() - 1) * w, l = (12 + 34 * r()) * (0.4 + t), h = 1.4 + 3.2 * t; K.fill(`M${X - l},${y} Q${X - l * 0.2},${y - h * 1.5} ${X + l * 0.3},${y - h * 0.6} Q${X + l * 0.7},${y - h * 0.3} ${X + l},${y} Q${X},${y + h * 1.7} ${X - l},${y}Z`, cols[Math.floor(r() * cols.length)], { a, r: 0 }); } };
  // a sun that still has its strokes: the head of 1 and the start of 2 meet at a notch, 2 turns a shoulder, and both feet stand below 4
  const RIM = [window.Brush.catmull([[238, 236], [256, 196], [296, 184], [334, 204], [356, 218], [440, 200], [540, 172], [634, 146], [704, 166], [764, 216], [760, 290], [774, 420], [778, 560], [772, 700], [764, 800], [738, 872], [694, 896], [654, 874], [620, 826], [560, 806], [460, 814], [374, 822], [344, 840], [306, 868], [264, 838], [238, 760], [226, 640], [222, 500], [228, 360], [238, 236]], 6)];
  const FACE = [window.Brush.catmull([[368, 320], [392, 282], [480, 262], [580, 240], [634, 252], [654, 312], [660, 460], [656, 620], [638, 700], [590, 720], [480, 742], [400, 752], [368, 716], [360, 620], [359, 460], [368, 320]], 6)];
  const BAND = 'M322,498 C338,480 352,486 366,474 C384,462 400,472 418,462 C440,446 466,458 486,446 C510,432 536,440 552,446 C574,444 600,456 614,466 C604,482 584,488 566,490 C540,500 516,496 492,504 C462,514 440,508 414,518 C386,526 350,524 332,516 C322,512 318,504 322,498 Z';

  const sun = (K, f = ID, k = 1, reach = () => 1, HOLE = FACE, lift = 0, bar = 1) => {
    const C = f([507, 516]);
    // the burning face, deep enough that the rim stays the brightest thing
    K.on(K.fl, () => {
      const r = rng(4), edge = (a) => { const c = Math.cos(a), q = Math.sin(a); return [507 + 236 * Math.sign(c) * Math.abs(c) ** 0.56, 508 + 340 * Math.sign(q) * Math.abs(q) ** 0.56]; };
      const out = (a, v, w = 0) => { const e = edge(a), d = Math.hypot(e[0] - 507, e[1] - 508), u = [(e[0] - 507) / d, (e[1] - 508) / d]; return f([e[0] + u[0] * v - u[1] * w, e[1] + u[1] * v + u[0] * w]); };
      const soft = (px, fn) => { const l = K.canvas(); K.on(l, (c) => { c.filter = `blur(${Math.max(1, Math.round(px * k * K.k))}px)`; fn(c); }); K.stamp(l); };
      // the air around the sun glows first
      soft(26, (c) => { c.fillStyle = css('#cf5530', 0.95); K.trace(map(squircle(506, 514, 300 * (0.5 + 0.5 * reach(0)) + 10, 402, 3), f)); c.fill(); });
      // beams of light, long and short by turns, lost in the air
      soft(4, (c) => { const N = 24; for (let i = 0; i < N; i++) { const a = ((i + 0.25 * (r() - 0.5)) / N) * 6.28318, L = [360, 130, 230, 130][i % 4] * (0.9 + 0.25 * r()) * reach(a), w = [40, 24, 32, 24][i % 4], e0 = out(a, 0), e1 = out(a, L); c.fillStyle = K.grad(e0[0], e0[1], e1[0], e1[1], [0, '#dc602e', 1], [0.45, '#d85a34', 0.8], [1, '#d0563c', 0]); K.trace([[out(a, -40, -w), out(a, L * 0.3, -w * 0.8), out(a, L * 0.7, -w * 0.3), out(a, L, 0), out(a, L * 0.7, w * 0.3), out(a, L * 0.3, w * 0.8), out(a, -40, w)]]); c.fill(); } });
      // dry strokes of the same fire inside the beams
      for (let i = 0; i < 70; i++) { const a = r() * 6.28318, L = (60 + 120 * r()) * reach(a); K.pull(Array.from({ length: 10 }, (_, j) => out(a, -16 + (L * j) / 9, 10 * (j / 9) ** 2)), (t) => 7 * k * (1 - t) ** 0.7 + 0.3, ['#e0662f', '#c94c2c'][i % 2], { a: 0.5, dry: 0.3, seed: i, n: 7 }); }
      K.form(() => K.fill(map(HOLE, f).map((p) => p.map(([x, y]) => [C[0] + (x - C[0]) * 1.1, C[1] + (y - C[1]) * 1.06])), '#000', { r: 2 }), (c) => { c.fillStyle = K.radial(C[0], C[1], 300 * k, [0, '#e97233'], [0.5, '#d9582b'], [1, '#c44529']); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([330, 220]), ...f([690, 760])], n: 460 * k, len: 80 * k, w: 9 * k, dir: (x, y) => Math.atan2(y - C[1], x - C[0]) + 1.5 + fbm(x / 60, y / 60, 2), col: (x, y) => { const v = fbm(x / (50 * k), y / (50 * k), 3); return v > 0.2 ? '#e56f33' : v < -0.25 ? '#c94b2a' : null; }, a: 0.5, seed: 12 }); });
    });
    const m = K.canvas(); K.on(m, (c) => { K.fill(map(RIM, f), '#000', { r: 6 * k, wl: 60 }); c.globalCompositeOperation = 'destination-out'; K.fill(map(HOLE, f), '#000', { r: 5 * k, wl: 50 }); c.globalCompositeOperation = 'source-over'; }); const R = K.relief(m);
    const glow = ramp([0, '#ffd362'], [0.3, '#ffda6e'], [0.55, '#ffe180'], [0.8, '#ffeaa4'], [1, '#fff8d4']);
    K.on(K.fig, () => {
      K.form(() => K.stamp(m), (c) => { c.fillStyle = css('#ffdf80'); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([220, 130]), ...f([800, 920])], n: Math.round(3400 * k), len: 90 * k, w: 9 * k + 1, dir: (x, y) => { const q = [(x - C[0]) / 260, (y - C[1]) / 372]; return Math.atan2(q[1], q[0]) + 1.57 + 0.3 * fbm(x / 60, y / 60, 3); }, col: (x, y) => { const q = R(x, y); return q.d ? glow(clamp(0.14 + 0.5 * clamp(q.d / (46 * k)) + 0.75 * fbm(x / (60 * k), y / (60 * k), 5))) : null; }, a: 0.5, dry: 0.2, seed: 4 }); });
      K.form(() => K.fill(fit(BAND, ([x, y]) => f([330 + (x - 330) * bar, y - lift])), '#000', { r: 2 }), (p) => { p.fillStyle = css('#ffedb4'); p.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([310, 420]), ...f([620, 540])], n: Math.round(260 * k), len: 70 * k, w: 6 * k, dir: () => -0.14, col: (x, y) => { const v = (y - f([0, 500 - ((x - C[0]) / k) * 0.12 - lift])[1]) / (30 * k); return v > 0.3 ? '#ffd27c' : '#fffbe8'; }, a: 0.6, seed: 8 }); });
    });
  };

  const CRES = 'M384,158 C400,130 470,116 540,92 C590,66 650,52 704,86 C784,150 832,290 838,450 C840,620 800,770 738,858 C712,898 690,922 666,914 C640,900 622,862 590,828 C566,804 540,794 520,782 C520,770 536,770 552,776 C590,790 620,800 636,786 C652,768 652,640 652,520 C656,400 656,260 644,170 C640,142 626,132 596,134 C530,146 470,164 416,172 C396,174 378,172 384,158 Z';
  const moon = (K, ids, f = ID, k = 1, sky = '#37488e') => {
    // the dark part of the disc, seen only beside the lit limb, gone long before the mist
    K.on(K.fl, () => K.form(() => K.circle(...f([470, 474]), 340 * k, '#000', 1, 0), (c) => { const a = f([770, 0])[0], b = f([455, 0])[0]; c.fillStyle = K.grad(a, 0, b, 0, [0, sky, 0.95], [0.5, sky, 0.5], [1, sky, 0]); c.fillRect(-100, -100, 1300, 1300); c.globalCompositeOperation = 'destination-out'; c.fillStyle = K.grad(0, f([0, 640])[1], 0, f([0, 790])[1], [0, '#000000', 0], [1, '#000000', 1]); c.fillRect(-100, -100, 1300, 1300); c.globalCompositeOperation = 'source-over'; }));
    // mist rising off the water: wide at the foot, thinning, torn into threads
    const mist = K.limb(ids[0], { grow: 7, a: 10, b: 40, tb: 0.6, bendB: 8, w: (t, s) => 1 + 0.16 * Math.sin(t * 15 + s * 2) });
    K.on(K.fl, () => { for (const [t0, t1, s, e, w] of [[0.1, 0.55, 1, 26, 9], [0.3, 0.82, -1, 30, 11], [0.55, 1, 1, 26, 12], [0.62, 1.02, -1, 22, 9]]) K.pull(Array.from({ length: 40 }, (_, j) => K.at(ids[0], t0 + ((t1 - t0) * j) / 39, s, e * (0.5 + 0.5 * Math.sin(j / 9)))), (t) => w * k * Math.sin(Math.PI * t), '#4a5a9c', { a: 0.5, dry: 0.5, seed: e, n: 12 }); });
    K.on(K.fig, () => {
      const bx = (d, p = 20) => { const X = d[0].map((q) => q[0]), Y = d[0].map((q) => q[1]); return [Math.min(...X) - p, Math.min(...Y) - p, Math.max(...X) + p, Math.max(...Y) + p]; };
      K.form(() => K.fill(mist, '#000', { r: 6, wl: 40 }), (c) => { c.fillStyle = css('#a8b9e6'); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: bx(mist), n: 1300, len: 120 * k, w: 9 * k + 1, dir: (x, y) => K.near(ids[0], x, y).ang + 0.25 * Math.sin(y / 46), col: (x, y) => { const q = K.near(ids[0], x, y), v = 0.75 * fbm(q.s * 1.2, q.t * 9, 2) - q.s * 0.2; return v > 0.16 ? '#dbe5f8' : v < -0.22 ? '#8596cf' : '#a8b9e6'; }, a: 0.6, dry: 0.4, seed: 5 }); });
      [2, 3].forEach((j) => { const i = ids[j], n = 30, up = [], dn = []; for (let q = 0; q <= n; q++) { const u = q / n, t = -0.08 + 1.17 * u, e = Math.min(1, Math.sin(Math.PI * clamp(0.1 + 0.88 * u)) ** 0.6 * 1.1), p = K.at(i, t, 0); up.push([p[0], p[1] - (34 * k + (q % 5 < 3 ? 6 : 0) * k) * e]); dn.unshift([p[0], p[1] + 33 * k * e]); } const d = [up.concat(dn)];
        K.form(() => K.fill(d, '#000', { r: 2 }), (c) => { c.fillStyle = css('#c4d0ee'); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: bx(d), n: 220, len: 90 * k, w: 6 * k + 1, dir: () => -0.12, col: (x, y) => (K.near(i, x, y).s > 0 ? '#eef3fc' : '#9fb0e0'), a: 0.6, dry: 0.3, seed: j }); }); });
      const cm = K.canvas(); K.on(cm, () => { K.fill(fit(CRES, f), '#000', { r: 3, wl: 60 }); K.S(ids[1], '#000', 1); }); const R = K.relief(cm); const x0 = f([640, 0])[0], x1 = f([820, 0])[0];
      K.form(() => K.stamp(cm), (c) => { c.fillStyle = css('#fbeec2'); c.fillRect(-100, -100, 1300, 1300);
        const pale = ramp([0, '#c9bd9c'], [0.25, '#e6d6a6'], [0.55, '#faedc0'], [1, '#fffdf0']);
        K.dabs({ box: [...f([370, 50]), ...f([850, 930])], n: 2600 * k, len: 60 * k, w: 10 * k + 1, dir: (x, y) => Math.atan2(y - f([0, 480])[1], x - f([420, 0])[0]) + 1.57, col: (x, y) => { const q = R(x, y); if (!q.d) return null; const u = (x - x0) / (x1 - x0); return pale(clamp(0.22 + 0.75 * clamp(u) + 0.3 * fbm(x / (90 * k), y / (90 * k), 7) + (u < -0.1 ? 0.35 : 0))); }, a: 0.5, dry: 0.15, seed: 6 });
        for (const [x, y, w, h] of [[738, 330, 44, 60], [770, 470, 24, 40], [720, 560, 40, 46], [742, 690, 26, 40]]) { const q = f([x, y]); c.save(); c.filter = `blur(${Math.round(7 * k * K.k)}px)`; K.fill([Array.from({ length: 30 }, (_, n) => [q[0] + w * k * Math.cos(n / 4.77), q[1] + h * k * Math.sin(n / 4.77)])], '#dccb9c', { a: 0.55, r: 10, wl: 30 }); c.restore(); } });
    });
  };
  window.Heaven = { sun, moon, glitter };

  window.Draw.日 = async (K) => {
    const L = window.Art.land, warm = ['#6f4774', '#a95a78', '#e58a70', '#ffd69a'];
    K.sky([[0, '#16406c'], [0.3, '#22597f'], [0.58, '#5a5480'], [0.8, '#8f4a66'], [1, '#c96a58']]);
    K.on(K.bg, () => { K.glow(507, 540, 640, '#c4563c', 0.5); K.glow(507, 700, 460, '#c95a38', 0.3); });
    await K.svg(K.bg, L.stars(3, 16, -50, 1080, -50, 150, '#fdf2cf', 1) + L.paint(L.streaks(4, 4, -60, 140, 260, 160, '#3f6c92', 0.7) + L.streaks(8, 4, 850, 180, 260, 200, '#3f6c92', 0.7)) + L.paint(L.peak(110, 1080, 200, 250, '#4d3f70', 5, { dark: '#3a3062', cuts: 12, end: 0.4 }) + L.peak(930, 1080, 230, 300, '#4d3f70', 9, { dark: '#3a3062', cuts: 12, end: 0.4 }))
      + L.paint(L.cumulus(70, 1130, 620, 250, 12, ['#5c3f70', '#8e4f76', '#cf7670', '#f6b488'], { n: 34, size: 1.1 }) + L.cumulus(980, 1130, 620, 250, 31, ['#5c3f70', '#8e4f76', '#cf7670', '#f6b488'], { n: 34, size: 1.1 })));
    K.on(K.bg, () => { K.glow(507, 1000, 420, '#ffb35c', 0.4); });
    sun(K);
    await K.svg(K.bg, L.paint(L.cumulus(510, 1150, 900, 190, 44, warm, { n: 34, size: 1.15 })) + [[196, 250, 1.4], [150, 286, 1.1], [232, 300, 0.9], [872, 420, 1.2], [914, 452, 0.9]].map(([x, y, s]) => L.bird(x, y, s, '#12284a')).join(''));
  };

  window.Draw.月 = async (K) => {
    const L = window.Art.land;
    K.sky([[0, '#101a44'], [0.45, '#1b2a60'], [0.78, '#2e4280'], [0.875, '#4a5f9a'], [0.88, '#1d2e62'], [1, '#152250']]);
    K.on(K.bg, () => { stars(K, 5, 90, -60, 1090, 800); K.glow(700, 480, 560, '#5b70ba', 0.5); });
    await K.svg(K.bg, L.paint(L.streaks(12, 4, 820, 560, 260, 200, '#3a4d8c', 0.7) + L.streaks(5, 3, -60, 300, 240, 160, '#33457f', 0.7)) + L.paint(L.range(7, 946, 70, '#253569', { x0: -200, x1: 1300, foot: 20, end: 1 })) + `<rect x="-80" y="950" width="1240" height="160" fill="#1a2a5e"/>` + L.edge(L.pines(3, [[-36, 956, 110], [4, 956, 150], [44, 956, 96], [962, 956, 100], [1004, 956, 160], [1052, 956, 120], [926, 956, 64]], '#101b42', '#26386c')));
    K.on(K.bg, () => { K.hill([[-80, 952], [90, 950], [180, 956], [260, 966], [300, 972], [-80, 990]], '#101b42', '#0d1738', { y0: 940, y1: 1000, seed: 3, r: 2 }); K.hill([[900, 966], [960, 952], [1120, 948]], '#101b42', '#0d1738', { y0: 940, y1: 1000, seed: 4, r: 2 }); glitter(K, 690, 972, 1085, 60, 190, ['#f3e6b8', '#c9cfe6', '#8fa0d4'], 70, 5, 0.75); K.glow(150, 965, 190, '#8ea3dc', 0.4); glitter(K, 250, 976, 1085, 200, 300, ['#3b4f8e', '#4f64a4'], 60, 9, 0.6); });
    moon(K, [0, 1, 2, 3]);
    await K.svg(K.bg, L.edge(L.grass(51, 50, -70, 200, 1085, 1100, 120, ['#0b1434', '#142049']) + L.grass(52, 40, 900, 1100, 1085, 1100, 110, ['#0b1434', '#142049'], -0.35)));
  };

  window.Draw.明 = async (K) => {
    const A = window.Art, L = A.land, fs = ([x, y]) => [141 + (x - 265) * 0.598, 153 + (y - 160) * 0.677], fm = ([x, y]) => [588 + (x - 388) * 0.814, 95 + (y - 76) * 0.982];
    K.sky([[0, '#18285a'], [0.5, '#2b3a74'], [0.86, '#5b5688'], [1, '#5b5688']]);
    K.on(K.bg, () => { const c = K.c, g = c.createLinearGradient(-60, 0, 620, 160); [['#7a3a50', 0.95, 0], ['#6d3c5c', 0.8, 0.35], ['#46406f', 0.35, 0.7], ['#2c3f78', 0, 1]].forEach(([q, a, o]) => g.addColorStop(o, css(q, a))); c.fillStyle = g; c.fillRect(-100, -100, 1300, 1300); stars(K, 9, 46, 480, 1090, 700); K.glow(290, 440, 420, '#c9583a', 0.5); K.glow(820, 480, 460, '#5b70ba', 0.45); });
    await K.svg(K.bg, L.paint(L.cumulus(70, 965, 460, 190, 12, ['#57406f', '#8e4f76', '#cf7670', '#f9bd8c'], { n: 30, size: 1.1 }) + L.cumulus(1010, 965, 420, 180, 31, ['#2f3f7c', '#4a5b9a', '#7c8cc4', '#c6d2f0'], { n: 30, size: 1.1 }) + L.cumulus(520, 968, 300, 50, 17, ['#4a4580', '#6f5f94', '#b98aa4', '#f3cfae'], { n: 18, size: 1.5 })) + `<linearGradient id="sea" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7d4560"/><stop offset=".42" stop-color="#4f4674"/><stop offset="1" stop-color="#1f2f68"/></linearGradient><rect x="-80" y="956" width="1240" height="160" fill="url(#sea)"/>`);
    K.on(K.bg, () => { glitter(K, 360, 966, 1088, 130, 300, ['#ffd48a', '#f6a25e', '#ffe9b8'], 90, 5, 0.85); glitter(K, 720, 966, 1088, 120, 260, ['#dfe6f8', '#aebde8', '#fbf1cc'], 90, 9, 0.8); K.glow(545, 1010, 190, '#ffeccb', 0.45); });
    sun(K, fs, 0.63, (a) => (Math.cos(a) > 0.15 ? 0.3 : 0.9), FACE.map((p) => p.map(([x, y]) => [360 + (x - 360) * 0.88, 252 + (y - 252) * 0.93])), -12, 0.88); moon(K, [4, 5, 6, 7], fm, 0.9);
    // the two lights meet on one small boat
    await K.svg(K.bg, A.form('492,1030 520,1040 570,1040 604,1026 590,1052 510,1054', '#5a3029', { dark: '#341c2a', sh: [-3, -6], ln: 0 }) + A.line('548,1034 550,972', '#3a2030', 4) + A.form('554,972 596,1018 554,1022', '#fff3d4', { dark: '#c8cdea', sh: [-8, 0], ln: 0 }) + A.form('546,980 516,1020 546,1022', '#ffd9a0', { dark: '#f0a86a', sh: [-4, 0], ln: 0 }) + A.shape('520,1026 522,1010 532,1010 536,1028', '#c23f2e') + A.shape('522,1008 522,998 532,998 533,1008', '#2b2a3a'));
  };
})();
