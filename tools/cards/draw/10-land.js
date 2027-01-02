// 山 : land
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
})();
