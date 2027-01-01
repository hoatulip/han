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
  const corona = (K, f, k, skip = () => false, seed = 5) => { const r = rng(seed), n = 17; for (const [pass, big, cols] of [[0, 1, ['#9c3b33', '#b4492f', '#7e3038']], [1, 0.62, ['#c4592c', '#d06a2c', '#a8452f']]]) for (let i = 0; i < n; i++) {
    const a = ((i + pass * 0.5) / n) * 6.283, N = [Math.cos(a), Math.sin(a)], T = [-N[1], N[0]], sx = 268, sy = 356, p = [510 + N[0] * sx, 516 + N[1] * sy], h = (118 + r() * 50) * big, w = 50 * (big + 0.2), q = (u, v) => f([p[0] + N[0] * v + T[0] * u, p[1] + N[1] * v + T[1] * u]).map((z) => z.toFixed(1)).join(','); if (skip(a)) continue;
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
    K.on(K.fl, () => { const c = ['#46548f', '#5564a2', '#3b477f']; K.swoosh('M120,880 C40,900 -30,890 -60,930', 26, c, { seed: 3, dry: 0.4 }); K.swoosh('M200,856 C120,930 20,950 -50,990', 30, c, { seed: 4, dry: 0.4 }); K.swoosh('M240,830 C220,930 120,1000 40,1040', 20, c, { seed: 5, dry: 0.45 }); K.swoosh('M330,345 C260,350 190,330 130,350', 11, c, { seed: 6, dry: 0.45 }); K.swoosh('M310,530 C240,540 170,520 90,544', 11, c, { seed: 7, dry: 0.45 }); });
    K.on(K.fig, () => moon(K, [0, 1, 2, 3]));
  };
  window.Draw.明 = (K) => {
    K.ground([[0, '#1a2a5a'], [0.5, '#2c3f78'], [1, '#38406f']], { seed: 35, amt: 0.012 });
    const fs = ([x, y]) => [140 + (x - 265) * 0.6, 155 + (y - 160) * 0.677], fm = ([x, y]) => [588 + (x - 388) * 0.814, 95 + (y - 76) * 0.982];
    K.on(K.bg, () => { const c = K.c; const g = c.createLinearGradient(-60, 0, 640, 120); [[0, '#a8503f', 0.95], [0.3, '#8a4658', 0.8], [0.62, '#46406f', 0.4], [1, '#2c3f78', 0]].forEach(([o, k, a]) => g.addColorStop(o, window.Brush.css(k, a))); c.fillStyle = g; c.fillRect(-100, -100, 1300, 1300); stars(K, 9, 46, 560, 1090, 760); K.glow(286, 400, 380, '#c9683a', 0.4); K.glow(840, 480, 420, '#5666aa', 0.35);
      K.cloud([[40, 980, 110], [-50, 940, 120], [170, 1020, 90], [300, 1060, 70]], ['#d98d6c', '#a8606a', '#5f4670'], { seed: 6 }); K.cloud([[960, 1010, 100], [1070, 960, 120], [840, 1050, 80], [700, 1070, 70]], ['#6473b4', '#4c5a98', '#323e78'], { seed: 7 }); });
    K.on(K.fl, () => { corona(K, fs, 0.6, (a) => Math.cos(a) > 0.25, 5); const c = ['#4a5793', '#5a68a6', '#3f4b84']; K.swoosh('M380,890 C320,930 260,930 200,960', 24, c, { seed: 3, dry: 0.4 }); K.swoosh('M420,870 C400,950 330,1000 260,1030', 22, c, { seed: 4, dry: 0.4 }); });
    K.on(K.fig, () => { moon(K, [4, 5, 6, 7], fm, 0.9); sun(K, [0, 1, 2, 3], fs, 0.66); });
  };
  window.Draw.小 = (K) => {
    K.ground([[0, '#cfe6dc'], [0.5, '#f4efd2'], [0.8, '#f8e6c0'], [1, '#eed3a0']], { seed: 37 });
    const S = ['#6b3a1c', '#96581f', '#bd7c34', '#eec27a'];
    K.on(K.bg, () => { K.glow(200, 60, 620, '#fffbe6', 0.7); K.hill([[-80, 944], [200, 936], [430, 926], [640, 930], [860, 940], [1120, 934]], '#f0d6a4', '#dfb67a', { y0: 926, y1: 1090, seed: 8 });
      // a giant hand lets the sand run: thumb and finger tips come in from the top edge
      const P = ['#dda98a', '#f3cdaa', '#fde6c8'], ln = '#b97f63';
      K.skin('M640,-90 C640,-30 620,30 580,72 C560,96 540,116 524,122 C506,120 502,100 510,76 C524,30 560,-30 590,-90 Z M600,-90 L1000,-90 C960,-40 880,30 800,70 C720,112 620,136 560,138 C528,138 512,124 520,100 C534,64 570,-20 600,-90 Z'.split(/ (?=M)/)[1], P, { seed: 3, dir: 2.6, edge: 60, folds: [['M640,20 C690,20 740,0 780,-34', 5, ln], ['M660,44 C710,44 760,24 804,-10', 4, ln]], lights: ['M560,70 C600,40 640,-10 660,-60 C690,-60 690,-30 670,10 C640,60 600,100 560,110 C546,104 548,84 560,70 Z'] });
      K.skin('M60,-90 L400,-90 C430,-50 470,20 500,76 C512,104 506,128 480,134 C420,138 330,112 250,66 C170,20 100,-40 60,-90 Z', P, { seed: 5, dir: 0.6, edge: 60, folds: [['M250,-20 C290,14 330,30 380,30', 5, ln], ['M240,16 C280,44 320,56 362,58', 4, ln]], shades: ['M190,24 C280,80 380,112 470,112 C490,112 502,104 504,92 C510,120 500,132 480,134 C400,138 290,96 190,24 Z'] });
      K.skin('M436,96 C452,70 474,62 490,72 C504,90 506,114 492,126 C472,130 446,122 436,96 Z', ['#e6b394', '#fbdcc2', '#fff1e0'], { seed: 6, edge: 12 });
    });
    const r = rng(5); const grains = (list, n, s0, s1, seed) => { const q = rng(seed); for (let k = 0; k < n; k++) { const [x, y] = list(q), s = s0 + q() * (s1 - s0), c = mix(S[Math.floor(q() * 3)], S[1 + Math.floor(q() * 2)], q()); K.fill(`M${x - s},${y} C${x - s},${y - s * 0.9} ${x + s * 0.6},${y - s} ${x + s},${y - s * 0.1} C${x + s},${y + s * 0.8} ${x - s * 0.5},${y + s} ${x - s},${y}Z`, c, { r: 0 }); K.fill(`M${x - s * 0.6},${y - s * 0.1} Q${x - s * 0.3},${y - s * 0.7} ${x + s * 0.3},${y - s * 0.6} Q${x - s * 0.2},${y - s * 0.3} ${x - s * 0.6},${y - s * 0.1}Z`, S[3], { r: 0 }); } };
    const fall = 'M470,100 C490,92 540,110 566,136 C586,160 572,200 566,240 C556,320 560,420 562,520 C566,640 576,720 578,800 C578,860 560,920 530,934 C506,934 496,906 470,880 C430,850 390,836 346,800 C340,786 350,776 368,780 C410,790 460,804 480,800 C500,790 494,740 496,660 C500,520 502,360 496,230 C492,180 466,140 462,116 C460,106 464,102 470,100 Z';
    K.on(K.fig, () => {
      const m = K.canvas(); K.on(m, () => K.fill(fall, '#000', { r: 7, wl: 16 })); const R = K.relief(m);
      K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(S[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [330, 80, 600, 950], n: 500, len: 70, w: 7, dir: (x, y) => K.near(0, x, y).ang, col: (x, y) => { const q = R(x, y); return !q.d ? null : q.light > 0.3 && q.d < 22 ? S[2] : q.light < -0.3 && q.d < 26 ? S[0] : S[1]; }, a: 0.6, seed: 3 });
        grains((q) => K.at(0, q(), (q() * 2 - 1) * 1.15), 1500, 4, 8.5, 11); });
      // the skin of the trickle is loose: single grains stand proud of it
      grains((q) => { const t = q(), s = q() > 0.5 ? 1 : -1; return K.at(0, t, s, 1 + q() * 5 + 4 * fbm(t * 30, s, 3)); }, 420, 4, 7.5, 13);
      // two loose grains, big enough to see their faces
      const grain = (d, fa, fb, seed) => K.skin(d, [S[0], S[1], S[2]], { seed, edge: 46, dir: 1, shades: [fa], lights: [fb] });
      grain('M282,394 C312,398 330,432 326,478 C316,552 276,620 220,660 C180,682 138,664 126,616 C118,566 140,516 178,474 C210,436 244,396 282,394 Z', 'M326,478 C316,552 276,620 220,660 C180,682 138,664 128,624 C160,636 214,612 254,566 C286,530 304,500 326,478 Z', 'M276,410 C246,424 206,470 180,508 C164,534 168,552 186,548 C220,532 268,484 288,444 C296,424 290,408 276,410 Z', 5);
      grain('M690,374 C724,364 784,392 842,432 C896,468 926,516 924,568 C920,612 890,632 850,618 C800,594 742,534 706,474 C684,436 668,388 690,374 Z', 'M924,568 C920,612 890,632 850,618 C800,594 742,534 712,484 C760,530 812,566 860,574 C888,578 910,576 924,568 Z', 'M712,390 C756,396 814,430 850,466 C866,486 858,496 838,488 C790,470 738,436 710,408 C700,396 702,390 712,390 Z', 6);
    });
    K.on(K.fl, () => { grains((q) => { const t = q(), s = q() > 0.5 ? 1 : -1; return K.at(0, t, s, 10 + q() * q() * 26); }, 260, 2.4, 6, 31); grains((q) => [380 + q() * 330, 938 + q() * 26 - Math.abs(q() - 0.5) * 20], 120, 3, 6, 21); grains((q) => [430 + q() * 170, 130 + q() * 740], 40, 2, 3.6, 22); });
  };
})();
