// 日 月 明 : lights that light something. The sun sinking into cloud, the moon over a lake, both over one water.
(() => {
  const { rng, fbm, clamp, mix, ramp, css, catmull } = window.Brush; const { fit, stars } = window.SkyKit; const ID = (q) => q;
  const map = (ps, f) => ps.map((p) => p.map(f));
  const bx = (d, p = 20) => { const X = d[0].map((q) => q[0]), Y = d[0].map((q) => q[1]); return [Math.min(...X) - p, Math.min(...Y) - p, Math.max(...X) + p, Math.max(...Y) + p]; };
  const soft = (K, to, px, fn) => { const l = K.canvas(); K.on(l, (c) => { c.filter = `blur(${Math.max(1, Math.round(px * K.k))}px)`; fn(c); }); K.stamp(l, to); };
  /** light that breaks on water: short level strokes, never a pillar */
  const glitter = (K, x, y0, y1, w0, w1, cols, n, seed, a = 0.8) => { const r = rng(seed); for (let k = 0; k < n; k++) { const t = r() ** 0.8, y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t, X = x + (r() + r() - 1) * w, l = (12 + 34 * r()) * (0.4 + t), h = 1.4 + 3.2 * t; K.fill(`M${X - l},${y} Q${X - l * 0.2},${y - h * 1.5} ${X + l * 0.3},${y - h * 0.6} Q${X + l * 0.7},${y - h * 0.3} ${X + l},${y} Q${X},${y + h * 1.7} ${X - l},${y}Z`, cols[Math.floor(r() * cols.length)], { a, r: 0 }); } };
  // The sun is a bright round ball low in haze. Its darker burning limb carries strokes 1, 2 and 4: a joint at the top left, a shoulder at the top right, two feet below 4.
  const RIM = [catmull([[232, 262], [250, 212], [290, 190], [330, 202], [358, 212], [440, 186], [540, 158], [634, 144], [712, 168], [766, 226], [774, 300], [786, 420], [788, 560], [780, 700], [764, 800], [736, 872], [694, 896], [654, 876], [618, 834], [560, 820], [460, 826], [380, 832], [346, 850], [306, 872], [264, 842], [236, 760], [220, 640], [214, 500], [220, 360], [232, 262]], 6)];
  const FACE = [catmull([[366, 330], [396, 284], [480, 260], [570, 244], [624, 258], [650, 320], [662, 460], [656, 610], [630, 694], [580, 722], [480, 742], [410, 748], [370, 706], [358, 610], [357, 460], [366, 330]], 6)];
  const BAND = 'M296,512 C322,500 340,482 366,478 C388,474 402,456 430,450 C456,446 470,454 488,448 C512,436 540,438 560,448 C584,456 606,456 634,464 C616,480 590,484 562,492 C530,500 500,504 462,510 C420,520 380,524 346,522 C326,520 308,518 296,512 Z';
  const sun = (K, ids, f = ID, k = 1, { face = FACE, lift = 0, bar = 1, rim = RIM, c0 = [507, 526], R = 462 } = {}) => {
    const C = f(c0), rr = R * k, r = rng(4);
    K.on(K.bg, () => { K.glow(C[0], C[1], rr * 1.75, '#ffb26a', 0.75); });
    // the ball of light itself, truly round, its edge lost in haze
    soft(K, K.fl, 9 * k, (c) => { c.fillStyle = K.radial(C[0], C[1], rr, [0, '#fffdea'], [0.5, '#fff3c0'], [0.85, '#ffe09a'], [1, '#ffd083']); c.beginPath(); c.arc(C[0], C[1], rr, 0, 7); c.fill(); });
    // light turning slowly inside the ball, like breath
    K.on(K.fl, () => { for (let i = 0; i < 46; i++) { const q = (0.24 + 0.72 * Math.sqrt(r())) * rr, a = r() * 6.283, L = 0.5 + 0.9 * r(); K.pull(Array.from({ length: 26 }, (_, j) => { const u = j / 25, v = a + L * u, e = q * (1 + 0.06 * Math.sin(u * 3 + i)); return [C[0] + e * Math.cos(v), C[1] + e * Math.sin(v)]; }), (t) => 15 * k * Math.sin(Math.PI * t) ** 0.8, i % 3 ? '#fff8da' : '#ffd88c', { a: 0.3, dry: 0.5, seed: i, n: 12 }); } });
    const m = K.canvas(); K.on(m, (c) => { K.fill(map(rim, f), '#000', { r: 5 * k, wl: 60 }); c.globalCompositeOperation = 'destination-out'; K.fill(map(face, f), '#000', { r: 5 * k, wl: 50 }); c.globalCompositeOperation = 'source-over'; }); const E = K.relief(m), flow = K.flow(ids);
    K.on(K.fig, () => {
      // the limb burns: deep where it turns away from us, orange where it meets the bright face
      K.form(() => K.stamp(m), (c) => { c.fillStyle = css('#c23a22'); c.fillRect(-100, -100, 1300, 1300);
        // heat, not grain: broad soft washes that run from gold-red to deep red, then a few tongues of flame rising inside
        const heat = ramp([0, '#a3271f'], [0.28, '#bf3420'], [0.52, '#da4f23'], [0.76, '#ef7a2c'], [1, '#ffae4a']);
        const norm = (x, y) => (Math.abs((x - f([507, 0])[0]) / (274 * k)) ** 4 + Math.abs((y - f([0, 512])[1]) / (f([0, 372])[1] - f([0, 0])[1])) ** 4) ** 0.25;
        const v = (x, y) => clamp(0.1 + (1.02 - norm(x, y)) * 1.7 + 0.62 * fbm(x / (150 * k), (y + 0.4 * x) / (190 * k), 5) + 0.12 * clamp((y - f([0, 500])[1]) / (380 * k)));
        soft(K, c, 11 * k, () => K.dabs({ box: [...f([180, 110]), ...f([820, 930])], n: Math.round(1300 * k + 500), len: 70 * k, w: 24 * k + 2, dir: (x, y) => flow(x, y).ang, col: (x, y) => heat(v(x, y)), a: 0.8, dry: 0, seed: 4 }));
        // short licks of the brush over the heat, never long enough to become grain
        K.dabs({ box: [...f([180, 110]), ...f([820, 930])], n: Math.round(2300 * k + 500), len: 44 * k, w: 9 * k + 1, dir: (x, y) => flow(x, y).ang + 0.9 * fbm(x / (60 * k), y / (60 * k), 8), col: (x, y) => { const e = E(x, y); return !e.d ? null : heat(Math.min(clamp(v(x, y) + 0.3 * fbm(x / (36 * k), y / (36 * k), 2) + 0.06), 0.14 + 0.86 * clamp((e.d - 9 * k - 4) / (30 * k)))); }, a: 0.42, dry: 0.2, seed: 14 }); });
      // stroke 3: a real bank of evening cloud drifting across the face
      K.form(() => K.fill(fit(BAND, ([x, y]) => f([330 + (x - 330) * bar, y - lift])), '#000', { r: 2 }), (p) => { p.fillStyle = css('#7b4f86'); p.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([290, 410]), ...f([640, 540])], n: Math.round(200 * k + 60), len: 110 * k, w: 8 * k + 1, dir: () => -0.13, col: (x, y) => { const v = (y - f([0, 490 - ((x - C[0]) / k) * 0.12 - lift])[1]) / (30 * k) + 0.5 * fbm(x / (40 * k), y / (30 * k), 2); return v > 0.15 ? '#5d3a72' : v < -0.3 ? '#a8688e' : '#7b4f86'; }, a: 0.6, dry: 0.2, seed: 8 }); });
    });
    soft(K, K.fl, 13 * k, (c) => { if (k > 0.9) for (const [x, y, w, h] of [[266, 330, 36, 70], [764, 650, 36, 80]]) { const p = f([x, y]); c.fillStyle = css('#f0803a', 0.75); c.beginPath(); c.ellipse(p[0], p[1], w * k, h * k, 0, 0, 7); c.fill(); } });
    // its wisps run on to the left, over the sky
    K.on(K.fl, () => { for (const [x0, x1, y, w] of [[60, 330, 524, 9], [130, 340, 502, 6], [20, 250, 546, 5]]) K.pull(Array.from({ length: 30 }, (_, j) => f([x0 + ((x1 - x0) * j) / 29, y - lift + 7 * Math.sin(j / 7)])), (t) => w * k * Math.sin(Math.PI * t) ** 0.8, '#9a6290', { a: 0.5, dry: 0.3, seed: y, n: 9 }); });
  };

  const CRES = 'M384,158 C400,130 470,116 540,92 C590,66 650,52 704,86 C784,150 832,290 838,450 C840,620 800,770 738,858 C712,898 690,922 666,914 C640,900 622,862 590,828 C566,804 540,794 520,782 C520,770 536,770 552,776 C590,790 620,800 636,786 C652,768 652,640 652,520 C656,400 656,260 644,170 C640,142 626,132 596,134 C530,146 470,164 416,172 C396,174 378,172 384,158 Z';
  /** a thin cloud drifting along stroke i: uneven crest, long soft ends */
  const drift = (K, i, k, hump) => { const n = 60, up = [], dn = []; for (let q = 0; q <= n; q++) { const u = q / n, t = -0.1 + 1.24 * u, e = Math.sin(Math.PI * clamp(0.02 + 0.97 * u)) ** 0.55, p = K.at(i, t, 0), h = 27 + 9 * Math.exp(-(((u - hump) / 0.16) ** 2)) + 4 * Math.exp(-(((u - hump + 0.34) / 0.1) ** 2)); up.push([p[0], p[1] - h * k * e]); dn.unshift([p[0], p[1] + (28 + 3 * Math.sin(u * 7)) * k * e]); } return [up.concat(dn)]; };
  const moon = (K, ids, f = ID, k = 1, sky = '#42549c', trail = true) => {
    // one ball: the lit crescent, the dim body, and stroke 1 as the faint far edge that thins into mist. The dim fill has no edge of its own.
    const edge = K.limb(ids[0], { grow: 7, a: 8, b: 44, tb: 0.6, bendB: 10 });
    soft(K, K.fl, 16 * k, (c) => { c.fillStyle = K.grad(0, f([0, 90])[1], 0, f([0, 760])[1], [0, sky, 0.95], [0.6, sky, 0.7], [1, sky, 0]); K.trace([[...Array.from({ length: 30 }, (_, j) => K.at(ids[0], (j / 29) * 0.8, -1)), ...map([[[520, 760], [660, 720], [700, 460], [660, 140], [520, 120]]], f)[0]]]); c.fill(); });
    K.on(K.fl, () => { for (const [t0, t1, s, e, w] of [[0.5, 1.02, 1, 20, 12], [0.62, 1.05, -1, 20, 13], [0.72, 1.06, 1, 46, 9]]) K.pull(Array.from({ length: 40 }, (_, j) => K.at(ids[0], t0 + ((t1 - t0) * j) / 39, s, e * (0.4 + (0.6 * j) / 39))), (t) => w * k * Math.sin(Math.PI * t), '#6373b4', { a: 0.35, dry: 0.25, seed: e, n: 14 });
      // the clouds trail off to the left, past the far edge
      if (trail) for (const [j, y, x0] of [[2, 6, 200], [2, 22, 90], [3, 4, 250], [3, 20, 130]]) { const p = K.at(ids[j], 0, 0); K.pull(Array.from({ length: 24 }, (_, q) => [p[0] - x0 * k + ((x0 + 40) * k * q) / 23, p[1] + (y + 5 * Math.sin(q / 5)) * k + 0.1 * (23 - q)]), (t) => 7 * k * Math.sin(Math.PI * t) ** 0.8, '#8496cc', { a: 0.4, dry: 0.2, seed: y, n: 8 }); } });
    K.on(K.fig, () => {
      const y0 = f([0, 110])[1], y1 = f([0, 890])[1], far = ramp([0, '#d9d6d8'], [0.3, '#c3c9e0'], [0.7, '#a9b6dd'], [1, '#93a3d2']);
      K.form(() => K.fill(edge, '#000', { r: 3, wl: 70 }), (c) => { c.fillStyle = K.grad(0, y0, 0, y1, [0, '#d9d6d8'], [0.3, '#c3c9e0'], [0.7, '#a9b6dd'], [1, '#93a3d2']); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: bx(edge), n: 420, len: 210 * k, w: 18 * k + 1, dir: (x, y) => K.near(ids[0], x, y).ang, col: (x, y) => { const q = K.near(ids[0], x, y); return mix(far(clamp((y - y0) / (y1 - y0))), q.s < 0 ? '#e9eaf2' : '#7f90c6', 0.28); }, a: 0.3, dry: 0.05, seed: 5 }); });
      const cm = K.canvas(); K.on(cm, () => { K.fill(fit(CRES, f), '#000', { r: 3, wl: 60 }); K.S(ids[1], '#000', 1); }); const E = K.relief(cm); const x0 = f([640, 0])[0], x1 = f([820, 0])[0];
      K.form(() => K.stamp(cm), (c) => { c.fillStyle = css('#fbeec2'); c.fillRect(-100, -100, 1300, 1300);
        const pale = ramp([0, '#cfc4a8'], [0.25, '#e8daae'], [0.55, '#faedc0'], [1, '#fffdf0']);
        K.dabs({ box: [...f([370, 50]), ...f([850, 930])], n: 1500 * k, len: 110 * k, w: 18 * k + 1, dir: (x, y) => Math.atan2(y - f([0, 480])[1], x - f([420, 0])[0]) + 1.57, col: (x, y) => { const q = E(x, y); if (!q.d) return null; const u = (x - x0) / (x1 - x0); return pale(clamp(0.26 + 0.72 * clamp(u) + 0.22 * fbm(x / (120 * k), y / (120 * k), 7) + (u < -0.1 ? 0.3 : 0))); }, a: 0.4, dry: 0.08, seed: 6 });
        for (const [x, y, w, h] of [[738, 330, 44, 60], [770, 470, 24, 40], [720, 560, 40, 46], [742, 690, 26, 40]]) { const q = f([x, y]); c.save(); c.filter = `blur(${Math.round(8 * k * K.k)}px)`; K.fill([Array.from({ length: 30 }, (_, n) => [q[0] + w * k * Math.cos(n / 4.77), q[1] + h * k * Math.sin(n / 4.77)])], '#dccb9c', { a: 0.5, r: 10, wl: 30 }); c.restore(); } });
      [[2, 0.66], [3, 0.48]].forEach(([j, h]) => { const i = ids[j], d = drift(K, i, k, h);
        K.form(() => K.fill(d, '#000', { r: 1.5, wl: 60 }), (c) => { const b = bx(d, 0), q = c.createLinearGradient(b[0], b[3], b[2], b[1]); q.addColorStop(0, css('#a3b2dc')); q.addColorStop(0.55, css('#ccd6ee')); q.addColorStop(1, css('#fbf5e2')); c.fillStyle = q; c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: bx(d), n: 90, len: 130 * k, w: 11 * k + 1, dir: () => -0.1, col: (x, y) => (K.near(i, x, y).s > 0.1 ? '#f4f4f4' : '#93a5d6'), a: 0.32, dry: 0.05, seed: j }); }); });
    });
  };
  window.Heaven = { sun, moon, glitter };

  const DUSK = [[0, '#6d5a8c'], [0.22, '#a5668a'], [0.48, '#dc7d6a'], [0.72, '#f0955f'], [1, '#f0955f']];
  window.Draw.日 = async (K) => {
    const L = window.Art.land, back = ['#7a4672', '#b85f72', '#ea936c', '#ffd69a'], near = ['#5f3c68', '#96506f', '#d97a66', '#ffc98a'];
    K.sky(DUSK);
    await K.svg(K.bg, L.paint(L.streaks(4, 5, -60, 20, 330, 170, '#f0a27c', 0.6) + L.streaks(8, 5, 780, 0, 330, 200, '#f0a27c', 0.6)));
    sun(K, [0, 1, 3]);
    // the cloud sea takes the light: gold along every crest that faces the sun
    await K.svg(K.fl, L.paint(L.cumulus(-20, 1120, 560, 290, 12, back, { n: 22, size: 1.1, lx: 1 }) + L.cumulus(1050, 1120, 560, 320, 31, back, { n: 22, size: 1.1, lx: -1 })) + L.paint(L.cumulus(500, 1170, 1000, 200, 44, near, { n: 26, size: 1.1 }))
      + [[150, 300, 1.5], [102, 338, 1.1], [190, 352, 0.9], [906, 250, 1.2], [950, 284, 0.9]].map(([x, y, s]) => L.bird(x, y, s, '#4a2c4e')).join(''));
  };

  window.Draw.月 = async (K) => {
    const L = window.Art.land;
    K.sky([[0, '#0f1c4a'], [0.5, '#22357a'], [0.82, '#3d4f95'], [1, '#3d4f95']]);
    K.on(K.bg, () => { stars(K, 9, 60, -60, 1090, 760); K.glow(640, 470, 620, '#6f86cf', 0.5); });
    await K.svg(K.bg, L.paint(L.range(5, 958, 46, '#2b3c7c', { x0: -200, x1: 1300, foot: 60 })) + L.mist(300, 944, 500, 22, '#8fa0d6', 0.45) + `<linearGradient id="lake" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#33458c"/><stop offset="1" stop-color="#131f50"/></linearGradient><rect x="-80" y="956" width="1240" height="160" fill="url(#lake)"/>` + L.edge(L.pines(3, [[-36, 962, 120], [10, 964, 90], [48, 966, 64], [1000, 964, 104], [1046, 964, 140], [1084, 966, 90]], '#101a42', '#1d2c62')));
    K.on(K.bg, () => { K.glow(700, 1000, 260, '#c9d3f2', 0.4); glitter(K, 690, 964, 1088, 70, 220, ['#fbf1cc', '#dfe6f8', '#b9c6ec'], 110, 9, 0.9); });
    moon(K, [0, 1, 2, 3]);
  };

  window.Draw.明 = async (K) => {
    const A = window.Art, L = A.land, fs = ([x, y]) => [141 + (x - 265) * 0.598, 153 + (y - 160) * 0.677], fm = ([x, y]) => [588 + (x - 388) * 0.814, 95 + (y - 76) * 0.982];
    K.sky([[0, '#1a2a60'], [0.5, '#2c3c7a'], [0.86, '#55528a'], [1, '#55528a']]);
    K.on(K.bg, () => { const c = K.c, g = c.createLinearGradient(-60, 0, 660, 160); [['#a5566a', 1, 0], ['#a35a78', 0.9, 0.4], ['#5d4a86', 0.5, 0.72], ['#2c3f78', 0, 1]].forEach(([q, a, o]) => g.addColorStop(o, css(q, a))); c.fillStyle = g; c.fillRect(-100, -100, 1300, 1300); stars(K, 9, 46, 600, 1090, 700); K.glow(820, 480, 460, '#5b70ba', 0.45); });
    await K.svg(K.bg, `<linearGradient id="sea" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#a5566a"/><stop offset=".42" stop-color="#5a4a80"/><stop offset="1" stop-color="#1f2f68"/></linearGradient><rect x="-80" y="956" width="1240" height="160" fill="url(#sea)"/>` + L.paint(L.cumulus(1100, 975, 400, 130, 31, ['#2f3f7c', '#4a5b9a', '#8a9ad0', '#dbe4f8'], { n: 24, size: 1.1, lx: -1 })));
    K.on(K.bg, () => { glitter(K, 290, 966, 1088, 120, 300, ['#ffd48a', '#ffb067', '#ffe9b8'], 110, 5, 0.9); glitter(K, 760, 966, 1088, 100, 260, ['#dfe6f8', '#aebde8', '#fbf1cc'], 100, 9, 0.85); K.glow(545, 1010, 190, '#ffeccb', 0.45); });
    sun(K, [0, 1, 3], fs, 0.62, { face: FACE.map((p) => p.map(([x, y]) => [360 + (x - 360) * 0.9, 252 + (y - 252) * 0.93])), lift: -12, bar: 0.9, rim: RIM.map((p) => p.map(([x, y]) => [498 + (x - 498) * 0.94, 522 + (y - 522) * 0.96])), R: 450, c0: [420, 524] }); moon(K, [4, 5, 6, 7], fm, 0.9, '#3a4b90', false);
    // the sun rests in its own bank of cloud, which ends before the moon's far edge
    await K.svg(K.fl, L.paint(L.cumulus(60, 900, 460, 200, 12, ['#6d4672', '#a8587a', '#e5896c', '#ffd498'], { n: 22, size: 1.1, lx: 1 })));
    // the two lights meet on one small boat
    await K.svg(K.bg, A.form('492,1030 520,1040 570,1040 604,1026 590,1052 510,1054', '#5a3029', { dark: '#341c2a', sh: [-3, -6], ln: 0 }) + A.line('548,1034 550,972', '#3a2030', 4) + A.form('554,972 596,1018 554,1022', '#fff3d4', { dark: '#c8cdea', sh: [-8, 0], ln: 0 }) + A.form('546,980 516,1020 546,1022', '#ffd9a0', { dark: '#f0a86a', sh: [-4, 0], ln: 0 }) + A.shape('520,1026 522,1010 532,1010 536,1028', '#c23f2e') + A.shape('522,1008 522,998 532,998 533,1008', '#2b2a3a'));
  };
})();
