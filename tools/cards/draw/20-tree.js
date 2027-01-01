// 木 林 : one species of tree, trunk and bough dark, crown behind
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, line, catmull } = window.Brush;
  const BARK = ['#331d1a', '#533022', '#7d4b2c', '#ad7641'];
  /** wood along stroke i inside outline d */
  const wood = (K, i, d, { seed = 1, flip = 1, knots = [] } = {}) => K.form(() => K.fill(d, '#000', { r: 5, wl: 44 }), (c) => {
    c.fillStyle = window.Brush.css(BARK[1]); c.fillRect(-100, -100, 1300, 1300);
    const bx = K.P(d, 0)[0], X = bx.map((q) => q[0]), Yy = bx.map((q) => q[1]); K.dabs({ box: [Math.min(...X), Math.min(...Yy), Math.max(...X), Math.max(...Yy)], n: 900, len: 70, w: 6, dir: (x, y) => K.near(i, x, y).ang + 0.16 * fbm(x / 40, y / 40, seed), col: (x, y) => { const q = K.near(i, x, y);  const s = clamp(q.s * flip, -1.2, 1.2) + 0.5 * fbm(x / 30, y / 60, seed); return s > 0.85 ? mix(BARK[2], BARK[3], clamp(s - 0.7)) : s > 0.1 ? mix(BARK[1], BARK[2], clamp(s * 1.3)) : s < -0.45 ? BARK[0] : BARK[1]; }, a: 0.75, dry: 0.45, seed });
    const r = rng(seed); for (let k = 0; k < 7; k++) { const s = -0.9 + 0.3 * k, t0 = r() * 0.5, ph = r() * 6; K.pull(K.path(i, t0, Math.min(1, t0 + 0.35 + r() * 0.3), (u) => s + 0.16 * Math.sin(u * 8 + ph)), (t) => 2.6 * Math.sin(Math.PI * t) + 0.5, s * flip > 0.2 ? BARK[0] : '#1f1213', { a: 0.75, dry: 0.3, seed: k + seed, n: 4 }); }
    for (const [x, y] of knots) { K.fill(`M${x - 9},${y} C${x - 9},${y - 20} ${x + 9},${y - 20} ${x + 9},${y} C${x + 9},${y + 20} ${x - 9},${y + 20} ${x - 9},${y}Z`, BARK[0]); K.pull(line(`M${x - 13},${y + 14} C${x - 18},${y - 26} ${x + 16},${y - 30} ${x + 15},${y + 8}`), 2.4, BARK[3], { a: 0.8, n: 4 }); }
  });
  /** a cushion of leaves: dark hollow, body, then light catching the upper left, painted as leaf-shaped dabs */
  const leaves = (K, puffs, pal, seed, { n = 1, size = 1 } = {}) => {
    const r = rng(seed); const leaf = (x, y, s, a, col) => { const C = Math.cos(a), S = Math.sin(a), q = (u, v) => `${(x + u * C - v * S).toFixed(1)},${(y + u * S + v * C).toFixed(1)}`; K.fill(`M${q(-s, 0)} C${q(-s * 0.5, -s * 0.72)} ${q(s * 0.4, -s * 0.6)} ${q(s, 0)} C${q(s * 0.4, s * 0.6)} ${q(-s * 0.5, s * 0.72)} ${q(-s, 0)}Z`, col, { r: 0 }); };
    for (const [x, y, R] of [...puffs].sort((a, b) => a[1] - b[1])) {
      K.fill([Array.from({ length: 50 }, (_, i) => [x + R * 0.92 * Math.cos(i / 7.96), y + R * 0.72 * Math.sin(i / 7.96)])], pal[0], { r: 14, wl: 26, seed });
      for (let L = 0; L < 4; L++) { const m = Math.round(R * R * [0.036, 0.034, 0.03, 0.012][L] * n / size); for (let k = 0; k < m; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * [1.04, 0.86, 0.66, 0.5][L], X = x + Math.cos(a) * d - R * [0, 0.08, 0.2, 0.3][L], Y = y + Math.sin(a) * d * 0.74 - R * [-0.04, 0.12, 0.28, 0.4][L]; leaf(X, Y, (6.5 + r() * 5) * size, Math.atan2(Y - y, X - x) + 0.9 + (r() - 0.5) * 1.5, mix(pal[L], pal[Math.min(3, L + 1)], r() * 0.55)); } }
    }
  };
  /** a dome of clumps around the strokes that carry it: [x, y, half width, half height, count] */
  const crown = (seed, list, R) => { const r = rng(seed), o = []; for (const [x, y, w, h, m] of list) for (let k = 0; k < m; k++) { const a = r() * 6.283, d = Math.sqrt(r()); o.push([x + Math.cos(a) * d * w, y + Math.sin(a) * d * h, R * (0.72 + r() * 0.5)]); } return o; };
  const SPRING = ['#55975a', '#7db85f', '#afd66c', '#eaf0a2'];
  window.TreeKit = { wood, leaves, crown, BARK, SPRING };

  window.Draw.木 = (K) => {
    K.ground([[0, '#9fd2dc'], [0.5, '#dcefe2'], [0.8, '#fbf1d2'], [1, '#f6e7bd']], { seed: 12 });
    K.on(K.bg, () => { K.glow(140, 60, 560, '#fff8dc', 0.7);
      K.cloud([[860, 640, 92], [960, 600, 110], [760, 690, 70], [1060, 660, 90], [60, 660, 84], [-30, 640, 90], [170, 700, 60]], ['#fffdf2', '#eef4e4', '#c5dfd8'], { floor: [680, 800], seed: 4 });
      K.hill([[-80, 800], [120, 760], [300, 770], [500, 752], [720, 772], [900, 752], [1120, 790]], '#d3e6b4', '#b3d694', { y0: 750, y1: 1000, seed: 6 });
      K.hill([[-80, 880], [160, 842], [360, 826], [520, 830], [760, 832], [960, 850], [1120, 890]], '#bfe093', '#8dc46c', { y0: 826, y1: 1080, seed: 8 });
    });
    K.on(K.bg, () => { for (const [x, y, w] of [[510, 962, 230], [150, 838, 130], [940, 800, 130]]) { K.c.save(); K.c.translate(x, y); K.c.scale(1, 0.13); K.c.fillStyle = K.radial(0, 0, w, [0, '#4f9157', 0.55], [0.6, '#5c9f5c', 0.3], [1, '#5c9f5c', 0]); K.c.fillRect(-w, -w, 2 * w, 2 * w); K.c.restore(); } const r = rng(31); for (let k = 0; k < 70; k++) { const x = -40 + r() * 1100, y = 880 + r() * 170, h = 10 + r() * 16; K.fill(`M${x - 3},${y} Q${x - 1},${y - h * 0.6} ${x + 5 - r() * 10},${y - h} Q${x + 2},${y - h * 0.5} ${x + 3},${y}Z`, r() > 0.4 ? '#77b45e' : '#d8eba6', { r: 0 }); } });
    K.on(K.fl, () => {
      leaves(K, crown(9, [[520, 110, 270, 90, 16], [260, 220, 150, 60, 8], [780, 190, 150, 70, 8]], 84), ['#4b8f78', '#5fa67a', '#79bb7c', '#9dd083'], 4, { n: 0.8 });
      for (const [d, w] of [['M470,200 C430,170 380,170 330,120', 8], ['M520,180 C570,150 620,150 660,90', 8], ['M330,325 C300,280 290,250 250,220', 8], ['M650,285 C680,230 720,200 730,150', 8], ['M400,150 C380,120 380,90 370,70', 5], ['M600,140 C610,110 600,90 610,60', 5], ['M220,330 C180,290 160,270 120,262', 6], ['M780,240 C820,200 860,200 890,160', 6]]) K.pull(line(d), (t) => w * (1 - t * 0.7), '#7b5a3a', { a: 1, dry: 0, n: 7 });
      leaves(K, crown(5, [[500, 90, 200, 60, 12], [320, 170, 120, 50, 8], [700, 160, 120, 50, 8], [170, 270, 90, 50, 7], [860, 226, 80, 60, 7], [400, 240, 80, 30, 3], [610, 220, 80, 30, 3]], 60), SPRING, 3);
      const r = rng(7); for (const [x, y] of [[90, 470], [940, 440], [860, 500], [170, 560], [700, 500], [330, 480], [960, 560]]) { const a = r() * 6; K.fill(`M${x - 13 * Math.cos(a)},${y - 13 * Math.sin(a)} Q${x + 9 * Math.sin(a)},${y - 9 * Math.cos(a)} ${x + 13 * Math.cos(a)},${y + 13 * Math.sin(a)} Q${x - 9 * Math.sin(a)},${y + 9 * Math.cos(a)} ${x - 13 * Math.cos(a)},${y - 13 * Math.sin(a)}Z`, SPRING[r() > 0.5 ? 1 : 0], { r: 0 }); }
    });
    const trunk = 'M446,140 C426,112 420,70 432,14 C436,2 452,4 454,16 C458,50 474,76 500,84 C524,84 544,68 562,46 C570,38 582,46 578,58 C570,90 562,112 556,130 C542,170 540,214 538,260 C534,330 540,380 540,430 C538,530 536,620 544,720 C552,800 570,862 626,908 C650,926 680,930 700,946 C690,962 650,954 620,952 C590,950 566,952 540,966 C514,980 492,978 470,962 C440,948 404,968 366,960 C342,958 322,966 306,958 C318,940 350,934 376,914 C430,868 452,800 458,720 C466,620 462,520 462,420 C464,340 464,260 462,210 C460,176 454,156 446,140 Z';
    const bough = 'M132,290 C142,284 156,300 176,312 C200,328 224,334 250,334 C330,334 400,326 470,314 C550,302 640,288 690,268 C748,250 800,242 848,212 C860,206 868,220 858,230 C838,256 816,278 808,300 C806,312 804,320 800,328 C788,350 776,350 756,354 C660,362 560,374 460,390 C400,400 340,404 296,420 C250,422 206,400 188,372 C168,352 146,322 130,304 C124,298 126,292 132,290 Z';
    const rootL = 'M462,344 C496,338 516,360 510,392 C498,446 470,510 430,568 C392,632 330,690 268,738 C246,790 226,820 192,850 C182,854 178,844 184,836 C196,816 206,800 212,780 C196,790 180,794 164,802 C128,826 90,840 44,846 C34,840 40,830 52,824 C78,812 98,794 116,768 C150,726 196,690 232,652 C290,592 352,524 388,464 C410,424 424,388 434,366 C440,352 448,346 462,344 Z';
    const rootR = 'M508,346 C536,350 552,388 580,422 C636,490 690,548 742,592 C800,634 872,664 944,700 C984,718 1016,742 1052,768 C1058,778 1046,782 1036,778 C1008,764 976,760 944,760 C900,766 860,768 828,766 C846,796 868,818 900,836 C906,846 894,850 884,846 C830,828 790,800 766,764 C740,764 724,756 706,734 C650,664 586,560 530,462 C510,430 496,360 508,346 Z';
    K.on(K.fig, () => { wood(K, 2, rootL, { seed: 5, flip: 1 }); wood(K, 3, rootR, { seed: 6, flip: 1 }); wood(K, 1, trunk, { seed: 7, flip: -1, knots: [[500, 560]] }); wood(K, 0, bough, { seed: 8, flip: 1 }); });
  };
})();
