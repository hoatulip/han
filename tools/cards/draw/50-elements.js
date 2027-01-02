// 水 火 : elements in a real place. No contour lines; each object lights what is around it.
(() => {
  const { rng, fbm, lerp, clamp, mix, ramp, css } = window.Brush;
  const blob = (x, y, w, h, r, n = 9) => `M${Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, k = 0.82 + r() * 0.36; return `${(x + Math.cos(a) * w * k).toFixed(1)},${(y + Math.sin(a) * h * k).toFixed(1)}`; }).join(' L')}Z`;
  /** a wet rock: dark base, moonlit or firelit top */
  const rock = (K, x, y, w, h, [dk, md, lt], seed, lx = -0.3) => { const r = rng(seed), d = blob(x, y, w, h, r); K.form(() => K.fill(d, '#000', { r: 3 }), (c) => { c.fillStyle = window.Brush.css(md); c.fillRect(-100, -100, 1300, 1300); K.fill(blob(x + w * 0.25, y + h * 0.45, w * 1.1, h * 0.75, r), dk, { r: 4 }); K.fill(blob(x + w * lx, y - h * 0.55, w * 0.7, h * 0.42, r), lt, { r: 4 }); }); };
  window.Elements = { blob, rock };

  // 水 : a river seen from a height under the moon; side currents between dark rocks
  window.Draw.水 = async (K) => {
    const A = window.Art, L = A.land;
    const night = ['#20565c', '#3c8079', '#8fc4a0'];
    K.sky([[0, '#18305e'], [0.18, '#2c5580'], [0.3, '#4d7f93'], [1, '#2a5f68']]);
    await K.svg(K.bg, L.halo(850, 20, 330, '#cfe3d8', 0.75) + L.disc(850, 20, 50, '#fdf6da') + L.stars(4, 26, -50, 700, -50, 60, '#fdf2cf', 1)
      + L.paint(L.range(5, 150, 90, '#2f5c7c', { x0: -200, x1: 1300, foot: 120, end: 0.6 }) + L.peak(330, 330, 420, 330, '#2d5f74', 21, { dark: '#204b64', cuts: 18, end: 0.5, cap: '#9dc0c4', capT: 0.14 }) + L.peak(720, 330, 430, 300, '#2d5f74', 24, { dark: '#204b64', cuts: 18, end: 0.5 }) + L.peak(60, 330, 380, 230, '#386c7c', 27, { dark: '#295568', cuts: 12, end: 0.5 }) + L.peak(1030, 340, 380, 240, '#386c7c', 29, { dark: '#295568', cuts: 12, end: 0.5 }))
      + L.mist(160, 300, 400, 40, '#8fb9bd', 0.4) + L.mist(900, 300, 400, 40, '#8fb9bd', 0.4)
      + L.paint(L.peak(505, 560, 560, 620, '#28596a', 33, { dark: '#17414f', cuts: 30, from: 0.5, end: 0.2 })));
    // the valley floor: terraces stepping down toward us, dark and quiet
    K.on(K.bg, () => {
      K.hill([[-80, 300], [120, 286], [300, 252], [420, 262], [505, 290], [590, 268], [720, 262], [900, 292], [1120, 310]], '#21575f', '#1d4d57', { y0: 120, y1: 520, seed: 3, a: 0.97 });
      K.hill([[-80, 470], [120, 500], [330, 560], [500, 590], [700, 520], [900, 470], [1120, 450]], '#1f5459', '#184650', { y0: 450, y1: 760, seed: 4, a: 0.96 });
      K.hill([[-80, 790], [100, 820], [300, 880], [520, 940], [760, 850], [960, 780], [1120, 760]], '#1b4b52', '#123846', { y0: 760, y1: 1090, seed: 5, a: 0.97 });
      // short strokes of grass catching the moon
      K.dabs({ box: [-60, 200, 1086, 1090], n: 900, len: 30, w: 6, dir: (x, y) => -0.1 + 0.5 * fbm(x / 130, y / 90, 3), col: (x, y) => { const v = fbm(x / 120, y / 60, 8); return v > 0.2 ? '#2a6866' : v < -0.3 ? '#133a47' : null; }, a: 0.35, seed: 6 });
    });
    const woods = L.pines(3, [[40, 372, 92], [84, 384, 70], [300, 330, 58], [330, 326, 44], [960, 372, 96], [1010, 392, 74], [914, 360, 56], [640, 300, 40], [60, 640, 110], [18, 660, 84], [700, 880, 90], [744, 900, 66], [1000, 900, 120], [950, 916, 80], [1050, 930, 90], [650, 480, 0.1]], '#123f49', '#3d7d78');
    await K.svg(K.bg, L.edge(woods + L.house(228, 372, 0.72, { roof: '#7d3b3a', wall: '#c9b48e', lit: true }) + L.pines(8, [[150, 388, 60], [292, 392, 48]], '#123f49', '#3d7d78')) + L.halo(228, 356, 70, '#ffcf7a', 0.35));
    // channel: every stroke a current with its own banks; rocks bite into the edge
    const cur = [K.limb(0, { grow: 12, a: 20, ta: 0.9, w: (t) => 0.95 + 0.3 * t }), K.limb(1, { grow: 11, a: 18, b: 26, w: (t) => 0.95 + 0.35 * t }), K.limb(2, { grow: 13, a: 16 }), K.limb(3, { grow: 11, b: 22, w: (t) => 1 + 0.12 * t })];
    const rocks = []; const r = rng(14); cur.forEach((_, i) => { const n = [9, 6, 3, 6][i]; for (let k = 0; k < n; k++) for (const s of [1, -1]) if (r() > 0.28) { const t = (k + 0.3 + r() * 0.5) / n, w = 15 + r() * 17, [x, y] = K.at(i, t, s, 15 + w * 0.5); if (cur.some((_, j) => j !== i && K.near(j, x, y).d < 52)) continue; rocks.push([x, y, w, w * (0.6 + r() * 0.2), 100 + i * 20 + k * 2 + (s > 0 ? 1 : 0)]); } });
    const mask = K.canvas(); K.on(mask, (c) => { cur.forEach((d) => K.fill(d, '#000', { r: 9, wl: 30 })); K.fill('M530,390 L600,440 L640,500 L560,520 L530,470Z', '#000', { r: 3 }); c.globalCompositeOperation = 'destination-out'; rocks.forEach(([x, y, w, h, s]) => K.fill(blob(x, y, w, h, rng(s)), '#000', { r: 3 })); c.globalCompositeOperation = 'source-over'; });
    K.on(K.fl, (c) => {
      const tint = (col, blur, dx, dy, al) => { const g = K.canvas(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${Math.max(1, Math.round(blur * K.k))}px)`; g.drawImage(mask.canvas, dx * K.k, dy * K.k); g.restore(); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(-200, -200, 1500, 1500); K.stamp(g, c, al); };
      // each current lies in a gully: wide soft shade, a damp bank on the side away from the moon, moonlight on the far lip
      tint('#0b2a36', 30, -6, -4, 0.75); tint('#0b2a36', 12, -4, -5, 0.75); tint('#4f9a94', 16, 16, 20, 0.3); tint('#0f3540', 4, -2, -3, 0.9);
      for (const [x, y, w, h, q] of [[92, 424, 54, 46, 3], [66, 462, 34, 26, 4], [826, 214, 62, 50, 5], [770, 168, 40, 32, 6], [880, 262, 40, 28, 7], [1022, 716, 58, 44, 8], [1062, 760, 40, 28, 9], [74, 812, 50, 38, 10], [30, 850, 36, 26, 11], [600, 940, 54, 36, 12], [330, 840, 42, 28, 13]]) { K.c.fillStyle = css('#0b2a36', 0.5); K.c.beginPath(); K.c.ellipse(x + 8, y + h * 0.7, w * 1.25, h * 0.5, 0, 0, 7); K.c.fill(); rock(K, x, y, w, h, ['#173741', '#35606a', '#7fb0aa'], q); }
      rocks.forEach(([x, y, w, h, s]) => rock(K, x, y, w, h, ['#173741', '#35606a', '#79a7a4'], s));
    });
    const R = K.relief(mask);
    K.form(() => K.stamp(mask), (c) => {
      c.fillStyle = '#7cc3cf'; c.fillRect(-100, -100, 1300, 1300); const near = K.flow([0, 1, 2, 3]);
      const tone = ramp([0, '#6fb7c6'], [0.35, '#86cbd4'], [0.62, '#a9dfdd'], [0.85, '#e0f4e4'], [1, '#fdfdf0']);
      K.dabs({ n: 2600, len: 84, w: 7, dir: (x, y) => near(x, y).ang + 0.18 * fbm(x / 50, y / 50, 2), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const n = near(x, y); return tone(clamp(0.42 + 0.75 * fbm(n.s * 1.6 + n.i * 9, n.t * 7, 4) + (n.i === 0 ? 0.3 * (1 - clamp(n.t * 2.6)) : 0) + (q.light < -0.2 && q.d < 18 ? 0.12 : 0) - (q.light > 0.3 && q.d < 16 ? 0.26 : 0))); }, a: 0.72, dry: 0.3, seed: 3 });
      // long threads of light riding the current
      for (const [i, s0, t0, t1, w] of [[0, 0.3, 0, 0.5, 5], [0, -0.35, 0.1, 0.62, 4], [0, 0.1, 0.5, 0.92, 5], [1, 0.3, 0.1, 0.9, 4], [1, -0.3, 0.3, 1, 4], [2, 0.2, 0.05, 0.9, 4], [3, 0.3, 0.2, 0.95, 5], [3, -0.35, 0.35, 0.98, 4]]) K.pull(K.path(i, t0, t1, (u) => s0 + 0.2 * Math.sin(u * 9 + i)), (t) => w * Math.sin(Math.PI * t) + 0.4, '#f6fbee', { a: 0.9, dry: 0.3, seed: i * 7 + w, n: 8 });
      // foam only where currents meet and where the fall lands
      // white water in broken brush strokes: it turns over itself where currents meet and where the fall lands
      const q = rng(4); for (const [x, y, w, h, n, g] of [[556, 440, 44, 66, 34, 1.1], [500, 900, 62, 40, 34, 0.2], [440, 850, 60, 26, 16, -0.5], [505, 300, 26, 130, 12, 1.57]]) for (let k = 0; k < n; k++) { const a = q() * 6.28, d = Math.sqrt(q()), X = x + Math.cos(a) * d * w, Y = y + Math.sin(a) * d * h, A = g + (q() - 0.5) * 1.3, L = 16 + 34 * q(), C = (q() - 0.5) * 2.2, pts = []; let u = X, v = Y, z = A; for (let m = 0; m < 10; m++) { pts.push([u, v]); u += Math.cos(z) * L / 9; v += Math.sin(z) * L / 9; z += C / 9; } K.pull(pts, (t) => (2.4 + 4 * (k % 3)) * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)) ** 0.8, q() > 0.25 ? '#fdfef6' : '#c8ece4', { a: 0.92, dry: 0.2, seed: k + n, n: 6 }); }
    }, K.fig);
    // spray and breath: mist stands over the spring, the meeting and the pool, and the far ends run out into it
    await K.svg(K.fl, L.mist(505, 972, 190, 26, '#bfe4de', 0.55) + L.mist(1010, 742, 90, 18, '#bfe4de', 0.35) + L.mist(96, 842, 80, 16, '#bfe4de', 0.35));
    K.on(K.fl, () => { const q = rng(8); for (const [x, y, A, L0] of [[590, 410, -0.9, 54], [612, 430, -0.5, 42], [420, 940, 3.5, 50], [396, 916, 3.9, 38], [590, 950, -0.3, 52], [604, 926, -0.8, 38], [470, 60, -2.2, 34], [560, 66, -0.9, 34]]) K.pull(Array.from({ length: 12 }, (_, m) => [x + Math.cos(A) * L0 * m / 11, y + Math.sin(A) * L0 * m / 11 + 14 * (m / 11) ** 2]), (t) => 5 * (1 - t) + 0.5, '#e4f6ee', { a: 0.75, dry: 0.3, seed: x, n: 6 }); for (let k = 0; k < 22; k++) { const x = q() * 1080 - 30, y = 400 + q() * 640; K.glow(x, y, 20, '#ffe08a', 0.5); K.circle(x, y, 2.6, '#fff3b8'); } });
    await K.svg(K.bg, L.edge(L.grass(51, 110, -70, 620, 1085, 1100, 120, ['#0d2f3c', '#154451', '#1f5a5c']) + L.grass(52, 110, 420, 1100, 1085, 1100, 130, ['#0d2f3c', '#154451', '#1f5a5c'], -0.35)));
  };

  // 火 : one campfire at dusk. Two tongues rise from two logs and lean on each other; two flakes of fire fly off.
  window.Draw.火 = async (K) => {
    const A = window.Art, L = A.land;
    K.sky([[0, '#14193f'], [0.4, '#2a2a56'], [0.62, '#4c345a'], [0.74, '#6f4056'], [1, '#6f4056']]);
    await K.svg(K.bg, L.stars(6, 60, -50, 1080, -50, 480, '#fdf2cf', 1)
      + L.paint(L.streaks(4, 6, -60, 470, 1100, 120, '#8a5168', 0.35)) + L.paint(L.range(7, 650, 120, '#37305a', { x0: -200, x1: 1300, foot: 260, end: 0.7 })) + L.edge(L.pines(3, [[-30, 800, 250], [50, 810, 300], [120, 800, 190], [930, 800, 210], [990, 812, 310], [1060, 806, 240], [860, 796, 140], [180, 794, 130]], '#1c2040', '#33305a')));
    K.on(K.bg, () => {
      K.hill([[-80, 800], [200, 786], [480, 796], [760, 786], [1120, 802]], '#2b2440', '#221c36', { y0: 780, y1: 1090, seed: 7, a: 1 });
      K.c.save(); K.c.translate(510, 930); K.c.scale(1, 0.26); K.c.fillStyle = K.radial(0, 0, 620, [0, '#a8502f', 0.95], [0.4, '#7c3a33', 0.75], [1, '#3a2440', 0]); K.c.beginPath(); K.c.arc(0, 0, 620, 0, 7); K.c.fill(); K.c.restore();
      K.glow(510, 560, 620, '#a84a38', 0.34); K.glow(500, 800, 360, '#c2593a', 0.25);
      K.dabs({ box: [-60, 830, 1086, 1090], n: 420, len: 40, w: 6, dir: (x, y) => Math.atan2((y - 930) * 3, x - 510) * 0.25, col: (x, y) => { const d = Math.hypot((x - 510) / 560, (y - 930) / 150); return d > 1 ? '#1f1a33' : mix('#8f4532', '#3a2238', clamp(d)); }, a: 0.45, seed: 3 });
    });
    // smoke, lit from below, drifting off to the right
    await K.svg(K.bg, L.paint(['600,120 640,40 700,-10 800,-40 900,-90', '640,150 700,80 770,50 860,40 960,0', '560,60 560,0 600,-50 640,-90'].map((p, k) => A.shape(A.rib(p, [6, 40, 70, 60, 20]), ['#5d4160', '#4b3a60', '#54405f'][k], 'opacity=".5"')).join('')));
    const WOOD = ['#2b1a24', '#5a3029', '#7c4230', '#a5562e'];
    const log = (d, end, ang, seed) => { const m = K.canvas(); K.on(m, () => K.fill(d, '#000', { r: 4 })); const R = K.relief(m); K.form(() => K.stamp(m), (c) => { c.fillStyle = window.Brush.css(WOOD[1]); c.fillRect(-100, -100, 1300, 1300); K.dabs({ box: [20, 800, 1040, 1040], n: 900, len: 60, w: 5, dir: () => ang, col: (x, y) => { const q = R(x, y); return !q.d ? null : Math.abs(x - 510) < 330 && y < 905 && q.d < 14 ? WOOD[3] : q.light > 0.1 ? WOOD[2] : q.light < -0.3 ? WOOD[0] : WOOD[1]; }, a: 0.75, seed }); }); if (end) { K.circle(end[0], end[1], end[2], '#8a5036'); K.circle(end[0], end[1], end[2] * 0.62, '#7d4430'); K.circle(end[0], end[1], end[2] * 0.3, '#a0643f'); } };
    K.on(K.fl, () => {
      const st = ['#2a2136', '#5b3a42', '#c9774c']; for (const [x, y, w, s] of [[36, 946, 44, 1], [110, 980, 50, 2], [214, 1000, 46, 3], [320, 1008, 40, 4], [660, 1010, 42, 5], [762, 1006, 50, 6], [876, 992, 52, 7], [984, 962, 48, 8]]) rock(K, x, y, w, w * 0.62, st, s, x < 510 ? 0.3 : -0.3);
      K.c.save(); K.c.translate(0, -40);
      log('M40,930 C50,906 70,898 92,902 L330,940 C350,946 352,976 334,984 L70,972 C46,966 36,950 40,930Z', [62, 938, 30], 0.14, 3); log('M980,940 C970,912 950,906 930,910 L690,944 C668,950 666,980 686,988 L950,982 C974,976 984,960 980,940Z', [958, 946, 30], -0.13, 4);
      log('M150,990 L300,872 C316,862 338,880 326,898 L196,1012 C170,1022 146,1010 150,990Z', null, -0.7, 5); log('M880,1000 L730,880 C712,870 694,888 704,906 L832,1018 C860,1030 886,1018 880,1000Z', null, 0.7, 6);
      K.c.restore();
    });
    // flames: painted as heat. Hot and pale low and inside, red and torn at the tips.
    const D = {
      2: 'M566,-8 C560,44 590,86 580,150 C574,200 556,250 556,312 C574,290 590,262 592,226 C616,300 590,372 566,430 C550,488 546,532 526,588 C500,668 446,748 358,806 C300,846 226,886 150,900 C124,896 130,868 152,856 C200,832 242,808 262,770 C268,746 262,722 268,694 C284,724 304,732 324,720 C356,696 372,660 378,620 C380,594 372,574 380,546 C394,572 410,576 420,560 C438,508 446,440 446,360 C446,290 452,240 440,196 C426,164 414,142 420,116 C428,92 454,88 480,72 C516,50 548,36 566,-8 Z',
      3: 'M502,498 C520,500 532,534 558,562 C582,590 610,610 632,612 C646,604 644,586 636,562 C668,592 682,630 702,664 C722,692 748,708 774,708 C792,704 796,688 790,662 C820,694 836,740 862,776 C888,808 924,830 956,852 C974,868 964,892 940,896 C884,906 820,912 760,912 C722,902 692,856 650,800 C592,718 538,624 500,560 C492,532 490,502 502,498 Z',
      0: 'M150,262 C168,312 232,344 282,380 C328,410 368,448 360,500 C356,540 328,562 302,552 C262,536 232,476 200,426 C172,388 150,330 150,262 Z',
      1: 'M850,150 C832,214 848,268 836,328 C826,374 780,378 732,410 C682,440 632,484 598,498 C570,502 564,476 582,456 C632,400 688,352 692,306 C696,272 714,248 746,236 C792,218 834,206 850,150 Z',
    };
    const heat = ramp([0, '#ea682d'], [0.28, '#f47e30'], [0.5, '#fb9f3c'], [0.72, '#ffcf66'], [0.9, '#ffeeb0'], [1, '#fffae0']);
    const flame = (i) => {
      const m = K.canvas(); K.on(m, () => K.fill(D[i], '#000', { r: 5, wl: 30 })); const R = K.relief(m), P = window.Brush.poly(D[i]).flat(), X = P.map((q) => q[0]), Y = P.map((q) => q[1]), box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
      const base = i === 2 ? 820 : i === 3 ? 840 : i === 0 ? 520 : 470, top = i === 2 ? 40 : i === 3 ? 500 : i === 0 ? 270 : 170;
      const T = (x, y, d) => { const q = K.near(i, x, y), low = clamp((y - top) / (base - top)); const in1 = clamp(d / (22 + 12 * (1 - low))); return clamp(0.12 + 0.62 * in1 ** 0.8 * (0.55 + 0.55 * low) + 0.26 * low + 0.5 * fbm(q.s * 1.3 + i * 5, q.t * 5, 6 + i) * (0.4 + 0.6 * in1)); };
      K.form(() => K.stamp(m), (c) => {
        c.fillStyle = '#f0702a'; c.fillRect(-100, -100, 1300, 1300); const area = P.reduce((a, q, k) => { const n = P[(k + 1) % P.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
        for (const [n, len, w, a] of [[0.045, 90, 12, 0.7], [0.05, 70, 7, 0.6], [0.03, 60, 4, 0.7]]) K.dabs({ box, n: Math.round(Math.abs(area) * n * ((box[2] - box[0]) * (box[3] - box[1])) / Math.abs(area) * 0.5), len, w, dir: (x, y) => { const g = K.near(i, x, y).ang + Math.PI; return g + 0.35 * fbm(x / 46, y / 60, 3); }, col: (x, y) => { const q = R(x, y); return q.d ? heat(T(x, y, q.d)) : null; }, a, dry: 0.3, seed: i * 10 + w });
      });
    };
    // loose threads torn off the edges, behind the strokes
    K.on(K.fl, () => {
      for (const [d, w, s] of [['M560,60 C580,20 560,-10 590,-52', 9, 1], ['M584,210 C614,170 600,140 626,96', 8, 2], ['M262,770 C246,730 268,700 246,650', 8, 3], ['M380,620 C366,580 388,550 370,500', 7, 4], ['M632,612 C654,580 630,550 656,508', 8, 5], ['M786,700 C812,660 790,630 820,584', 8, 6], ['M900,830 C930,800 920,770 950,730', 7, 7], ['M170,300 C150,262 168,236 142,196', 6, 8], ['M830,240 C856,200 840,160 866,116', 7, 9], ['M440,180 C420,150 430,120 406,84', 6, 10]]) K.swoosh(d, w, ['#b8472a', '#96342a'], { seed: s, dry: 0.5, taper: (t) => (1 - t) ** 0.8 });
      const q = rng(9); for (let k = 0; k < 46; k++) { const t = q(), x = 510 + (q() - 0.5) * (240 + 700 * t), y = 760 - 790 * t, s = 2 + q() * 4; K.glow(x, y, s * 6, '#ff8a3a', 0.35); K.circle(x, y, s, q() > 0.4 ? '#ffc766' : '#ff9a45', 1, 1); }
    });
    K.on(K.fig, () => { flame(0); flame(1); flame(3); flame(2); });
  };
})();
