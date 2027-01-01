// 日 月 明 小 : sun, moon, sand
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, line, poly } = window.Brush;
  const GOLD = ['#eb9230', '#f6ad35', '#ffd766', '#fff3bd'];
  // affine fit of a drawing made for one character onto the same part inside another
  const fit = (d, f) => poly(d, 5).map((p) => p.map(f)); const ID = (q) => q;
  /** the sun: a rim of gold fire round an open sky, one bright bar across its face */
  const sun = (K, ids, f = ID, k = 1) => {
    const rim = 'M258,214 C290,176 400,146 520,138 C640,126 716,160 752,212 C790,300 806,420 802,540 C800,650 784,760 752,836 C736,876 706,902 680,888 C620,884 540,884 470,880 C410,876 350,866 306,850 C268,820 240,740 226,640 C212,520 216,360 234,276 C240,250 246,228 258,214 Z';
    const hole = 'M436,280 C480,268 540,256 578,256 C626,258 652,300 660,370 C668,460 664,570 648,640 C636,700 606,722 560,726 C520,728 470,736 436,736 C392,734 372,700 364,630 C354,540 354,440 362,372 C370,316 396,290 436,280 Z';
    const bar = 'M330,478 C380,468 440,458 480,444 C520,428 574,434 594,458 C604,480 588,496 556,500 C500,508 430,518 386,522 C356,522 330,506 330,478 Z';
    const face = ['#b9492c', '#96362f', '#792a32']; K.on(K.bg, () => K.form(() => K.fill(fit(hole, f).map((p) => p.map(([x, y]) => [x + (x - f([510, 500])[0]) * 0.12, y + (y - f([510, 500])[1]) * 0.08])), '#000', { r: 3 }), (c) => { const q = f([500, 490]); c.fillStyle = K.radial(q[0], q[1], 330 * k, [0, face[0]], [0.6, face[1]], [1, face[2]]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([330, 230]), ...f([680, 760])], n: 420 * k, len: 70 * k, w: 10 * k, dir: (x, y) => Math.atan2(y - q[1], x - q[0]) + 1.57, col: (x, y) => mix(face[0], face[1], clamp(Math.hypot(x - q[0], y - q[1]) / (250 * k) + 0.4 * fbm(x / 40, y / 40, 3))), a: 0.5, seed: 12 }); }));
    const m = K.canvas(); K.on(m, (c) => { K.fill(fit(rim, f), '#000', { r: 5 * k, wl: 40 }); c.globalCompositeOperation = 'destination-out'; K.fill(fit(hole, f), '#000', { r: 4 }); c.globalCompositeOperation = 'source-over'; K.fill(fit(bar, f), '#000', { r: 3 }); K.S(ids, '#000', 2); }); const R = K.relief(m);
    const core = K.canvas(); K.on(core, () => K.fill(fit(rim, f), '#000', { r: 5 * k, wl: 40 })); const RC = K.relief(core); const near = K.flow(ids.slice(0, 2).concat(ids[3])); const cen = f([512, 520]);
    K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(GOLD[1]); c.fillRect(-100, -100, 1300, 1300);
      K.dabs({ box: [f([220, 130])[0], f([220, 130])[1], f([810, 920])[0], f([810, 920])[1]], n: Math.round(3600 * k), len: 70 * k, w: 7 * k + 1, dir: (x, y) => near(x, y).ang + 0.35 * fbm(x / 50, y / 50, 3), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const o = RC(x, y).d; const v = (o ? clamp(q.d / (30 * k)) * 0.95 : 0.06) + (o ? 0.5 : 0.35) * fbm(x / (40 * k), y / (40 * k), 5); return v > 0.78 ? mix(GOLD[2], GOLD[3], clamp((v - 0.72) * 1.7)) : v > 0.25 ? mix(GOLD[1], GOLD[2], clamp(v * 1.2)) : v > -0.05 ? GOLD[1] : GOLD[0]; }, a: 0.65, dry: 0.3, seed: 4 });
      K.form(() => K.fill(fit(bar, f), '#000', { r: 3 }), (p) => { p.fillStyle = window.Brush.css(GOLD[3]); p.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([310, 420]), ...f([610, 530])], n: Math.round(200 * k), len: 60 * k, w: 6 * k, dir: () => -0.16, col: (x, y) => (fbm(x / 40, y / 20, 2) > 0.05 ? GOLD[2] : '#fffbe2'), a: 0.6, seed: 8 }); }); });
  };
  /** the corona: broad tongues of fire leaning one way round the rim, deeper in colour and always behind it */
  const corona = (K, f, k, reach = () => 1, seed = 5) => { const r = rng(seed), n = 17; for (const [pass, big, cols] of [[0, 1, ['#9c3b33', '#b4492f', '#7e3038']], [1, 0.62, ['#ab472c', '#b64e2a', '#963c31']]]) for (let i = 0; i < n; i++) {
    const a = ((i + pass * 0.5) / n) * 6.283, N = [Math.cos(a), Math.sin(a)], T = [-N[1], N[0]], sx = 268, sy = 356, p = [510 + N[0] * sx, 516 + N[1] * sy], Z = reach(a), h = (118 + r() * 50) * big * Z, w = 50 * (big + 0.2), q = (u, v) => f([p[0] + N[0] * v + T[0] * u, p[1] + N[1] * v + T[1] * u]).map((z) => z.toFixed(1)).join(','); 
    const d = `M${q(-w, -30)} C${q(-w * 1.1, h * 0.25)} ${q(-w * 0.2, h * 0.4)} ${q(w * 0.1, h * 0.62)} C${q(w * 0.3, h * 0.8)} ${q(w * 0.7, h * 0.92)} ${q(w * 1.35, h)} C${q(w * 1.0, h * 0.8)} ${q(w * 1.15, h * 0.5)} ${q(w * 1.1, h * 0.25)} C${q(w * 1.1, 0)} ${q(w * 0.9, -20)} ${q(w * 0.8, -40)}Z`;
    K.form(() => K.fill(d, '#000', { r: 3 }), (c) => { const e0 = f(p), e1 = f([p[0] + N[0] * h, p[1] + N[1] * h]); c.fillStyle = K.grad(e0[0], e0[1], e1[0], e1[1], [0, cols[1]], [0.6, cols[0]], [1, cols[2]]); c.fillRect(-100, -100, 1300, 1300); const A = Math.atan2(N[1], N[0]); K.dabs({ box: [Math.min(e0[0], e1[0]) - 70 * k, Math.min(e0[1], e1[1]) - 70 * k, Math.max(e0[0], e1[0]) + 70 * k, Math.max(e0[1], e1[1]) + 70 * k], n: 90, len: 60 * k, w: 7 * k, dir: () => A + 0.35, col: (X, Y) => (fbm(X / 26, Y / 26, 4) > 0 ? cols[1] : cols[0]), a: 0.5, seed: i + 20 * pass }); }); } };

  const CREAM = ['#dcb56c', '#f4dc9c', '#fdf1c8', '#fffbe9'], DIM = ['#7686c4', '#8f9ed6', '#b9c6ec'];
  /** the moon: the lit crescent opens to the left, its dim edge trails away, two thin clouds cross it */
  const moon = (K, ids, f = ID, k = 1) => {
    const lim = [K.limb(ids[0], { grow: 7, a: 10, b: 46, tb: 0.5, bendB: 10 }), K.limb(ids[2], { grow: 6, b: 14 }), K.limb(ids[3], { grow: 6, b: 14 })];
    const cres = 'M384,158 C400,130 470,116 540,92 C590,66 650,52 704,86 C784,150 832,290 838,450 C840,620 800,770 738,858 C712,898 690,922 666,914 C640,900 622,862 590,828 C566,804 540,794 520,782 C520,770 536,770 552,776 C590,790 620,800 636,786 C652,768 652,640 652,520 C656,400 656,260 644,170 C640,142 626,132 596,134 C530,146 470,164 416,172 C396,174 378,172 384,158 Z';
    const ca = (d, s, ids2) => { const m = K.canvas(); K.on(m, () => { K.fill(fit(d, f), '#000', { r: 4 }); if (ids2 !== undefined) K.S(ids2, '#000', 1); }); return m; };
    K.form(() => K.fill(lim[0], '#000', { r: 4 }), (c) => { c.fillStyle = window.Brush.css(DIM[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [Math.min(...lim[0][0].map((q) => q[0])), 60, Math.max(...lim[0][0].map((q) => q[0])), 950], n: 1500, len: 80 * k, w: 7 * k + 1, dir: (x, y) => K.near(ids[0], x, y).ang, col: (x, y) => { const q = K.near(ids[0], x, y), v = q.s * 0.6 + 0.5 * fbm(x / 40, y / 60, 2) + (q.t > 0.75 ? (q.t - 0.75) * 2.4 : 0); return v > 0.25 ? mix(DIM[1], DIM[2], clamp(v)) : v < -0.25 ? DIM[0] : DIM[1]; }, a: 0.65, dry: 0.35, seed: 5 }); });
    [[lim[1], 2], [lim[2], 3]].forEach(([d, j]) => K.form(() => K.fill(d, '#000', { r: 4 }), (c) => { c.fillStyle = window.Brush.css('#c9d3ef'); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [Math.min(...d[0].map((q) => q[0])), Math.min(...d[0].map((q) => q[1])), Math.max(...d[0].map((q) => q[0])), Math.max(...d[0].map((q) => q[1]))], n: 200, len: 70 * k, w: 6 * k + 1, dir: () => -0.15, col: (x, y) => (K.near(ids[j], x, y).s > 0.1 ? '#eef2fb' : '#a7b6e2'), a: 0.6, dry: 0.4, seed: j }); }));
    const cm = ca(cres, 0, ids[1]), R = K.relief(cm); const spot = [[716, 300, 30], [748, 420, 20], [706, 520, 36], [742, 640, 24], [690, 720, 20], [640, 110, 16]].map(([x, y, r]) => [...f([x, y]), r * k]);
    K.form(() => K.stamp(cm), (c) => { c.fillStyle = window.Brush.css(CREAM[2]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([370, 50]), ...f([810, 930])], n: 2600 * k, len: 64 * k, w: 7 * k + 1, dir: (x, y) => K.near(ids[1], x, y).ang + 0.3 * fbm(x / 60, y / 60, 2), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const u = (x - f([640, 0])[0]) / (f([800, 0])[0] - f([640, 0])[0]), v = clamp(u) + 0.45 * fbm(x / (50 * k), y / (50 * k), 7); return v > 0.55 ? mix(CREAM[2], CREAM[3], clamp(v - 0.3)) : v < 0.12 ? mix(CREAM[1], CREAM[0], clamp(0.25 - v)) : mix(CREAM[1], CREAM[2], clamp(v * 1.6)); }, a: 0.6, dry: 0.3, seed: 6 });
      for (const [x, y, r] of spot) { K.circle(x, y, r, CREAM[1], 0.75, 4); K.pull(Array.from({ length: 20 }, (_, i) => [x + Math.cos(2.4 + i / 7) * r, y + Math.sin(2.4 + i / 7) * r]), 2.4 * k, CREAM[0], { a: 0.7, dry: 0.2, n: 5 }); } });
  };
  const stars = (K, seed, n, x0 = -60, x1 = 1090, y1 = 900) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = -50 + r() * y1, s = 1.6 + r() * 3.4; if (r() > 0.8) K.fill(`M${x},${y - s * 3} Q${x + s * 0.4},${y - s * 0.4} ${x + s * 2.4},${y} Q${x + s * 0.4},${y + s * 0.4} ${x},${y + s * 3} Q${x - s * 0.4},${y + s * 0.4} ${x - s * 2.4},${y} Q${x - s * 0.4},${y - s * 0.4} ${x},${y - s * 3}Z`, '#fdf1c8', { r: 0, a: 0.9 }); else K.circle(x, y, s, '#f4ecd0', 0.4 + r() * 0.5, 0); } };
  const SKY = window.SkyKit = { sun, moon, corona, stars, fit, GOLD };

  window.Draw.日 = (K) => {
    K.ground([[0, '#1d4e78'], [0.4, '#2b6a8c'], [0.7, '#6d6a86'], [0.86, '#a85c5c'], [1, '#b8634c']], { seed: 31 });
    K.on(K.bg, () => { K.glow(512, 520, 600, '#c4704a', 0.4); K.cloud([[60, 960, 110], [-40, 920, 120], [200, 1000, 90], [340, 1030, 80], [940, 980, 110], [1060, 930, 130], [820, 1020, 90], [660, 1040, 80], [500, 1050, 80]], ['#dd9a78', '#b56f70', '#6d4f74'], { seed: 6 }); });
    
    K.on(K.fl, () => corona(K, ID, 1));
    K.on(K.fig, () => sun(K, [0, 1, 2, 3]));
  };
  window.Draw.月 = (K) => {
    K.ground([[0, '#141b40'], [0.5, '#1f2c5e'], [1, '#28336a']], { seed: 33, amt: 0.012 });
    K.on(K.bg, () => { stars(K, 5, 80); K.glow(760, 480, 520, '#5666aa', 0.5); K.cloud([[900, 990, 110], [1030, 940, 130], [760, 1040, 90], [620, 1060, 80], [480, 1070, 70]], ['#6473b4', '#4c5a98', '#323e78'], { seed: 7 }); });
    K.on(K.fl, () => { const c = ['#46548f', '#5564a2', '#3b477f']; K.swoosh('M120,880 C40,900 -30,890 -60,930', 26, c, { seed: 3, dry: 0.4 }); K.swoosh('M200,856 C120,930 20,950 -50,990', 30, c, { seed: 4, dry: 0.4 }); K.swoosh('M240,830 C220,930 120,1000 40,1040', 20, c, { seed: 5, dry: 0.45 }); });
    K.on(K.fig, () => moon(K, [0, 1, 2, 3]));
  };
  window.Draw.明 = (K) => {
    K.ground([[0, '#1a2a5a'], [0.5, '#2c3f78'], [1, '#38406f']], { seed: 35, amt: 0.012 });
    const fs = ([x, y]) => [140 + (x - 265) * 0.6, 155 + (y - 160) * 0.677], fm = ([x, y]) => [588 + (x - 388) * 0.814, 95 + (y - 76) * 0.982];
    K.on(K.bg, () => { const c = K.c; const g = c.createLinearGradient(-60, 0, 640, 120); [[0, '#a8503f', 0.95], [0.3, '#8a4658', 0.8], [0.62, '#46406f', 0.4], [1, '#2c3f78', 0]].forEach(([o, k, a]) => g.addColorStop(o, window.Brush.css(k, a))); c.fillStyle = g; c.fillRect(-100, -100, 1300, 1300); stars(K, 9, 46, 560, 1090, 760); K.glow(286, 400, 380, '#c9683a', 0.4); K.glow(840, 480, 420, '#5666aa', 0.35);
      K.cloud([[40, 980, 110], [-50, 940, 120], [170, 1020, 90], [300, 1060, 70]], ['#d98d6c', '#a8606a', '#5f4670'], { seed: 6 }); K.cloud([[960, 1010, 100], [1070, 960, 120], [840, 1050, 80], [700, 1070, 70]], ['#6473b4', '#4c5a98', '#323e78'], { seed: 7 }); });
    K.on(K.fl, () => { corona(K, fs, 0.6, (a) => (Math.cos(a) > 0.2 ? 0.34 : 1), 5); const c = ['#4a5793', '#5a68a6', '#3f4b84']; K.swoosh('M380,890 C320,930 260,930 200,960', 24, c, { seed: 3, dry: 0.4 }); K.swoosh('M420,870 C400,950 330,1000 260,1030', 22, c, { seed: 4, dry: 0.4 }); });
    K.on(K.fig, () => { moon(K, [4, 5, 6, 7], fm, 0.9); sun(K, [0, 1, 2, 3], fs, 0.66); });
  };
  window.Draw.小 = (K) => {
    K.ground([[0, '#cfe6dc'], [0.5, '#f4efd2'], [0.8, '#f8e6c0'], [1, '#eed3a0']], { seed: 37 });
    const S = ['#6b3a1c', '#96581f', '#bd7c34', '#eec27a'];
    K.on(K.bg, () => { K.glow(200, 60, 620, '#fffbe6', 0.7); K.hill([[-80, 944], [200, 936], [430, 926], [640, 930], [860, 940], [1120, 934]], '#f0d6a4', '#dfb67a', { y0: 926, y1: 1090, seed: 8 });
      // a giant hand lets the sand run: thumb and finger tips come in from the top edge
      const P = ['#dda98a', '#f3cdaa', '#fde6c8'], ln = '#b97f63';
      const nail = ['#e2a794', '#f7d3c2', '#fff0e6'];
      K.skin('M960,-100 C860,-10 740,70 630,118 C580,138 530,140 512,110 C500,80 530,42 572,8 C620,-30 690,-70 730,-100 Z', P, { seed: 3, dir: 2.55, edge: 70, folds: [['M752,-40 C786,-26 806,-4 816,20', 5, ln], ['M786,-62 C820,-46 840,-26 850,-4', 4, ln], ['M690,0 C716,10 730,24 738,44', 3, ln]] });
      K.skin('M524,84 C534,48 578,12 616,0 C634,14 618,58 578,86 C554,102 526,106 524,84 Z', nail, { seed: 7, edge: 14, r: 1, folds: [['M526,92 C556,106 600,74 622,22', 3, '#c98f7a']] });
      K.skin('M40,-100 C150,0 280,84 390,122 C440,138 484,136 498,108 C508,78 480,40 440,6 C400,-28 350,-66 312,-100 Z', P, { seed: 5, dir: 0.62, edge: 70, folds: [['M232,-62 C206,-40 190,-16 184,10', 5, ln], ['M268,-46 C244,-24 228,0 222,24', 4, ln]], shades: ['M150,2 C280,84 380,120 440,118 C474,118 494,106 500,92 C500,120 484,136 440,134 C340,124 220,64 150,2 Z'] });
    });
    const r = rng(5); const grains = (list, n, s0, s1, seed, tint) => { const q = rng(seed); for (let k = 0; k < n; k++) { const [x, y] = list(q), s = s0 + q() * (s1 - s0), e = tint ? 0 : Math.abs(K.near(0, x, y).s + 0.25), c = tint || (e < 0.55 ? mix(S[2], S[3], clamp(q() * 1.1 - e * 0.4)) : mix(S[0], S[1], q())); K.fill(`M${x - s},${y} C${x - s},${y - s * 0.9} ${x + s * 0.6},${y - s} ${x + s},${y - s * 0.1} C${x + s},${y + s * 0.8} ${x - s * 0.5},${y + s} ${x - s},${y}Z`, c, { r: 0 }); if (!tint && e < 0.8) K.fill(`M${x - s * 0.6},${y - s * 0.1} Q${x - s * 0.3},${y - s * 0.7} ${x + s * 0.3},${y - s * 0.6} Q${x - s * 0.2},${y - s * 0.3} ${x - s * 0.6},${y - s * 0.1}Z`, S[3], { r: 0 }); } };
    const fall = 'M470,100 C490,92 540,110 566,136 C586,160 572,200 566,240 C556,320 560,420 562,520 C566,640 576,720 578,800 C578,860 560,920 530,934 C506,934 496,906 470,880 C430,850 390,836 346,800 C340,786 350,776 368,780 C410,790 460,804 480,800 C500,790 494,740 496,660 C500,520 502,360 496,230 C492,180 466,140 462,116 C460,106 464,102 470,100 Z';
    K.on(K.fig, () => {
      const m = K.canvas(); K.on(m, () => K.fill(fall, '#000', { r: 7, wl: 16 })); const R = K.relief(m);
      K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(S[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [330, 80, 600, 950], n: 500, len: 70, w: 7, dir: (x, y) => K.near(0, x, y).ang, col: (x, y) => { const q = R(x, y); return !q.d ? null : q.light > 0.3 && q.d < 22 ? S[2] : q.light < -0.3 && q.d < 26 ? S[0] : S[1]; }, a: 0.6, seed: 3 });
        grains((q) => K.at(0, q(), (q() * 2 - 1) * 1.15), 1500, 4, 8.5, 11); });
      // the skin of the trickle is loose: single grains stand proud of it
      grains((q) => { const t = q(), s = q() > 0.5 ? 1 : -1; return K.at(0, t, s, 1 + q() * 5 + 4 * fbm(t * 30, s, 3)); }, 420, 4, 7.5, 13);
      // two loose grains, big enough to see their faces
      const grain = (d, fa, fb, seed) => K.skin(d, [S[0], S[1], S[2]], { seed, edge: 46, dir: 1, shades: [fa], lights: [fb] });
      // each is a worn crystal: three flat faces, one glint
      const crystal = (d, faces, seed) => K.form(() => K.fill(d, '#000', { r: 5, wl: 50 }), (c) => { c.fillStyle = window.Brush.css('#a3652a'); c.fillRect(-100, -100, 1300, 1300); const box = (() => { const p = poly(d).flat(), X = p.map((q) => q[0]), Y = p.map((q) => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; })(); K.dabs({ box, n: 420, len: 50, w: 8, dir: () => 0.9, col: (x, y) => mix('#8f5220', '#b5752f', clamp(0.5 + fbm(x / 40, y / 40, seed))), a: 0.6, seed }); faces.forEach(([f, k0, k1], i) => K.form(() => K.fill(f, '#000', { r: 3, seed: i }), (m) => { m.fillStyle = window.Brush.css(k0); m.fillRect(-100, -100, 1300, 1300); K.dabs({ box, n: 300, len: 44, w: 8, dir: () => 0.6 + i, col: (x, y) => mix(k0, k1, clamp(0.5 + 0.9 * fbm(x / 36, y / 36, seed + i))), a: 0.6, seed: seed + i }); })); });
      crystal('M276,392 C300,386 330,420 330,462 C328,510 306,560 272,606 C246,640 214,666 186,666 C150,662 124,636 122,600 C122,560 142,512 172,474 C202,436 240,398 276,392 Z', [['M276,392 L330,462 L240,520 L172,474 Z', '#bd7f35', '#ad6f2b'], ['M172,474 L240,520 L196,616 L122,600 Z', '#bb7a32', '#a9682a'], ['M330,462 L240,520 L196,616 L214,690 L300,600 Z', '#7e451d', '#925222'], ['M258,412 L288,426 L236,468 L206,462 Z', '#f6dc9c', '#eec27a']], 5);
      crystal('M694,372 C724,360 784,388 838,424 C890,458 924,508 926,560 C924,604 900,632 860,628 C806,612 756,552 718,494 C690,448 672,392 694,372 Z', [['M694,372 L838,424 L800,500 L712,470 Z', '#bd7f35', '#ad6f2b'], ['M712,470 L800,500 L850,600 L800,610 L700,480 Z', '#a9682a', '#925222'], ['M838,424 L926,530 L926,590 L860,628 L850,600 L800,500 Z', '#7e451d', '#925222'], ['M718,390 L790,414 L776,440 L724,424 Z', '#f6dc9c', '#eec27a']], 6);
    });
    K.on(K.fl, () => { grains((q) => { const t = q(), s = q() > 0.5 ? 1 : -1; return K.at(0, t, s, 16 + q() * 26); }, 70, 2.2, 4.6, 31, '#cfa066'); grains((q) => [380 + q() * 330, 938 + q() * 26 - Math.abs(q() - 0.5) * 20], 120, 3, 6, 21, '#b98542'); });
  };
})();
