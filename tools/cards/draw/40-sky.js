// 日 月 明 小 : sun, moon, sand
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, line, poly } = window.Brush;
  const GOLD = ['#e07a24', '#f6ad35', '#ffd766', '#fff3bd'];
  // affine fit of a drawing made for one character onto the same part inside another
  const fit = (d, f) => poly(d, 5).map((p) => p.map(f)); const ID = (q) => q;
  /** the sun: a rim of gold fire round an open sky, one bright bar across its face */
  const sun = (K, ids, f = ID, k = 1) => {
    const rim = 'M264,206 C282,186 318,202 352,222 C420,218 520,184 600,164 C660,148 720,176 752,214 C768,236 764,262 758,286 C790,400 792,560 768,680 C764,740 770,790 750,836 C736,872 706,900 682,886 C664,872 650,842 628,820 C560,800 450,804 366,822 C346,832 330,850 308,852 C280,850 262,814 256,772 C254,742 262,712 262,684 C232,560 234,400 268,290 C272,262 256,232 264,206 Z';
    const hole = 'M372,290 C460,276 560,248 620,236 C652,236 660,262 662,300 C676,400 674,560 654,690 C652,716 644,728 620,726 C540,728 450,744 372,752 C358,752 354,736 354,716 C344,600 344,420 356,316 C358,300 362,292 372,290 Z';
    const bar = 'M330,478 C380,468 440,458 480,444 C520,428 574,434 594,458 C604,480 588,496 556,500 C500,508 430,518 386,522 C356,522 330,506 330,478 Z';
    const m = K.canvas(); K.on(m, (c) => { K.fill(fit(rim, f), '#000', { r: 5 * k, wl: 40 }); c.globalCompositeOperation = 'destination-out'; K.fill(fit(hole, f), '#000', { r: 4 }); c.globalCompositeOperation = 'source-over'; K.fill(fit(bar, f), '#000', { r: 3 }); K.S(ids, '#000', 2); }); const R = K.relief(m);
    const near = K.flow(ids.slice(0, 2).concat(ids[3])); const cen = f([512, 520]);
    K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(GOLD[1]); c.fillRect(-100, -100, 1300, 1300);
      K.dabs({ box: [f([220, 130])[0], f([220, 130])[1], f([810, 920])[0], f([810, 920])[1]], n: Math.round(3600 * k), len: 70 * k, w: 7 * k + 1, dir: (x, y) => near(x, y).ang + 0.35 * fbm(x / 50, y / 50, 3), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const inb = Math.hypot((x - cen[0]) / (f([800, 0])[0] - cen[0]), (y - cen[1]) / (f([0, 900])[1] - cen[1])); const v = clamp(q.d / (34 * k)) * 0.9 - (inb > 0.86 ? (inb - 0.86) * 1.4 : 0) + 0.5 * fbm(x / (40 * k), y / (40 * k), 5); return v > 0.78 ? mix(GOLD[2], GOLD[3], clamp((v - 0.72) * 1.7)) : v > 0.25 ? mix(GOLD[1], GOLD[2], clamp(v * 1.2)) : v > -0.05 ? GOLD[1] : GOLD[0]; }, a: 0.65, dry: 0.3, seed: 4 });
      K.form(() => K.fill(fit(bar, f), '#000', { r: 3 }), (p) => { p.fillStyle = window.Brush.css(GOLD[3]); p.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([310, 420]), ...f([610, 530])], n: Math.round(200 * k), len: 60 * k, w: 6 * k, dir: () => -0.16, col: (x, y) => (fbm(x / 40, y / 20, 2) > 0.05 ? GOLD[2] : '#fffbe2'), a: 0.6, seed: 8 }); }); });
  };
  /** fire breathing off the rim: curved licks, thin, behind everything */
  const licks = (K, f, k, cols, seed) => { const r = rng(seed); const n = 22; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.1, L = (i % 2 ? 84 : 128) * (0.85 + r() * 0.3), p = [512 + Math.cos(a) * 292, 522 + Math.sin(a) * 372], q = [p[0] + Math.cos(a + 0.18) * L * 0.6, p[1] + Math.sin(a + 0.18) * L * 0.6], e = [p[0] + Math.cos(a - 0.12) * L, p[1] + Math.sin(a - 0.12) * L]; const [A, B, C] = [p, q, e].map(f); K.swoosh(`M${A} Q${B} ${C}`, 11 * k, cols, { seed: i + seed, dry: 0.2, a: 0.95, taper: (t) => (1 - t) ** 0.8 * Math.min(1, t * 5 + 0.35) }); } };

  const CREAM = ['#d9b36a', '#f4dc9c', '#fdf1c8', '#fffbe9'], DIM = ['#5a68a6', '#7f8fc8', '#a7b6e2'];
  /** the moon: the lit crescent opens to the left, its dim edge trails away, two thin clouds cross it */
  const moon = (K, ids, f = ID, k = 1) => {
    const cres = 'M384,158 C400,130 470,116 540,92 C590,66 640,60 690,88 C760,140 796,250 800,420 C806,600 782,760 728,850 C706,892 686,920 666,914 C640,900 622,862 590,828 C566,804 540,794 520,782 C520,770 536,770 552,776 C590,790 620,800 636,786 C652,768 652,640 652,520 C656,400 656,260 644,170 C640,142 626,132 596,134 C530,146 470,164 416,172 C396,174 378,172 384,158 Z';
    const dim = 'M322,116 C336,104 384,118 416,140 C428,160 424,200 424,260 C428,380 424,480 400,560 C368,680 300,780 210,848 C160,886 90,914 30,916 C22,908 30,900 50,894 C110,872 160,830 214,764 C290,680 332,590 344,480 C352,360 352,250 342,180 C336,150 318,136 322,116 Z';
    const c1 = 'M392,342 C440,330 480,320 510,310 C548,300 586,314 604,338 C600,352 560,356 520,360 C470,368 430,374 400,366 C386,360 384,348 392,342 Z', c2 = 'M376,516 C430,504 480,490 520,480 C556,476 592,490 604,510 C598,526 560,530 510,534 C460,542 410,550 384,542 C368,534 366,522 376,516 Z';
    const ca = (d, s, ids2) => { const m = K.canvas(); K.on(m, () => { K.fill(fit(d, f), '#000', { r: 4 }); if (ids2 !== undefined) K.S(ids2, '#000', 1); }); return m; };
    K.form(() => K.stamp(ca(dim, 0, ids[0])), (c) => { c.fillStyle = window.Brush.css(DIM[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([0, 90]), ...f([440, 930])], n: 1300 * k, len: 80 * k, w: 7 * k + 1, dir: (x, y) => K.near(ids[0], x, y).ang, col: (x, y) => { const q = K.near(ids[0], x, y), v = q.s * 0.6 + 0.5 * fbm(x / 40, y / 60, 2) + (q.t > 0.75 ? (q.t - 0.75) * 2.4 : 0); return v > 0.25 ? mix(DIM[1], DIM[2], clamp(v)) : v < -0.25 ? DIM[0] : DIM[1]; }, a: 0.65, dry: 0.35, seed: 5 }); });
    [[c1, 2], [c2, 3]].forEach(([d, j]) => K.form(() => K.stamp(ca(d, 0, ids[j])), (c) => { c.fillStyle = window.Brush.css('#c9d3ef'); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([360, 290]), ...f([620, 560])], n: 420 * k, len: 70 * k, w: 6 * k + 1, dir: () => -0.15, col: (x, y) => (K.near(ids[j], x, y).s > 0.1 ? '#eef2fb' : '#a7b6e2'), a: 0.6, dry: 0.4, seed: j }); }));
    const cm = ca(cres, 0, ids[1]), R = K.relief(cm); const spot = [[716, 300, 30], [748, 420, 20], [706, 520, 36], [742, 640, 24], [690, 720, 20], [640, 110, 16]].map(([x, y, r]) => [...f([x, y]), r * k]);
    K.form(() => K.stamp(cm), (c) => { c.fillStyle = window.Brush.css(CREAM[2]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [...f([370, 50]), ...f([810, 930])], n: 2600 * k, len: 64 * k, w: 7 * k + 1, dir: (x, y) => K.near(ids[1], x, y).ang + 0.3 * fbm(x / 60, y / 60, 2), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const u = (x - f([640, 0])[0]) / (f([800, 0])[0] - f([640, 0])[0]), v = clamp(u) + 0.45 * fbm(x / (50 * k), y / (50 * k), 7); return v > 0.55 ? mix(CREAM[2], CREAM[3], clamp(v - 0.3)) : v < 0.12 ? mix(CREAM[1], CREAM[0], clamp(0.25 - v)) : mix(CREAM[1], CREAM[2], clamp(v * 1.6)); }, a: 0.6, dry: 0.3, seed: 6 });
      for (const [x, y, r] of spot) { K.circle(x, y, r, CREAM[1], 0.75, 4); K.pull(Array.from({ length: 20 }, (_, i) => [x + Math.cos(2.4 + i / 7) * r, y + Math.sin(2.4 + i / 7) * r]), 2.4 * k, CREAM[0], { a: 0.7, dry: 0.2, n: 5 }); } });
  };
  const stars = (K, seed, n, x0 = -60, x1 = 1090, y1 = 900) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = -50 + r() * y1, s = 1.6 + r() * 3.4; if (r() > 0.8) K.fill(`M${x},${y - s * 3} Q${x + s * 0.4},${y - s * 0.4} ${x + s * 2.4},${y} Q${x + s * 0.4},${y + s * 0.4} ${x},${y + s * 3} Q${x - s * 0.4},${y + s * 0.4} ${x - s * 2.4},${y} Q${x - s * 0.4},${y - s * 0.4} ${x},${y - s * 3}Z`, '#fdf1c8', { r: 0, a: 0.9 }); else K.circle(x, y, s, '#f4ecd0', 0.4 + r() * 0.5, 0); } };
  const SKY = window.SkyKit = { sun, moon, licks, stars, fit, GOLD };

  window.Draw.日 = (K) => {
    K.ground([[0, '#1d4e78'], [0.4, '#2b6a8c'], [0.7, '#6d6a86'], [0.86, '#a85c5c'], [1, '#b8634c']], { seed: 31 });
    K.on(K.bg, () => { K.glow(512, 520, 560, '#d98a4a', 0.42); K.cloud([[60, 960, 110], [-40, 920, 120], [200, 1000, 90], [340, 1030, 80], [940, 980, 110], [1060, 930, 130], [820, 1020, 90], [660, 1040, 80], [500, 1050, 80]], ['#f3bd8e', '#cf8377', '#7c5678'], { seed: 6 }); });
    K.on(K.fl, () => licks(K, ID, 1, ['#d9772c', '#eda23c', '#c9602a'], 5));
    K.on(K.fig, () => sun(K, [0, 1, 2, 3]));
  };
  window.Draw.月 = (K) => {
    K.ground([[0, '#141b40'], [0.5, '#1f2c5e'], [1, '#3a4480']], { seed: 33, amt: 0.012 });
    K.on(K.bg, () => { stars(K, 5, 80); K.glow(700, 480, 560, '#6f7fc0', 0.45); K.cloud([[900, 990, 110], [1030, 940, 130], [760, 1040, 90], [620, 1060, 80], [480, 1070, 70]], ['#8e9ad2', '#6271b0', '#3f4b8a'], { seed: 7 }); });
    K.on(K.fl, () => { const c = ['#5b69a8', '#7583c0', '#4a5796']; K.swoosh('M120,880 C40,900 -30,890 -60,930', 26, c, { seed: 3, dry: 0.4 }); K.swoosh('M200,856 C120,930 20,950 -50,990', 30, c, { seed: 4, dry: 0.4 }); K.swoosh('M240,830 C220,930 120,1000 40,1040', 20, c, { seed: 5, dry: 0.45 }); K.swoosh('M330,345 C260,350 190,330 130,350', 11, c, { seed: 6, dry: 0.45 }); K.swoosh('M310,530 C240,540 170,520 90,544', 11, c, { seed: 7, dry: 0.45 }); });
    K.on(K.fig, () => moon(K, [0, 1, 2, 3]));
  };
  window.Draw.明 = (K) => {
    K.ground([[0, '#1a2a5a'], [0.5, '#2c3f78'], [1, '#5a5488']], { seed: 35, amt: 0.012 });
    const fs = ([x, y]) => [140 + (x - 265) * 0.6, 155 + (y - 160) * 0.677], fm = ([x, y]) => [306 + (x - 140) * 0.942, 95 + (y - 78) * 0.982];
    K.on(K.bg, () => { const c = K.c; const g = c.createLinearGradient(-60, 0, 640, 120); [[0, '#c9684a', 0.95], [0.35, '#a85668', 0.75], [0.75, '#5a4a80', 0.35], [1, '#2c3f78', 0]].forEach(([o, k, a]) => g.addColorStop(o, window.Brush.css(k, a))); c.fillStyle = g; c.fillRect(-100, -100, 1300, 1300); stars(K, 9, 46, 560, 1090, 760); K.glow(286, 400, 380, '#e08a4a', 0.45); K.glow(800, 480, 420, '#6f7fc0', 0.3);
      K.cloud([[40, 980, 110], [-50, 940, 120], [170, 1020, 90], [300, 1060, 70]], ['#f0b58c', '#c97c7c', '#70527e'], { seed: 6 }); K.cloud([[960, 1010, 100], [1070, 960, 120], [840, 1050, 80], [700, 1070, 70]], ['#98a2d8', '#6674b4', '#434e8e'], { seed: 7 }); });
    K.on(K.fl, () => { licks(K, fs, 0.72, ['#d9772c', '#eda23c', '#c9602a'], 5); const c = ['#5f6aa8', '#7785c2', '#505c9a']; K.swoosh('M380,890 C320,930 260,930 200,960', 24, c, { seed: 3, dry: 0.4 }); K.swoosh('M420,870 C400,950 330,1000 260,1030', 22, c, { seed: 4, dry: 0.4 }); });
    K.on(K.fig, () => { moon(K, [4, 5, 6, 7], fm, 0.9); sun(K, [0, 1, 2, 3], fs, 0.66); });
  };
  window.Draw.小 = (K) => {
    K.ground([[0, '#cfe6dc'], [0.5, '#f4efd2'], [0.8, '#f8e6c0'], [1, '#eed3a0']], { seed: 37 });
    const S = ['#7a4420', '#a8662b', '#d19245', '#f0c87c'];
    K.on(K.bg, () => { K.glow(200, 60, 620, '#fffbe6', 0.7); K.hill([[-80, 944], [200, 936], [430, 926], [640, 930], [860, 940], [1120, 934]], '#f0d6a4', '#dfb67a', { y0: 926, y1: 1090, seed: 8 }); });
    const r = rng(5); const grains = (list, n, s0, s1, seed) => { const q = rng(seed); for (let k = 0; k < n; k++) { const [x, y] = list(q), s = s0 + q() * (s1 - s0), c = mix(S[Math.floor(q() * 3)], S[1 + Math.floor(q() * 2)], q()); K.fill(`M${x - s},${y} C${x - s},${y - s * 0.9} ${x + s * 0.6},${y - s} ${x + s},${y - s * 0.1} C${x + s},${y + s * 0.8} ${x - s * 0.5},${y + s} ${x - s},${y}Z`, c, { r: 0 }); K.fill(`M${x - s * 0.6},${y - s * 0.1} Q${x - s * 0.3},${y - s * 0.7} ${x + s * 0.3},${y - s * 0.6} Q${x - s * 0.2},${y - s * 0.3} ${x - s * 0.6},${y - s * 0.1}Z`, S[3], { r: 0 }); } };
    const fall = 'M470,100 C490,92 540,110 566,136 C586,160 572,200 566,240 C556,320 560,420 562,520 C566,640 576,720 578,800 C578,860 560,920 530,934 C506,934 496,906 470,880 C430,850 390,836 346,800 C340,786 350,776 368,780 C410,790 460,804 480,800 C500,790 494,740 496,660 C500,520 502,360 496,230 C492,180 466,140 462,116 C460,106 464,102 470,100 Z';
    K.on(K.fig, () => {
      const m = K.canvas(); K.on(m, () => K.fill(fall, '#000', { r: 7, wl: 16 })); const R = K.relief(m);
      K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(S[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [330, 80, 600, 950], n: 500, len: 70, w: 7, dir: (x, y) => K.near(0, x, y).ang, col: (x, y) => { const q = R(x, y); return !q.d ? null : q.light > 0.3 && q.d < 22 ? S[2] : q.light < -0.3 && q.d < 26 ? S[0] : S[1]; }, a: 0.6, seed: 3 });
        grains((q) => K.at(0, q(), (q() * 2 - 1) * 1.15), 1500, 4, 8.5, 11); });
      // two loose grains, big enough to see their faces
      const grain = (d, fa, fb, seed) => K.skin(d, [S[0], S[1], S[2]], { seed, edge: 46, dir: 1, shades: [fa], lights: [fb] });
      grain('M286,408 C306,420 312,456 300,496 C280,556 240,612 196,646 C174,656 150,644 144,612 C142,570 166,530 200,496 C232,462 256,420 286,408 Z', 'M300,496 C280,556 240,612 196,646 C174,656 150,644 146,622 C200,610 262,560 300,496 Z', 'M276,424 C250,450 216,490 186,530 C174,546 172,562 182,556 C216,530 262,480 280,444 C286,430 284,420 276,424 Z', 5);
      grain('M694,386 C716,380 770,410 830,448 C880,480 908,520 906,566 C902,604 884,616 862,606 C824,584 770,520 722,462 C700,436 682,406 694,386 Z', 'M906,566 C902,604 884,616 862,606 C824,584 770,520 740,484 C800,530 866,566 906,566 Z', 'M712,400 C756,414 812,446 846,478 C858,492 850,496 836,488 C796,466 744,436 712,414 C702,406 704,398 712,400 Z', 6);
    });
    K.on(K.fl, () => { grains((q) => [380 + q() * 330, 938 + q() * 26 - Math.abs(q() - 0.5) * 20], 120, 3, 6, 21); grains((q) => [430 + q() * 170, 130 + q() * 740], 40, 2, 3.6, 22); });
    // an ant, for scale
    K.on(K.bg, () => { const I = '#2e2030', y = 944, x = 800; const leg = (d) => K.pull(line(d), (t) => 3.6 - 1.6 * t, I, { a: 1, dry: 0, n: 6, taper: false }); leg(`M${x},${y - 26} L${x - 22},${y - 44} L${x - 40},${y}`); leg(`M${x + 8},${y - 26} L${x + 10},${y - 48} L${x - 4},${y}`); leg(`M${x + 14},${y - 26} L${x + 40},${y - 48} L${x + 52},${y}`); leg(`M${x - 44},${y - 44} C${x - 62},${y - 74} ${x - 78},${y - 74} ${x - 92},${y - 60}`); leg(`M${x - 36},${y - 46} C${x - 46},${y - 80} ${x - 60},${y - 88} ${x - 78},${y - 84}`);
      K.skin(`M${x + 16},${y - 32} C${x + 30},${y - 66} ${x + 84},${y - 66} ${x + 94},${y - 36} C${x + 90},${y - 10} ${x + 36},${y - 10} ${x + 16},${y - 32}Z`, ['#1d1420', I, '#5b4560'], { r: 0, seed: 3 }); K.skin(`M${x - 18},${y - 32} C${x - 10},${y - 48} ${x + 14},${y - 48} ${x + 20},${y - 32} C${x + 14},${y - 18} ${x - 10},${y - 18} ${x - 18},${y - 32}Z`, ['#1d1420', I, '#5b4560'], { r: 0, seed: 4 }); K.skin(`M${x - 60},${y - 30} C${x - 62},${y - 54} ${x - 30},${y - 60} ${x - 16},${y - 36} C${x - 22},${y - 18} ${x - 50},${y - 16} ${x - 60},${y - 30}Z`, ['#1d1420', I, '#5b4560'], { r: 0, seed: 5 }); });
  };
})();
