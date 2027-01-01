// 山 水 火 : land and elements
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, poly, line } = window.Brush;
  // A karst tower in the blue and green manner: azurite crown, malachite body, warm bare foot; lit left face, shaded right face.
  const tower = (K, { x, y, yb = 900, w = 60, foot = 110, lean = 0, seed = 1, pal }) => {
    const r = rng(seed), H = yb - y, n = 26, side = (s) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const e = w * (1 - Math.exp(-t * (s < 0 ? 9 : 7) * (H / 600))) + (foot - w) * t ** 1.7; return [x + lean * t + s * e * (1 + 0.2 * fbm(t * 11, s * 3, seed)), y + H * t]; });
    const l = side(-1), rr = side(1), out = [...l.slice().reverse(), ...rr]; let q = 0; const ridge = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; q += (r() - 0.46) * w * 0.3; return [x + lean * t + clamp(q, -w * 0.3, w * 0.45) + w * 0.12 * t, y + H * t]; });
    const lit = ramp([0, pal[0]], [0.16, pal[1]], [0.5, pal[2]], [1, pal[3]]), sh = ramp([0, pal[4]], [0.3, pal[5]], [0.75, pal[6]], [1, pal[3]]);
    const gl = (c, p0) => { c.fillStyle = K.grad(0, y, 0, yb, ...p0); c.fillRect(-100, y - 20, 1300, H + 60); };
    K.form((c) => K.fill([out], '#000', { r: 6, seed: 2, wl: 26 }), (c) => {
      gl(c, [[0, pal[0]], [0.16, pal[1]], [0.5, pal[2]], [1, pal[3]]]);
      K.dabs({ box: [x - foot * 1.1, y, x + foot, yb], n: Math.round(H * w / 90), len: 54, w: 7, dir: (X, Y) => 1.75 + 0.35 * fbm(X / 30, Y / 40, seed), col: (X, Y) => lit((Y - y) / H + 0.16 * fbm(X / 26, Y / 60, seed)), a: 0.6, dry: 0.45, seed });
      K.form((m) => K.fill([[...ridge, [x + foot * 2, yb], [x + foot * 2, y - 40], [x, y - 40]]], '#000', { r: 7, seed: 5, wl: 22 }), (m) => { gl(m, [[0, pal[4]], [0.3, pal[5]], [0.75, pal[6]], [1, pal[3]]]); K.dabs({ box: [x - w, y, x + foot, yb], n: Math.round(H * w / 120), len: 60, w: 7, dir: (X, Y) => 1.35 + 0.3 * fbm(X / 30, Y / 40, seed), col: (X, Y) => sh((Y - y) / H + 0.14 * fbm(X / 26, Y / 60, seed)), a: 0.6, dry: 0.45, seed: seed + 3 }); });
      // hemp-fibre strokes falling from the ridge on both faces
      for (let k = 0; k < Math.round(H / 42); k++) { const t = 0.06 + 0.8 * k / (H / 42), b = ridge[Math.min(n, Math.round(t * n))], s = k % 2 ? 1 : -1, L = 46 + r() * 50; K.pull(line(`M${b[0] + s * 3},${b[1]} q${s * w * 0.3},${L * 0.3} ${s * w * (0.4 + r() * 0.3)},${L}`), (u) => 3.6 * (1 - u) + 0.6, s > 0 ? mix(pal[4], '#0f2f44', 0.45) : pal[5], { a: 0.55 * (1 - t * 0.55), dry: 0.35, seed: seed + k, n: 4 }); }
      // ink contour along the crown
      const crown = [...l.slice(0, 15).reverse(), ...rr.slice(0, 12)]; K.pull(window.Brush.rough(crown, 6, 26, 2), (t) => 5 * Math.sin(Math.PI * t) ** 0.6 + 0.5, '#143a52', { a: 0.9, dry: 0.25, seed, n: 6 });
    });
  };
  const AZ = ['#2c6f96', '#3a8ca0', '#4d9c86', '#7b8c47', '#143a5c', '#1b566c', '#387664'];
  const GR = ['#3d8f8e', '#56a088', '#6aa06f', '#7c8d47', '#1a515e', '#2a6b66', '#54855a'];
  const pine = (K, x, y, h, col) => { for (let k = 0; k < 5; k++) { const t = k / 5, w = h * (0.09 + 0.2 * t), Y = y - h + h * 0.84 * t; K.fill(`M${x},${Y - h * 0.1} Q${x + w * 0.4},${Y + h * 0.12} ${x + w},${Y + h * 0.19} Q${x},${Y + h * 0.15} ${x - w},${Y + h * 0.19} Q${x - w * 0.4},${Y + h * 0.12} ${x},${Y - h * 0.1}Z`, col, { r: 1.5 }); } K.fill(`M${x - h * 0.02},${y - h * 0.2}h${h * 0.04}V${y}h${-h * 0.04}Z`, col, { r: 0 }); };
  window.Draw.山 = async (K) => {
    const A = window.Art, L = A.land, DAY = ['#a9c3cf', '#d3dcd8', '#f8e9d2', '#fffbee'];
    K.ground([[0, '#a9d3d3'], [0.34, '#dcebd9'], [0.62, '#fbe9c6'], [1, '#f8d9b4']], { seed: 4 });
    K.on(K.bg, () => { K.glow(760, 210, 420, '#fff3cf', 0.8); K.circle(716, 196, 62, '#fffaea', 1);
      K.hill([[-80, 640], [60, 560], [170, 600], [300, 520], [420, 590], [600, 560], [720, 600], [900, 530], [1100, 610]], '#c3d3c4', '#fbe9c6', { y0: 520, y1: 800, seed: 3, a: 0.75 }); });
    await K.svg(K.bg, L.paint(L.streaks(4, 6, -60, 20, 1100, 160, '#f2f7ea', 0.6)) + L.paint(L.cumulus(1030, 700, 420, 300, 12, DAY, { n: 30, size: 1.2 }) + L.cumulus(-10, 660, 340, 200, 31, DAY, { n: 24, size: 1.2 })) + L.mist(510, 700, 760, 90, '#fdf0d4', 1)
      // pale slopes close the gap under the ridge; the feet stand in mist
      + L.paint(L.range(5, 800, 90, '#cfdcc8', { x0: -200, x1: 1300, foot: 190 }) + L.range(9, 880, 60, '#d9e0c8', { x0: -200, x1: 1300, foot: 190 })) + L.mist(510, 930, 800, 90, '#fff8e8', 1) + L.mist(200, 890, 300, 46, '#fffaf0', 1) + L.mist(850, 916, 300, 50, '#fffaf0', 1) + L.mist(520, 850, 330, 40, '#fffaf0', 0.9)
      + [[640, 420, 1.5], [694, 392, 1.1], [676, 452, 0.9], [330, 330, 1.2], [296, 360, 0.9]].map(([x, y, k]) => L.bird(x, y, k, '#2b5c6a')).join('') + L.edge(L.leaves(20, 1090, 150, 60, ['#4f8f78', '#7fb58a', '#bcd8a0'], 3) + L.leaves(1040, 1096, 160, 70, ['#4f8f78', '#7fb58a', '#bcd8a0'], 5) + L.pines(3, [[90, 1070, 90], [964, 1076, 100], [1010, 1080, 70]], '#4f8f82', '#8fbf9a')) + L.mist(510, 1060, 700, 40, '#fff6e2', 0.8));
    K.on(K.fig, () => {
      const cut = (d, fn) => K.form(() => K.fill(d, '#000', { r: 5 }), fn);
      cut('M300,20 H720 L640,690 Q520,690 400,740 Z', () => { tower(K, { x: 506, y: 34, yb: 800, w: 66, foot: 104, lean: 10, seed: 12, pal: AZ }); tower(K, { x: 474, y: 300, yb: 800, w: 40, foot: 70, lean: -6, seed: 21, pal: AZ }); tower(K, { x: 560, y: 420, yb: 800, w: 38, foot: 74, lean: 14, seed: 24, pal: GR }); });
// snow lies on the face of each summit, inside its dark contour
      const snow = (x, y, k, lean, sd) => { const r = rng(sd), q = (a, b) => [x + (a * 0.86 + b * lean) * k, y + b * k]; K.c.globalCompositeOperation = 'source-atop';
        K.fill([[q(1, 20), q(12, 44), q(24, 84), q(31, 126), q(20, 106), q(13, 146), q(3, 112), q(-5, 166), q(-13, 118), q(-21, 140), q(-25, 104), q(-18, 66), q(-9, 38)]], '#f8f8ef', { r: 4, wl: 16, seed: sd }); K.fill([[q(2, 24), q(12, 46), q(24, 84), q(31, 126), q(20, 106), q(14, 138), q(9, 100), q(12, 74), q(4, 52)]], '#a8c8d4', { r: 4, wl: 16, seed: sd });
        K.c.globalCompositeOperation = 'source-over'; };
      snow(507, 40, 1, 0.02, 3);
      cut('M700,290 H1000 V800 Q900,900 800,888 Q730,870 720,700 Z', () => { tower(K, { x: 838, y: 312, yb: 930, w: 64, foot: 92, lean: -16, seed: 33, pal: AZ }); tower(K, { x: 800, y: 520, yb: 930, w: 40, foot: 70, lean: -10, seed: 36, pal: AZ }); tower(K, { x: 866, y: 610, yb: 930, w: 36, foot: 50, lean: -14, seed: 39, pal: GR }); });
      cut('M100,400 H330 L330,800 Q280,826 250,846 Q180,876 130,820 Z', () => { tower(K, { x: 212, y: 412, yb: 900, w: 62, foot: 100, lean: 8, seed: 43, pal: AZ }); tower(K, { x: 182, y: 640, yb: 900, w: 34, foot: 60, seed: 48, pal: GR }); });
      snow(837, 320, 0.86, -0.02, 5);
      // stroke 2 is one piece of rock: the left peak's shoulder runs down, round the corner and out along the foothill
      const spine = [[222, 430], [252, 486], [262, 548], [286, 590], [296, 640], [326, 676], [360, 690], [404, 664], [440, 672], [486, 640], [520, 648], [560, 668], [604, 650], [650, 620], [694, 604], [732, 622], [780, 634], [850, 642]];
      const body = [...spine, [846, 714], [770, 724], [690, 732], [620, 750], [540, 764], [460, 776], [390, 794], [320, 818], [256, 846], [210, 850], [150, 800], [170, 640], [200, 480]];
      K.form(() => K.fill([body], '#000', { r: 9, wl: 30, seed: 4 }), (c) => {
        const H = (x, y) => clamp((y - lerp(470, 610, clamp((x - 240) / 200))) / lerp(360, 130, clamp((x - 240) / 200)));
        const col = ramp([0, AZ[1]], [0.25, '#45917f'], [0.6, '#5d9468'], [1, '#78894a']), dk = ramp([0, AZ[5]], [0.5, '#2b6a66'], [1, '#55804f']);
        c.fillStyle = window.Brush.css('#4a8a78'); c.fillRect(0, 0, 1100, 1100);
        K.dabs({ box: [140, 430, 870, 870], n: 3200, len: 48, w: 7, dir: (x, y) => (x < 300 ? 1.5 : 1.15) + 0.5 * fbm(x / 60, y / 60, 3), col: (x, y) => col(H(x, y) + 0.2 * fbm(x / 30, y / 40, 5)), a: 0.65, dry: 0.4, seed: 51 });
        // every bump of the crest has a lit left face and a shaded right face
        for (const [x, y, w, h] of [[254, 500, 46, 180], [300, 628, 50, 170], [404, 664, 56, 120], [486, 640, 60, 130], [604, 648, 48, 110], [694, 604, 66, 130]]) { const f = `M${x},${y - 14} C${x + w * 0.3},${y + h * 0.2} ${x + w * 0.1},${y + h * 0.5} ${x + w * 0.5},${y + h} L${x + w * 1.5},${y + h} C${x + w * 1.1},${y + h * 0.5} ${x + w * 0.9},${y + h * 0.15} ${x},${y - 14}Z`; K.form(() => K.fill(f, '#000', { r: 7, seed: x }), (m) => { K.dabs({ box: [x - 10, y - 20, x + w * 1.6, y + h], n: 260, len: 46, w: 7, dir: () => 1.1, col: (X, Y) => dk(H(X, Y) + 0.15 * fbm(X / 30, Y / 40, 6)), a: 0.8, dry: 0.3, seed: x }); }); for (let k = 0; k < 3; k++) K.pull(line(`M${x - 4 - k * 3},${y + 14 + k * 22} q${-w * 0.14},${h * 0.16} ${-w * 0.36},${h * 0.3}`), (t) => 3 * (1 - t) + 0.5, '#256069', { a: 0.5, dry: 0.3, seed: x + k, n: 4 }); }
        K.pull(window.Brush.rough(window.Brush.catmull(spine, 6), 9, 30, 4), (t) => 3.6 + 1.6 * Math.sin(t * 17), '#143a52', { a: 0.85, dry: 0.28, seed: 7, n: 6, taper: false });
      });
      K.form(() => K.fill('M100,400 H246 C250,560 236,700 300,800 Q280,826 250,846 Q180,876 130,820 Z', '#000', { r: 5 }), () => { tower(K, { x: 212, y: 412, yb: 900, w: 62, foot: 100, lean: 8, seed: 43, pal: AZ }); tower(K, { x: 176, y: 620, yb: 900, w: 34, foot: 60, seed: 48, pal: GR }); });
      snow(213, 420, 0.8, 0.02, 7);
      // pines on the ledges give the scale
      for (const [x, y, h] of [[300, 660, 30], [318, 674, 24], [470, 648, 28], [556, 664, 26], [574, 660, 32], [676, 608, 30], [748, 624, 28], [766, 628, 22], [396, 664, 26]]) pine(K, x, y + 12, h, '#17414c');
    });
    await K.svg(K.fr, L.mist(190, 886, 190, 38, '#fffaf0', 1) + L.mist(850, 944, 190, 42, '#fffaf0', 1) + L.mist(480, 840, 150, 26, '#fffaf0', 0.8));
    K.on(K.fl, () => { for (const [x0, x1, y, w] of [[250, 640, 800, 13], [560, 800, 770, 10]]) K.pull(line(`M${x0},${y} C${lerp(x0, x1, 0.3)},${y - 18} ${lerp(x0, x1, 0.7)},${y - 6} ${x1},${y - 26}`), (t) => w * Math.sin(Math.PI * t) ** 0.5, '#fffaf0', { a: 0.9, dry: 0.3, seed: y }); });
  };

  window.Draw.水 = (K) => {
    K.ground([[0, '#1d5266'], [0.45, '#123f54'], [1, '#0d2f45']], { seed: 8, amt: 0.014 });
    const s0 = 'M464,38 C504,32 548,60 576,98 C592,122 574,170 566,230 C556,320 558,420 556,520 C556,640 568,740 568,810 C568,880 546,954 498,966 C470,968 452,930 430,896 C404,866 368,842 324,808 C310,784 338,768 362,780 C400,796 440,804 456,790 C474,772 466,700 470,600 C474,480 472,340 472,230 C472,180 464,150 444,122 C426,92 430,44 464,38 Z';
    const s1 = 'M120,404 C150,376 220,384 290,370 C330,360 350,332 396,334 C432,340 460,376 458,408 C448,440 436,470 420,510 C390,590 330,680 240,750 C190,786 140,816 92,822 C74,812 84,790 104,776 C190,706 260,620 300,520 C316,480 328,450 334,438 C290,440 250,460 206,464 C170,460 124,436 120,404 Z';
    const s2 = 'M724,190 C760,178 816,210 842,250 C860,284 834,308 796,318 C730,360 650,430 590,478 C566,490 552,470 564,452 C630,380 700,310 716,250 C718,230 706,202 724,190 Z';
    const s3 = 'M520,372 C540,378 556,410 590,446 C650,510 720,578 780,604 C840,632 920,660 1000,690 C1022,704 1014,726 990,734 C940,746 880,756 820,762 C784,758 750,720 710,668 C640,580 560,480 520,420 C508,396 510,376 520,372 Z';
    const C = ['#2f93aa', '#57b6c2', '#8ed6d2', '#c9efe4', '#fafdf3'];
    const rip = (i, t0, t1, s, hw, col, ph = 0) => { const A = (u) => s + 0.13 * Math.sin(u * 7 + ph), h = (u) => hw * Math.sin(Math.PI * u) ** 0.6; K.fill(K.band(i, t0, t1, (u) => A(u) + h(u), (u) => A(u) - h(u)), col, { r: 3, seed: 6 }); };
    // clear water: deeper in the middle of the current, pale at the banks, a broken edge of foam
    const water = (i, ds, list) => { const each = () => ds.forEach((d) => K.fill(d, '#000', { r: 5, wl: 30 })); const m0 = K.canvas(); K.on(m0, each); const R = K.relief(m0), A = (x, y) => K.near(i, x, y).ang;
      K.form(each, (c) => { c.fillStyle = window.Brush.css(C[4]); c.fillRect(-100, -100, 1300, 1300); });
      // the water itself sits inside the foam, its bank eaten into by the surface
      K.form((m) => { m.fillStyle = '#000'; ds.forEach((d) => { K.trace(K.P(d, 5, 1, 30)); m.fill(); }); m.globalCompositeOperation = 'destination-out'; ds.forEach((d, k) => { if (k) return; m.lineWidth = 15; K.trace(K.P(d, 5, 1, 30).map((p) => window.Brush.rough(p, 13, 24, i + 5))); m.stroke(); }); m.globalCompositeOperation = 'source-over'; }, (c) => { c.fillStyle = window.Brush.css(C[1]); c.fillRect(-100, -100, 1300, 1300);
        K.dabs({ n: 2600, len: 110, w: 8, dir: (x, y) => A(x, y) + 0.22 * fbm(x / 60, y / 60, i), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const v = clamp(q.d / 40) + 0.45 * fbm(x / 34, y / 70, i + 3); return v > 0.75 ? mix(C[1], C[0], clamp((v - 0.6) * 1.9)) : v > 0.35 ? mix(C[2], C[1], clamp(v * 1.2)) : C[2]; }, a: 0.6, dry: 0.3, seed: i + 2 });
        list.forEach((l) => rip(i, ...l)); }); };
    const curl = (x, y, R, a0, dir, col, w, turns = 1.5) => { const p = Array.from({ length: 50 }, (_, k) => { const t = k / 49, a = a0 + dir * t * turns * 6.283, r = R * (1 - t * 0.86); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }); K.pull(p, (t) => w * (1 - t * 0.6), col, { a: 1, dry: 0, seed: x, n: 14 }); };
    K.on(K.bg, () => { K.glow(250, 20, 760, '#3f8b97', 0.55); for (const [x, y, rx, ry, a] of [[120, 250, 190, 60, 0.3], [900, 480, 200, 60, 0.28], [170, 960, 230, 60, 0.3], [820, 940, 260, 70, 0.3]]) { K.c.save(); K.c.translate(x, y); K.c.scale(1, ry / rx); K.c.fillStyle = K.radial(0, 0, rx, [0, '#08263a', a], [0.7, '#08263a', a * 0.6], [1, '#08263a', 0]); K.c.fillRect(-rx, -rx, 2 * rx, 2 * rx); K.c.restore(); } });
    // spray: deeper, softer water thrown off the ends of the strokes, always behind them
    K.on(K.fl, () => {
      const P = ['#22687c', '#2f7f90', '#1d5a70'], Q = ['#2f7f90', '#4a9aa4'];
      K.swoosh('M470,90 C380,-10 230,10 190,110 C170,180 240,210 270,160 C284,126 250,110 236,132', 40, P, { seed: 3 }); K.swoosh('M560,70 C640,-30 800,0 830,90', 24, Q, { seed: 5 });
      K.swoosh('M150,440 C40,420 -10,500 30,580 C60,630 120,600 100,560', 30, P, { seed: 7 });
      K.swoosh('M110,800 C40,830 -10,890 10,960', 30, P, { seed: 9 }); K.swoosh('M130,806 C100,870 110,930 160,980', 20, Q, { seed: 10 }); K.swoosh('M96,800 C40,800 0,820 -40,870', 16, Q, { seed: 12 });
      K.swoosh('M980,706 C1040,740 1070,800 1040,870 C1016,910 970,890 984,860', 30, P, { seed: 11 }); K.swoosh('M940,730 C980,790 980,850 940,910', 20, Q, { seed: 14 }); K.swoosh('M980,700 C1030,690 1060,660 1080,620', 15, Q, { seed: 16 });
      K.swoosh('M830,240 C920,180 1010,230 1000,320 C990,380 920,370 930,320', 32, P, { seed: 13 }); K.swoosh('M420,880 C360,930 340,990 380,1040', 22, P, { seed: 18 }); K.swoosh('M540,930 C600,980 660,990 700,970', 16, Q, { seed: 19 });
      for (const [x, y, s, a, c] of [[330, 250, 9, 2.4], [300, 300, 5, 2], [680, 130, 8, -1], [900, 130, 11, -0.6, 1], [940, 90, 6, -0.6, 1], [60, 360, 8, 3.6], [48, 720, 9, 2.3, 1], [20, 760, 6, 2.3, 1], [70, 900, 10, 2, 1], [200, 880, 8, 1, 1], [170, 930, 5, 1.2, 1], [1020, 620, 10, -0.5, 1], [1050, 580, 6, -0.4, 1], [1010, 800, 9, 0.6, 1], [930, 820, 7, 1, 1], [900, 800, 5, 1.2, 1], [620, 900, 7, 0.9], [330, 940, 7, 2.4]]) K.drop(x, y, s, a + 3.14, c ? '#d6f2ea' : '#5db4b9');
    });
    K.on(K.fig, () => {
      // the falling ends of 2 and 4 break into fingers of spray
      const f1 = ['M150,760 C110,780 70,790 20,796 C12,802 20,810 30,810 C80,812 130,806 180,780 Z', 'M150,776 C130,812 104,840 70,866 C66,876 76,880 86,874 C130,850 168,816 196,770 Z'];
      const f3 = ['M930,666 C980,680 1020,680 1056,664 C1064,668 1062,676 1054,682 C1020,708 980,716 930,716 Z', 'M930,720 C970,736 1000,756 1020,786 C1018,796 1008,796 1000,788 C970,766 920,752 880,750 Z'];
      water(1, [s1, ...f1], [[0.02, 0.6, 0.15, 0.13, C[3], 2], [0.24, 0.98, -0.3, 0.14, C[4], 3], [0.5, 0.96, 0.4, 0.09, C[3], 1]]);
      water(0, [s0], [[0.05, 0.5, -0.25, 0.14, C[3], 2], [0.2, 0.84, 0.25, 0.14, C[4], 3], [0.5, 0.86, -0.4, 0.1, C[3], 0]]);
      water(2, [s2], [[0.1, 0.95, -0.1, 0.16, C[4], 2], [0.15, 0.7, 0.42, 0.1, C[3], 2]]);
      water(3, [s3, ...f3], [[0.06, 0.97, 0.15, 0.15, C[4], 2], [0.3, 0.9, -0.35, 0.1, C[3], 1]]);
      curl(470, 876, 26, 0.4, 1, C[4], 5);
    });
  };

  window.Draw.火 = (K) => {
    K.ground([[0, '#1c1838'], [0.55, '#301b3c'], [1, '#431f38']], { seed: 5, amt: 0.012 });
    const s2 = 'M552,-22 C546,40 586,96 578,166 C572,220 560,256 560,310 C576,286 588,268 590,240 C610,306 588,372 568,424 C556,474 548,524 528,584 C500,672 440,752 350,812 C290,852 220,882 146,890 C128,884 134,866 156,854 C200,832 236,806 252,772 C260,752 256,730 264,706 C276,734 296,742 318,732 C352,706 372,668 378,628 C382,606 376,592 384,566 C396,590 410,594 422,580 C440,520 446,440 446,360 C446,290 450,240 438,196 C424,164 414,140 418,116 C424,90 452,84 478,74 C514,60 540,36 552,-22 Z';
    const s3 = 'M500,496 C520,500 534,530 560,562 C584,592 612,616 634,620 C648,612 648,596 642,574 C672,600 686,636 704,668 C724,696 750,714 776,716 C796,712 800,696 796,672 C824,702 838,744 862,778 C886,808 918,830 950,852 C966,866 960,888 936,892 C880,900 820,906 758,908 C720,900 690,856 650,800 C590,716 536,620 498,556 C490,530 488,498 500,496 Z';
    const s0 = 'M168,244 C176,308 236,340 284,376 C330,406 372,446 364,500 C360,540 330,562 304,552 C262,536 232,474 198,424 C168,384 156,310 168,244 Z';
    const s1 = 'M838,124 C826,200 850,266 838,328 C828,374 780,376 730,410 C680,440 630,484 596,498 C568,502 562,476 580,456 C630,400 686,350 690,304 C694,270 712,246 744,234 C790,216 824,186 838,124 Z';
    const L = ['#f47231', '#fb9a3a', '#fdbb46', '#fff0bd'];
    const tongues = (d, col, dark, seed, r = 7) => K.form(() => K.fill(d, '#000', { r, wl: 50 }), (c) => { c.fillStyle = window.Brush.css(col); c.fillRect(-100, -100, 1300, 1300); K.dabs({ n: 700, len: 90, w: 11, dir: (x, y) => -1.57 + 0.7 * fbm(x / 110, y / 110, seed), col: (x, y) => mix(col, dark, clamp(0.5 + 0.8 * fbm(x / 70, y / 110, seed))), a: 0.5, seed }); });
    K.on(K.bg, () => { K.glow(510, 640, 560, '#8e2f33', 0.45); });
    // the blaze behind: low dark flames, quiet against the strokes
    K.on(K.fl, () => {
      const deep = K.canvas(); K.on(deep, () => { tongues('M60,930 C10,820 60,740 50,640 C100,690 130,720 150,700 C160,640 110,600 110,500 C170,560 240,600 250,680 C300,640 330,580 300,480 C360,520 400,600 396,690 C440,620 470,540 440,420 C540,520 570,600 560,700 C600,640 640,580 620,500 C690,560 720,620 716,700 C770,660 820,600 800,470 C880,540 900,640 890,720 C930,690 960,650 960,580 C1010,660 1040,800 980,930 C820,1010 240,1010 60,930 Z', '#6a2036', '#521b36', 3);
      tongues('M150,940 C110,860 150,800 140,730 C190,770 220,800 240,780 C290,740 300,700 300,640 C350,700 370,760 360,820 C430,760 470,700 470,600 C540,690 560,760 550,820 C600,790 640,740 640,690 C690,750 700,800 690,840 C760,810 800,760 810,690 C860,760 880,860 830,950 C700,990 300,990 150,940 Z', '#6c2436', '#521d34', 4); }); deep.globalCompositeOperation = 'destination-out'; const g = deep.createLinearGradient(0, 700, 0, 985); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); deep.fillStyle = g; deep.fillRect(-100, 700, 1300, 500); K.stamp(deep, K.c, 0.7);
      const lick = (x, y, h, l, w) => `M${x - w},${y} C${x - w * 1.3},${y - h * 0.3} ${x - w * 0.1 + l * 0.2},${y - h * 0.46} ${x + l * 0.4 - w * 0.3},${y - h * 0.68} C${x + l * 0.6},${y - h * 0.82} ${x + l * 0.8},${y - h * 0.92} ${x + l},${y - h} C${x + l * 0.7 + w * 0.5},${y - h * 0.8} ${x + l * 0.2 + w * 1.3},${y - h * 0.62} ${x + w * 1.1},${y - h * 0.38} C${x + w * 1.35},${y - h * 0.2} ${x + w * 1.1},${y} ${x + w * 0.9},${y + 20}Z`;
      for (const [x, y, h, l, w] of [[300, 790, 190, -40, 34], [410, 660, 170, 26, 30], [660, 660, 180, 30, 30], [780, 760, 190, -20, 36], [880, 850, 170, 36, 32], [190, 860, 150, -30, 28], [540, 120, 170, 60, 34], [270, 400, 130, -24, 26], [780, 270, 150, 46, 26]]) K.form(() => K.fill(lick(x, y, h, l, w), '#000', { r: 4 }), (c) => { c.fillStyle = K.grad(0, y, 0, y - h, [0, '#5a1f36'], [0.5, '#7c2b36'], [1, '#64213a']); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [x - 90, y - h - 10, x + 110, y + 20], n: 130, len: 60, w: 7, dir: (X, Y) => -1.5 + 0.5 * fbm(X / 40, Y / 60, 2), col: (X, Y) => mix('#742834', '#5f2038', clamp((y - Y) / h + 0.3 * fbm(X / 24, Y / 40, 4))), a: 0.6, seed: x }); });
      const r = rng(9); for (const [x, y, s] of [[300, 210, 9], [660, 110, 8], [640, 250, 6], [912, 330, 9], [100, 440, 8], [392, 330, 6], [930, 480, 8], [60, 250, 6], [330, 90, 6], [930, 150, 6], [200, 130, 5], [740, 40, 5], [392, 500, 6], [690, 470, 6]]) K.fill(`M${x},${y - s * 2.6} Q${x + s * 1.3},${y - s * 0.3} ${x + s * 0.2},${y + s} Q${x - s * 1.2},${y} ${x},${y - s * 2.6}Z`, r() > 0.45 ? L[2] : L[1]);
    });
    const flame = (i, d) => {
      const inner = (e, dx, dy) => (c) => { const ps = K.P(d, 4); K.trace(ps); c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = e * 2; K.trace(ps); c.stroke(); c.globalCompositeOperation = 'destination-in'; K.trace(ps.map((p) => p.map(([x, y]) => [x + dx, y + dy]))); c.fill(); c.globalCompositeOperation = 'source-over'; };
      const coat = (col, dark, n, seed) => () => { K.c.fillStyle = window.Brush.css(col); K.c.fillRect(-100, -100, 1300, 1300); K.dabs({ n, len: 76, w: 7, dir: (x, y) => K.near(i, x, y).ang + 0.2 * fbm(x / 60, y / 60, 3), col: (x, y) => { const q = K.near(i, x, y); return q.d > 110 ? null : mix(col, dark, clamp(0.35 + 0.6 * fbm(x / 50, y / 50, seed))); }, a: 0.6, seed }); };
      K.form(() => K.fill(d, '#000', { r: 4 }), coat(L[0], '#ea6226', 600, 1 + i)); K.form(inner(9, 2, 12), coat(L[1], '#f48230', 500, 11 + i)); K.form(inner(18, 4, 28), coat(L[2], '#f5922c', 400, 21 + i)); K.form(inner(30, 4, 50), coat(L[3], '#ffdd85', 250, 31 + i));
      for (const [s0, t0, t1, w, col] of [[0.25, 0.3, 0.8, 4, '#fbc25a'], [-0.3, 0.45, 0.95, 3.4, '#fbc25a'], [0.0, 0.12, 0.5, 3, '#ffd988']]) K.pull(K.path(i, t0, t1, (u) => s0 + 0.16 * Math.sin(u * 7 + i)), (t) => w * Math.sin(Math.PI * t) + 0.3, col, { a: 0.9, dry: 0.1, seed: i + w * 10, n: 7 });
    };
    K.on(K.fig, () => { flame(0, s0); flame(1, s1); flame(3, s3); flame(2, s2); });
  };
})();
