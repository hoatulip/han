// 木 林 : one species of tree, trunk and bough dark, crown behind
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, line, catmull , css } = window.Brush;
  const BARK = ['#331d1a', '#533022', '#7d4b2c', '#ad7641'];
  /** one living body of wood: all strokes share one skin, the grain turns where they meet. ids = strokes, ds = outlines */
  const wood = (K, ids, ds, { seed = 1, bark = BARK, scale = 1 } = {}) => {
    const each = () => ds.forEach((d) => K.fill(d, '#000', { r: 5, wl: 44 }));
    const m0 = K.canvas(); K.on(m0, each); const R = K.relief(m0); const ps = ds.flatMap((d) => K.P(d, 0).flat()), X = ps.map((q) => q[0]), Y = ps.map((q) => q[1]), box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
    const near = (x, y) => { let b = null; for (const i of ids) { const q = K.near(i, x, y); if (!b || q.d < b.d) b = { ...q, i }; } return b; };
    K.form(each, (c) => {
      c.fillStyle = window.Brush.css(bark[1]); c.fillRect(-100, -100, 1300, 1300);
      const tone = (x, y) => { const q = R(x, y); if (!q.d) return null; const e = clamp(1 - q.d / (34 * scale)), v = q.light * (0.25 + 0.75 * e) + 0.55 * fbm(x / 34, y / 70, seed); return v > 0.5 ? mix(bark[2], bark[3], clamp((v - 0.45) * 1.4)) : v > -0.05 ? mix(bark[1], bark[2], clamp(v * 2 + 0.1)) : v < -0.42 ? bark[0] : mix(bark[1], bark[0], clamp(-v * 1.6)); };
      K.dabs({ box, n: Math.round(3400 * scale), len: 74 * scale, w: 6 * scale + 1, dir: (x, y) => near(x, y).ang + 0.2 * fbm(x / 40, y / 40, seed), col: tone, a: 0.7, dry: 0.42, seed });
      K.dabs({ box, n: Math.round(420 * scale), len: 120 * scale, w: 2, dir: (x, y) => near(x, y).ang + 0.22 * fbm(x / 36, y / 36, seed + 1), col: (x, y) => (R(x, y).d ? (R(x, y).light > 0.2 ? bark[0] : '#24140f') : null), a: 0.55, dry: 0.3, seed: seed + 9 });
    });
    return R;
  };
  /** blades of grass bite into the foot of the wood and stand in front of it, only past the ends of the strokes */
  const rootedIn = (K, spots, cols, seed = 1) => { const r = rng(seed); for (const [x0, x1, y0, y1, n] of spots) for (let k = 0; k < n; k++) { const t = r(), x = lerp(x0, x1, t) + (r() - 0.5) * 10, y = lerp(y0, y1, t) + 8, h = 16 + r() * 20, l = (r() - 0.5) * 16; K.fill(`M${x - 4},${y} Q${x - 2},${y - h * 0.6} ${x + l},${y - h} Q${x + 3},${y - h * 0.5} ${x + 4},${y}Z`, cols[Math.floor(r() * cols.length)], { r: 0 }); } };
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
  window.TreeKit = { wood, rootedIn, leaves, crown, BARK, SPRING };

  // ground that the roots stand on: two pale banks, soft contact shade under the real outline of the wood
  const meadow = (K, ds, { top = 690, seed = 6, bank = [[-80, 768], [90, 776], [220, 796], [370, 850], [520, 872], [650, 822], [760, 756], [900, 740], [1040, 746], [1120, 740]], pal = ['#d9ebbd', '#bfdd9c', '#a8d285', '#7fbb67'] } = {}) => K.on(K.bg, () => {
    K.hill([[-80, top + 22], [120, top + 4], [300, top + 12], [500, top - 6], [720, top + 8], [900, top - 8], [1120, top + 20]], pal[0], pal[1], { y0: top - 10, y1: 1000, seed });
    K.hill(bank, pal[2], pal[3], { y0: Math.min(...bank.map((q) => q[1])), y1: 1090, seed: seed + 2 });
    const sh = K.canvas(); K.on(sh, (c) => { c.filter = `blur(${Math.round(K.k * 11)}px)`; c.save(); c.beginPath(); c.rect(-100, top + 24, 1300, 500); c.clip(); c.translate(14, 20); ds.forEach((d) => K.fill(d, '#4d8a52')); c.restore(); }); K.stamp(sh, K.c, 0.5);
    const r = rng(31 + seed); for (let k = 0; k < 90; k++) { const x = -40 + r() * 1100, y = top + 190 + r() * 210, h = 10 + r() * 18; K.fill(`M${x - 3},${y} Q${x - 1},${y - h * 0.6} ${x + 6 - r() * 12},${y - h} Q${x + 2},${y - h * 0.5} ${x + 3},${y}Z`, r() > 0.45 ? '#74b25c' : '#dcedab', { r: 0 }); }
  });
  const drift = (K, seed, spots) => { const r = rng(seed); for (const [x, y] of spots) { const a = r() * 6, C = Math.cos(a), S = Math.sin(a); K.fill(`M${x - 13 * C},${y - 13 * S} Q${x + 9 * S},${y - 9 * C} ${x + 13 * C},${y + 13 * S} Q${x - 9 * S},${y + 9 * C} ${x - 13 * C},${y - 13 * S}Z`, SPRING[r() > 0.5 ? 1 : 0], { r: 0 }); } };
const DAY = ['#9dbcd0', '#cfdbe0', '#f6eedb', '#fffdf2'];
  const daySky = async (K, seed = 4) => { const L = window.Art.land; K.sky([[0, '#7fc0d6'], [0.3, '#b4dde0'], [0.56, '#e8f1d8'], [0.66, '#fdf0cc'], [1, '#fdf0cc']]);
    await K.svg(K.bg, L.halo(60, 60, 620, '#fffae0', 0.9) + L.paint(L.streaks(seed, 5, 300, 20, 800, 200, '#f6fbf4', 0.6)) + L.paint(L.cumulus(1000, 700, 520, 330, 12 + seed, DAY, { n: 36, size: 1.2 }) + L.cumulus(0, 700, 420, 240, 31 + seed, DAY, { n: 28, size: 1.2 })) + L.paint(L.range(5, 690, 60, '#b9d6c4', { x0: -200, x1: 1300, foot: 120 })) + L.mist(510, 720, 760, 50, '#fff6da', 0.9)); };
  /** leaf shade falling across wood that is already painted */
  const shade = (K, seed, spots) => { const r = rng(seed), c = K.fig; K.on(c, () => { c.globalCompositeOperation = 'source-atop'; for (const [x, y, w, h, n] of spots) for (let k = 0; k < n; k++) { const X = x + (r() * 2 - 1) * w, Y = y + (r() * 2 - 1) * h, s = 9 + r() * 12, a = r() * 3; K.fill([Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * 6.283; return [X + s * Math.cos(t) * Math.cos(a) - s * 0.5 * Math.sin(t) * Math.sin(a), Y + s * Math.cos(t) * Math.sin(a) + s * 0.5 * Math.sin(t) * Math.cos(a)]; })], '#20120f', { a: 0.22 + 0.16 * r(), r: 3 }); } c.globalCompositeOperation = 'source-over'; }); };
  const TEAL = ['#4b8f78', '#5fa67a', '#79bb7c', '#9dd083'];
  window.TreeKit = { ...window.TreeKit, meadow, drift, daySky, TEAL };

  window.Draw.木 = async (K) => {
    await daySky(K);
    const trunk = 'M462,210 C462,170 446,136 434,104 C424,72 430,34 450,4 C456,-6 468,-4 468,8 C468,40 486,66 514,76 C540,86 562,104 556,130 C544,170 540,214 538,260 C534,330 540,380 540,430 C538,530 536,620 544,720 C548,800 556,862 590,910 C606,932 628,944 636,956 C626,968 598,962 576,964 C556,968 544,982 524,990 C508,994 492,986 478,976 C456,966 430,974 404,974 C388,972 382,962 390,954 C424,930 452,830 458,720 C466,620 462,520 462,420 Z';
    const bough = 'M140,312 C150,306 164,316 184,322 C206,330 226,332 250,328 C330,326 390,322 430,306 C450,298 462,280 466,250 L536,236 C538,270 546,286 570,288 C620,284 660,276 700,266 C752,250 800,242 852,206 C864,200 872,214 862,226 C840,254 818,278 808,300 C806,312 804,320 800,328 C788,350 776,350 756,354 C690,360 620,366 570,376 C548,384 540,400 538,430 L464,430 C462,406 452,396 430,396 C390,402 340,406 296,418 C250,420 206,400 184,374 C168,354 152,340 138,324 C132,318 134,314 140,312 Z';
    const rootL = 'M436,366 C460,340 510,350 522,372 C528,420 512,470 468,530 C444,566 420,600 392,628 C352,668 306,706 268,740 C240,766 210,782 184,800 C150,824 108,836 62,834 C50,830 52,820 64,814 C92,802 106,780 122,758 C154,722 200,690 236,652 C292,592 352,524 388,464 C410,424 424,388 436,366 Z';
    const rootR = 'M500,352 C534,346 556,384 584,424 C636,490 690,544 742,590 C800,632 872,664 944,698 C984,714 1016,734 1050,758 C1056,770 1040,776 1024,772 C990,768 960,768 920,774 C880,782 830,786 790,780 C750,776 722,758 706,734 C664,680 612,596 566,520 C540,490 500,440 494,400 C492,380 494,362 500,352 Z';
    const all = [rootL, rootR, trunk, bough]; meadow(K, all, { top: 694 });
    K.on(K.fl, () => {
      leaves(K, crown(9, [[520, 100, 280, 90, 16], [250, 210, 150, 60, 8], [790, 180, 150, 70, 8]], 84), TEAL, 4, { n: 0.8 });
      for (const [d, w] of [['M470,200 C430,170 380,170 330,120', 8], ['M520,180 C570,150 620,150 660,90', 8], ['M330,322 C300,280 290,250 250,220', 8], ['M650,280 C680,230 720,200 730,150', 8], ['M520,80 C560,60 570,40 590,10', 7]]) K.pull(line(d), (t) => w * (1 - t * 0.6), '#7b5a3a', { a: 1, dry: 0, n: 12 });
      leaves(K, crown(5, [[500, 80, 200, 60, 13], [320, 165, 120, 50, 8], [700, 155, 120, 50, 8], [170, 262, 90, 50, 7], [870, 220, 80, 60, 7], [400, 232, 80, 30, 3], [610, 212, 80, 30, 3]], 60), SPRING, 3);
      drift(K, 7, [[90, 470], [940, 440], [860, 500], [170, 560], [700, 500], [330, 480], [960, 560]]);
    });
    K.on(K.fig, () => { wood(K, [1, 0, 2, 3], all, { seed: 7 }); });
    K.on(K.fr, () => { leaves(K, [[476, 24, 46], [452, 50, 30], [512, 46, 34], [166, 326, 36], [196, 300, 28], [184, 356, 22], [818, 236, 40], [842, 216, 34], [806, 282, 26], [438, 26, 40], [474, 6, 42], [526, 34, 40], [400, 64, 34], [584, 92, 40], [432, 150, 26], [578, 196, 30], [868, 204, 36], [826, 176, 32], [846, 262, 24], [112, 300, 36], [146, 352, 24], [176, 284, 28], [262, 300, 26], [700, 232, 28], [398, 288, 24]], SPRING, 21); });
    shade(K, 5, [[500, 200, 50, 130, 26], [300, 372, 150, 30, 22], [690, 320, 130, 30, 20]]);
    await K.svg(K.bg, [[900, 420, 1.5], [948, 392, 1.1], [962, 440, 0.9], [86, 452, 1.2], [128, 430, 0.9]].map(([x, y, k]) => window.Art.land.bird(x, y, k, '#31586b')).join(''));
    K.on(K.fr, () => rootedIn(K, [[370, 660, 982, 976, 46], [30, 220, 840, 806, 34], [770, 1070, 790, 778, 50]], ['#7fbb67', '#9ccb7a', '#d3e8a4'], 4));
  };

  // 林 : the same tree twice, the left one standing back in cooler green, its near root pulled in
  window.Draw.林 = async (K) => {
    const A = window.Art.land, EVE = ['#a79ab8', '#dcc0b4', '#f9e2ba', '#fffae6'];
    K.sky([[0, '#79b2c4'], [0.3, '#b5d6cb'], [0.52, '#f2e6b8'], [0.66, '#fdd99a'], [1, '#fdd99a']]);
    await K.svg(K.bg, A.halo(-20, 300, 700, '#fff5cc', 1) + A.paint(A.cumulus(1010, 660, 480, 270, 21, EVE, { n: 24, size: 1.2, lx: -1 }) + A.cumulus(20, 660, 360, 170, 40, EVE, { n: 20, size: 1.2, lx: -1 })) + A.paint(A.range(5, 680, 60, '#c9cfa4', { x0: -200, x1: 1300, foot: 120 }) + A.woods(5, () => 690, -60, 1120, 60, 80, ['#98bd90', '#bccf94', '#e6dc9c'])) + A.mist(510, 694, 760, 30, '#ffefc0', 0.9));
    const J = (i, o) => K.limb(i, o), P = (d) => window.Brush.poly(d);
    const L = [J(0, { grow: 5, a: 26, b: 8, bendA: 14, bendB: 6, ta: 0.6 }), J(1, { grow: 7, b: 8 }), J(2, { grow: 7, b: 26, tb: 0.5 }), J(3, { grow: 9, w: (t) => 1 + t * 0.15, b: 16, tb: 0.8 }), P('M244,112 C264,86 294,70 304,26 C318,70 346,108 362,150 C364,196 340,240 332,290 L270,290 C270,230 256,170 244,112 Z'), P('M284,760 C284,830 264,880 218,916 C226,928 250,920 270,918 C286,916 296,928 312,926 C328,922 342,928 364,924 C370,914 352,900 340,880 C326,850 322,810 322,760 Z')];
    const Rr = [J(4, { grow: 5, a: 6, b: 40, bendB: 18, tb: 0.6 }), J(5, { grow: 8, b: 8 }), J(6, { grow: 7, b: 26, tb: 0.5 }), J(7, { grow: 7, b: 40, tb: 0.5 }), P('M566,74 C592,52 622,34 634,-18 C650,32 676,74 692,116 C694,170 670,216 664,270 L606,270 C602,200 580,130 566,74 Z'), P('M592,790 C592,860 570,914 522,948 C530,962 560,952 582,952 C602,952 612,966 630,964 C650,958 672,966 704,960 C710,948 690,934 676,912 C660,880 658,840 658,790 Z')];
    // one meadow that rises behind the trees, so that every root has ground; long shadows away from the low sun
    K.on(K.bg, () => { K.hill([[-80, 690], [120, 680], [300, 690], [500, 682], [720, 668], [900, 660], [1120, 668]], '#d5dc92', '#86b45f', { y0: 670, y1: 1090, seed: 6 });
      const sh = K.canvas(); K.on(sh, (c) => { c.filter = `blur(${Math.round(7 * K.k)}px)`; for (const q of [[[222, 912], [364, 916], [560, 962], [800, 1008], [780, 1032], [520, 990]], [[526, 952], [704, 952], [860, 990], [1120, 1030], [1120, 1070], [820, 1024]], [[40, 772], [130, 752], [250, 776], [240, 790]], [[384, 738], [452, 712], [560, 738], [540, 752]], [[800, 712], [1006, 708], [1130, 728], [1130, 746], [900, 730]]]) K.fill([q], '#3f7a56', { r: 6 }); for (const [x, y, w] of [[1010, 1010, 150], [860, 1060, 190], [700, 1080, 120]]) { c.fillStyle = css('#3f7a56'); c.beginPath(); c.ellipse(x, y, w, w * 0.16, 0.1, 0, 7); c.fill(); } }); K.stamp(sh, K.c, 0.5);
      const r = rng(37); for (let k = 0; k < 120; k++) { const y = 730 + 340 * r() ** 0.7, x = -40 + r() * 1100, h = (6 + 20 * r()) * (0.4 + (y - 700) / 380); K.fill(`M${x - 3},${y} Q${x - 1},${y - h * 0.6} ${x + 6 - r() * 12},${y - h} Q${x + 2},${y - h * 0.5} ${x + 3},${y}Z`, r() > 0.5 ? '#6fa557' : '#eee9a8', { r: 0 }); } });
    K.on(K.fl, () => {
      const COOL = ['#3f8a78', '#58a67c', '#7fc083', '#b7dc9a'];
      leaves(K, crown(9, [[620, 80, 280, 80, 16], [860, 200, 120, 70, 9], [230, 130, 170, 80, 11], [420, 200, 90, 60, 5]], 78), TEAL, 4, { n: 0.8 });
      leaves(K, crown(15, [[230, 120, 170, 60, 14], [96, 320, 74, 74, 11], [180, 240, 90, 50, 7], [390, 250, 50, 50, 4]], 54), COOL, 9);
      leaves(K, crown(5, [[640, 70, 180, 50, 14], [520, 180, 70, 60, 6], [790, 150, 120, 50, 9], [900, 236, 70, 54, 7], [730, 214, 70, 30, 4]], 58), SPRING, 3);
      leaves(K, crown(8, [[452, 566, 26, 18, 4]], 26), ['#8fb96f', '#a5c77b', '#bfd48c', '#dbe3a6'], 6);
      drift(K, 7, [[440, 470], [940, 440], [880, 540], [60, 560], [470, 900], [740, 470]]);
    });
    K.on(K.fig, () => { wood(K, [1, 0, 2, 3], L, { seed: 7, scale: 0.72, bark: ['#2c1c1e', '#473029', '#6a4733', '#98704a'] }); wood(K, [5, 4, 6, 7], Rr, { seed: 17, scale: 0.78 }); });
    K.on(K.fr, () => { leaves(K, [[630, 18, 34], [604, 36, 24], [658, 44, 24], [874, 286, 34], [858, 312, 24], [610, 2, 32], [650, 10, 30], [560, 40, 30], [700, 78, 32], [708, 150, 26], [578, 150, 24], [872, 300, 32], [826, 258, 26], [760, 262, 22]], SPRING, 21, { size: 0.9 }); leaves(K, [[302, 62, 32], [278, 82, 22], [328, 90, 20], [76, 410, 32], [72, 400, 34], [110, 372, 24], [170, 364, 22], [280, 44, 30], [318, 60, 28], [236, 92, 28], [372, 124, 28], [250, 176, 22]], ['#3f8a78', '#58a67c', '#7fc083', '#b7dc9a'], 22, { size: 0.9 }); rootedIn(K, [[214, 366, 926, 932, 30], [520, 706, 964, 970, 34], [40, 130, 772, 742, 10], [390, 460, 728, 690, 6], [800, 1010, 706, 702, 18]], ['#7fbb67', '#9ccb7a', '#d3e8a4'], 4); });
    shade(K, 6, [[296, 220, 34, 100, 20], [630, 210, 36, 120, 24], [200, 408, 90, 20, 10], [700, 330, 110, 24, 12]]);
    // light falls through the crowns in long soft shafts
    K.on(K.bg, (c) => { c.save(); c.filter = `blur(${Math.round(8 * K.k)}px)`; for (const [x, w] of [[120, 50], [420, 70], [800, 60]]) { c.fillStyle = K.grad(x, 200, x + 160, 900, [0, '#fffbe0', 0], [0.4, '#fffbe0', 0.5], [1, '#fffbe0', 0]); K.trace([[[x, 180], [x + w, 180], [x + w + 190, 920], [x + 110, 920]]]); c.fill(); } c.restore(); });
  };
})();
