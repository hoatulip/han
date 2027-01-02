// People, drawn from joints with the art lane's two-tone forms. Flat colour, light from the top left, cloth and hair that move.
(() => {
  const { rng, clamp } = window.Brush;
  const pt = (a) => `${a[0]},${a[1]}`, sub = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const SK = { skin: '#c98a5e', skinD: '#9a5a41', line: '#6e3528' };
  const A = () => window.Art;
  /** limb through points with full widths */
  const rod = (pts, w, c, o = {}) => A().form(A().rib(pts.map(pt).join(' '), w, o.cap ?? 0.5), c, o);
  const shoe = (x, y, r, k = 1, f = 1, c = '#4a2c2a') => A().at(A().form('-16,-20 8,-24 22,-12 50,-4 62,8 56,18 -14,20 -22,4', c, { dark: A().lo(c, 0.4), sh: [-2, -8], in: A().shape('-30,11 70,11 70,26 -30,26', '#8a6038') + A().line('2,-20 12,-4 26,-4', A().hi(c, 0.3), 2.6) }), x, y, k, r, f);
  /** open hand, fingers along +x after rotation r (degrees) */
  const hand = (x, y, r, k = 1, f = 1, s = SK) => { const a = A(), o = { dark: s.skinD, line: s.line, sh: [-2, -3], ln: 1.6 }; return a.at([['8,-9 24,-15 38,-19', 9], ['10,-3 29,-5 46,-6', 9.6], ['10,4 28,5 43,7', 9.4], ['8,10 22,14 34,19', 8.4]].map(([p, w]) => a.form(a.rib(p, [w, w, w * 0.72]), s.skin, o)).join('') + a.form('-12,-9 0,-15 13,-13 17,0 13,14 0,15 -12,9', s.skin, o) + a.form(a.rib('-2,-11 6,-22 16,-29', [10, 9, 7]), s.skin, o), x, y, k, r, f); };
  const fist = (x, y, r, k = 1, s = SK) => { const a = A(); return a.at(a.form('-13,-10 -2,-15 10,-12 15,-1 12,11 1,14 -11,11 -16,1', s.skin, { dark: s.skinD, line: s.line, sh: [-3, -4], in: a.line('-3,-11 5,-4 3,3', s.skinD, 2) + a.line('4,-11 11,-3 9,5', s.skinD, 2) }), x, y, k, r); };
  window.Folk = { rod, shoe, hand, fist, SK, pt, sub };
  const DAY = ['#9fb4d2', '#d6d3de', '#f6ead9', '#fffdf4'];

  // 大 : a giant seen from low down, arms flung out past the clouds
  window.Draw.大 = async (K) => {
    const a = A(), L = a.land, red = '#c23f2e', redD = '#8b2530', blue = '#2c3a5c', s = { skin: '#a9673f', skinD: '#7c4430', line: '#5a2a20' };
    K.sky([[0, '#86c3d6'], [0.3, '#b9dfe0'], [0.6, '#e9f2dc'], [0.8, '#fdf1ca'], [1, '#fdf1ca']]);
    await K.svg(K.bg, L.halo(500, 260, 620, '#fffdf0', 1) + L.paint(L.streaks(4, 4, 700, -30, 380, 120, '#f4fbf6', 0.8) + L.streaks(6, 3, -60, 120, 300, 100, '#f4fbf6', 0.8)) + L.paint(L.cumulus(60, 760, 560, 360, 12, DAY, { n: 34, size: 1.2 }) + L.cumulus(980, 770, 600, 470, 31, DAY, { n: 40, size: 1.2 }))
      + L.paint(L.range(5, 800, 70, '#a9cfca', { x0: -200, x1: 1300, foot: 120 })) + L.mist(510, 830, 700, 50, '#fff6da', 0.9));
    K.on(K.bg, () => { K.hill([[-80, 872], [150, 856], [330, 866], [520, 880], [720, 872], [900, 858], [1120, 872]], '#a8cf7c', '#8cbd6c', { y0: 850, y1: 1090, seed: 4 }); K.hill([[-80, 960], [200, 930], [480, 950], [760, 934], [1120, 966]], '#8fc06c', '#5e9f5c', { y0: 930, y1: 1090, seed: 6 });
      K.c.save(); for (const [x, y, w] of [[160, 880, 100], [860, 889, 130]]) { K.c.save(); K.c.translate(x, y); K.c.scale(1, 0.14); K.c.fillStyle = K.radial(0, 0, w, [0, '#4f8f58', 0.6], [1, '#4f8f58', 0]); K.c.beginPath(); K.c.arc(0, 0, w, 0, 7); K.c.fill(); K.c.restore(); } K.c.restore(); });
    const G = ['#3f8f66', '#68ab63', '#a9d074'];
    await K.svg(K.bg, L.edge(L.house(-14, 926, 0.34, { roof: '#b8583c' }) + L.house(28, 934, 0.4, { roof: '#5b7f88' }) + L.house(74, 948, 0.36, { roof: '#b8583c' }) + L.house(6, 966, 0.44, { roof: '#8a5a72' }) + L.pavilion(1052, 938, 0.5) + L.house(1000, 956, 0.36, { roof: '#5b7f88' }) + L.house(1044, 972, 0.42, { roof: '#b8583c' }) + L.pines(3, [[-44, 930, 34], [52, 926, 24], [110, 952, 28], [124, 956, 20], [48, 974, 36], [972, 950, 28], [958, 954, 20], [1022, 940, 26], [1080, 946, 40], [1008, 982, 34]], '#35705a', '#5d9a68')) + L.paint(L.leaves(-10, 1000, 70, 30, G, 3) + L.leaves(1060, 1010, 80, 34, G, 5) + L.leaves(300, 1060, 60, 22, G, 7) + L.leaves(760, 1066, 70, 24, G, 9)) + L.edge(L.grass(5, 90, -60, 1090, 1030, 1095, 34, ['#4f9457', '#7fb85c', '#c9de7c'])));
    await K.svg(K.bg, [[930, 540, 1.5], [984, 516, 1.1], [1010, 566, 1], [60, 560, 1.3], [110, 590, 1]].map(([x, y, k]) => L.bird(x, y, k, '#31586b')).join(''));
    // wind in the cloth, in the quiet layer
    const P = { hip: [478, 520] };
    await K.svg(K.fl, a.form(a.rib('452,548 400,640 400,700 340,760', [40, 54, 46, 6], 0), '#e0a04a', { dark: '#b8742f', sh: [-8, -8], ln: 0 }));
    const leg = (pts, w, c) => rod(pts, w, c, { dark: a.lo(c, 0.42), sh: [-16, -4], cap: 0.3, in: a.ink(`${pt(sub(pts[1], pts[2], 0.1))} ${pt(sub(pts[1], pts[2], 0.6))} ${pt(pts[2])}`, a.lo(c, 0.55), 9) });
    const wrap = (p, q, w0, w1) => rod([p, q], [w0, w1], '#8a5d38', { dark: '#5f3a2a', sh: [-10, -6], cap: 0.2, in: [0.12, 0.36, 0.6, 0.84].map((t) => { const m = sub(p, q, t), e = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [-Math.sin(e) * 50, Math.cos(e) * 50]; return a.line(`${m[0] + n[0]},${m[1] + n[1]} ${m[0] - n[0]},${m[1] - n[1]}`, '#503023', 3.4); }).join('') });
    const body = wrap([704, 748], [812, 830], 112, 104) + shoe(848, 842, 6, 1.9, 1) + leg([[492, 470], [580, 606], [676, 718], [748, 782]], [66, 96, 116, 106], blue)
      + wrap([340, 750], [196, 834], 82, 62) + shoe(168, 842, -12, 1.25, -1) + leg([[458, 500], [426, 634], [366, 716], [296, 778]], [84, 106, 98, 80], blue)
      // sleeves: two sweeps of cloth, one line from hand to hand, filled by the wind
      + rod([[300, 440], [262, 446], [226, 450]], [42, 38, 34], s.skin, { dark: s.skinD, line: s.line, sh: [-2, -9] }) + hand(212, 452, 176, 1.1, -1, s) + rod([[660, 366], [730, 358], [776, 356]], [52, 48, 44], s.skin, { dark: s.skinD, line: s.line, sh: [-2, -11] }) + hand(780, 358, 2, 1.34, 1, s)
      + a.form('470,312 430,342 372,384 296,410 284,424 290,470 276,506! 330,498 392,486 452,478 486,440', red, { dark: redD, sh: [-6, -28], in: a.ink('446,390 370,436 306,452', redD, 9) + a.ink('456,440 390,466 320,480', redD, 7) })
      + a.form('496,312 540,328 600,346 690,324 708,340 712,388 738,430! 664,424 592,438 524,452 484,430', red, { dark: redD, sh: [-6, -28], in: a.ink('536,380 620,384 694,358', redD, 9) + a.ink('540,424 630,410 712,402', redD, 7) })
      // tunic, one sweep from collar to the left knee
      + a.form('440,300 484,286 528,300 548,360 538,430 538,510 548,566 530,612! 492,612 464,650 426,706! 392,676 360,664 336,640! 386,580 416,516 428,430 424,360', red, { dark: redD, sh: [-28, -6], in: a.ink('504,350 500,450 474,550 424,664', redD, 11) + a.ink('466,350 456,450 440,550 394,632', redD, 8) })
      + rod([[424, 496], [482, 512], [540, 494]], [32, 36, 32], '#c98a34', { dark: '#96602a', sh: [-3, -12] })
      + a.form(a.rib('484,320 485,280 486,250', [56, 54, 56], 0), s.skinD, { dark: '#5f3226', line: s.line, sh: [-8, 0] }) + a.form('456,304 470,290 488,340 486,388! 470,352', '#f4e6c6', { dark: '#d3b98f', sh: [-3, -4] }) + a.form('516,304 502,290 490,340 486,388! 504,356', '#e6d2a8', { dark: '#c5a97c', sh: [-3, -4] });
    // head lifted to the light, hair streaming
    const hair = '#2b2a3a', hd = '#17182a';
    const head = a.form('520,80 560,74 592,92 622,84! 606,112 580,122 606,138! 574,146 544,142 516,136', hair, { dark: hd, sh: [-4, -8], in: a.ink('530,104 580,96 620,84', '#4d5570', 6) })
      + a.form('424,148 420,100 448,66 490,58 530,74 544,112 540,160 520,190 440,190', hair, { dark: hd, sh: [-4, -6] })
      + a.form('434,128 440,104 486,96 528,104 536,132 534,166 518,196 494,214 480,216 458,206 440,182 434,156', s.skin, { dark: s.skinD, line: s.line, sh: [-12, -4], in: '<ellipse cx="456" cy="174" rx="13" ry="7" fill="#c9543a" opacity=".5"/><ellipse cx="522" cy="174" rx="10" ry="7" fill="#c9543a" opacity=".5"/>' })
      + a.ink('446,154 458,143 471,153', '#2a1626', 6) + a.ink('504,153 516,143 527,153', '#2a1626', 6) + a.ink('442,132 456,124 472,129', hair, 5) + a.ink('502,129 517,123 530,131', hair, 5) + a.line('490,160 493,168 488,171', s.line, 2.4)
      + a.form('466,180! 486,186 510,179! 506,198 490,204 474,199', '#7d2f30', { dark: '#5c1f28', sh: [0, -4], ln: 0 }) + a.shape('470,182! 487,187 506,181! 504,188 488,192 473,189', '#fff6e4')
      + a.form('426,146 418,98 450,60 492,52 534,70 546,116 542,140! 528,116 508,104! 500,112 486,116! 482,106 476,104! 462,120 444,126! 438,140 436,160!', hair, { dark: hd, sh: [-4, -8], in: a.shape('442,90 470,68 506,68 526,84 494,80 462,90', '#4d5570') }) + a.form(a.rib('440,82 490,64 538,84', [13, 15, 13], 0), '#a8702c', { dark: '#7c4c22', sh: [-3, -5] });
    await K.svg(K.fig, body + `<g transform="translate(486 158) scale(1.42) translate(-487 -140)">${head}</g>`);
  };
})();
(() => {
  const { rod, shoe, hand, fist, SK, pt, sub } = window.Folk; const A = () => window.Art;
  // 人 : a traveller walking into the evening, side view, leaning into the stride
  window.Draw.人 = async (K) => {
    const a = A(), L = a.land, hair = '#2b2a3a', hd = '#17182a', coat = '#1f6470', coatD = '#123f50', pants = '#33395a', s = { skin: '#ad6a43', skinD: '#82472f', line: '#5c2a1c' };
    K.sky([[0, '#f2b07c'], [0.22, '#f9d09c'], [0.5, '#fdeac2'], [0.75, '#fdefcc'], [1, '#fdefcc']]);
    await K.svg(K.bg, L.halo(770, 470, 460, '#fff8dc', 1) + L.disc(770, 470, 78, '#fffdf0') + L.paint(L.streaks(4, 6, -60, 40, 1100, 200, '#fbe0b4', 0.6)) + L.paint(L.cumulus(1020, 760, 420, 260, 12, ['#d99a86', '#efbf9c', '#fbdfb4', '#fff6dc'], { n: 30, size: 1.2 }) + L.cumulus(-10, 760, 380, 200, 31, ['#d99a86', '#efbf9c', '#fbdfb4', '#fff6dc'], { n: 26, size: 1.2 })) + L.paint(L.range(5, 760, 110, '#e7b48c', { x0: -200, x1: 1300, foot: 160 }) + L.range(9, 800, 70, '#dca178', { x0: -200, x1: 1300, foot: 160 })) + L.mist(510, 800, 700, 44, '#fff3d0', 0.8));
    K.on(K.bg, () => { K.hill([[-80, 838], [150, 826], [330, 832], [520, 840], [720, 836], [900, 828], [1120, 838]], '#ecc48a', '#b9784e', { y0: 826, y1: 1090, seed: 4 }); for (const [x, y, w] of [[100, 840, 90], [880, 856, 150]]) { K.c.save(); K.c.translate(x, y); K.c.scale(1, 0.12); K.c.fillStyle = K.radial(0, 0, w, [0, '#b9784e', 0.5], [1, '#b9784e', 0]); K.c.beginPath(); K.c.arc(0, 0, w, 0, 7); K.c.fill(); K.c.restore(); } });
    await K.svg(K.bg, L.edge(L.house(996, 838, 0.44, { roof: '#9a4a3c', lit: true }) + L.pines(3, [[948, 838, 44], [1044, 840, 60]], '#8a5a4c', '#b47a5c') + L.grass(5, 130, -60, 1090, 960, 1095, 46, ['#a2663e', '#c98a52', '#efc683'])) + L.edge(L.petals(6, 16, 60, 1060, 300, 900, ['#c9663c', '#f0a860'], 9)));
    // dust kicked up softly, scarf and hem behind, all trailing the same way
    await K.svg(K.fl, L.mist(40, 838, 120, 18, '#fdeecb', 0.9) + L.mist(-20, 818, 90, 16, '#fdeecb', 0.7) + L.mist(960, 856, 70, 10, '#fdeecb', 0.8) + a.form(a.rib('462,272 420,300 392,360 340,392 300,452', [34, 40, 44, 34, 3], 0), '#f7c565', { dark: '#dc9040', sh: [-3, -14], ln: 0, in: a.ink('450,276 404,322 360,372 316,420', '#fbdc98', 7) }));
    const leg = (p, w, c) => rod(p, w, c, { dark: a.lo(c, 0.42), sh: [-14, -6], cap: 0.3 });
    const wrap = (p, q, w0, w1) => rod([p, q], [w0, w1], '#85582f', { dark: '#5d3a26', sh: [-8, -6], cap: 0.2, in: [0.15, 0.38, 0.6, 0.82].map((t) => { const m = sub(p, q, t), d = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [-Math.sin(d) * 34, Math.cos(d) * 34]; return a.line(`${m[0] + n[0]},${m[1] + n[1]} ${m[0] - n[0]},${m[1] - n[1]}`, '#593626', 3); }).join('') });
    const body = wrap([236, 678], [112, 776], 66, 52) + shoe(92, 788, 26, 1.15, -1) + leg([[440, 462], [352, 572], [262, 656], [204, 700]], [90, 96, 86, 72], a.mix(pants, '#1b1e38', 0.4))
      + wrap([716, 724], [822, 796], 100, 92) + shoe(866, 796, 5, 1.9, 1, '#4a2c2a') + leg([[464, 440], [560, 574], [666, 690], [750, 752]], [80, 94, 106, 102], pants)
      // pack
      + a.form('452,256 418,262 402,300 404,346 420,372 446,374', '#80492a', { dark: '#562f20', sh: [-5, -10], in: a.line('398,300 450,306', '#5f3524', 5) + a.line('402,344 448,350', '#5f3524', 5) }) + a.form(a.rib('408,254 430,246 458,250', [24, 28, 24], 1), '#9c7a44', { dark: '#6e5330', sh: [-3, -8] })
      // coat: one sweep from collar to the lifted hem, wind behind it
      + a.form('462,232 500,218 544,230 564,262 556,320 528,390 510,452 522,500 556,560! 500,552 456,548 410,590 350,646 262,704! 244,664 206,640! 300,566 360,490 408,410 440,320', coat, { dark: coatD, sh: [-24, -8], in: a.ink('470,420 420,510 320,640', coatD, 11) + a.ink('456,360 424,460 360,560', coatD, 7) + a.ink('490,430 500,490 532,548', coatD, 8) + a.line('206,640 244,664 262,704', '#9a6a2c', 9) })
      + rod([[444, 440], [478, 452], [514, 440]], [26, 30, 26], '#a9702f', { dark: '#7c4c22', sh: [-3, -10] })
      // collar and strap, bent near arm: shoulder, elbow, hand on the strap
      + a.form(a.rib('512,236 516,212 518,196', [48, 44, 42], 0), s.skinD, { dark: '#6f3b2a', line: s.line, sh: [-8, 0] }) + a.form('484,240 502,230 522,262 536,238 546,244! 536,290 520,300 496,276', '#f4e6c6', { dark: '#d3b98f', sh: [-3, -5] }) + a.line('470,246 494,300 498,360', '#74412a', 11)
      + rod([[510, 268], [486, 326], [484, 372]], [58, 60, 62], a.hi(coat, 0.12), { dark: coatD, sh: [-12, -10], in: a.ink('474,320 488,346 506,356', coatD, 6) }) + rod([[484, 372], [512, 356], [532, 322]], [58, 52, 44], a.hi(coat, 0.12), { dark: coatD, sh: [-8, -16] }) + rod([[526, 334], [536, 318]], [46, 48], '#a9702f', { dark: '#7c4c22', sh: [-3, -4], cap: 0.2 }) + fist(540, 296, -70, 1.25, s);
    const head = a.hero.as({ ...a.hero.pal, skin: s.skin, skinD: s.skinD, hair, hairL: '#4d5570', cream: '#cf4630', creamD: '#98291f' }, () => a.hero.head('calm', { style: 'jing', wind: 20 }));
    await K.svg(K.fig, body + `<clipPath id="ht"><path d="M300,112H720V400H300Z"/></clipPath><g clip-path="url(#ht)">${a.at(head, 512, 158, 1.28, 4)}</g>`
      + a.form('418,126 470,66 516,36 560,60 626,128! 580,116 520,108 462,114', '#99692f', { dark: '#6c4622', sh: [-14, -6], in: a.line('516,38 476,112', '#6c4622', 3.4) + a.line('518,38 524,108', '#6c4622', 3.4) + a.line('520,38 578,114', '#553518', 3.4) }));
  };

  // 小 : a child no bigger than your thumb, among grass stems
  window.Draw.小 = async (K) => {
    const a = A(), L = a.land, hair = '#4a2a22', hd = '#2e1a1c', coat = '#a8402c', coatD = '#74262a', s = { skin: '#ad6a43', skinD: '#82472f', line: '#5c2a1c' };
    K.sky([[0, '#cfe6b4'], [0.5, '#e9f2c6'], [1, '#d4e6a4']]);
    K.on(K.bg, () => { K.glow(300, 120, 620, '#fffbe0', 0.9);
      // giant stems, out of focus, at the sides only
      const far = K.canvas(); K.on(far, (c) => { c.filter = `blur(${Math.round(9 * K.k)}px)`; for (const [d, w, col] of [['M40,1150 C30,700 90,300 30,-100', 46, '#b9d98c'], ['M-20,1150 C-10,800 -40,300 120,-100', 34, '#c6e09a'], ['M1010,1150 C1030,760 940,360 1050,-100', 52, '#b3d585'], ['M1090,1150 C1070,800 1100,420 980,-100', 34, '#c6e09a'], ['M940,1150 C960,900 1060,760 1130,690', 30, '#bfdc92']]) { c.strokeStyle = css(col); c.lineWidth = w; c.stroke(new Path2D(d)); } for (const [x, y, R] of [[170, 40, 70], [890, 60, 90], [60, 560, 50], [1040, 520, 60]]) { c.fillStyle = css('#fffce4', 0.5); c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); } }); K.stamp(far);
      K.hill([[-80, 944], [180, 930], [420, 938], [700, 932], [1120, 946]], '#a3cc72', '#6fa658', { y0: 926, y1: 1090, seed: 4 }); K.c.save(); K.c.translate(500, 1012); K.c.scale(1, 0.14); K.c.fillStyle = K.radial(0, 0, 130, [0, '#3f7a4a', 0.7], [1, '#3f7a4a', 0]); K.c.beginPath(); K.c.arc(0, 0, 150, 0, 7); K.c.fill(); K.c.restore(); });
    const bug = a.shape('-70,20 -78,-2 -66,-20 -50,-22 -46,24', '#2b2a3a') + a.line('-70,-14 -90,-34 -104,-34', '#2b2a3a', 4) + a.line('-62,-20 -74,-46 -88,-54', '#2b2a3a', 4) + [-30, 0, 30].map((x) => a.line(`${x},20 ${x - 10},36 ${x - 20},38`, '#2b2a3a', 5)).join('') + a.form('-56,26 -52,-20 -18,-52 26,-50 62,-16 72,26', '#d2452f', { dark: '#98291f', sh: [-10, -12], ln: 0, in: a.line('-50,8 10,-10 74,10', '#5c1f28', 3) + [[-24, -18, 11], [22, -28, 12], [-4, 10, 10], [44, 4, 11]].map(([x, y, r]) => L.disc(x, y, r, '#2b2a3a')).join('') + a.ink('-34,-24 -14,-40 12,-44', '#f08a62', 6) });
    await K.svg(K.bg, L.paint(L.leaves(1050, 1040, 110, 40, ['#4f9457', '#7fb85c', '#c9de7c'], 5) + L.leaves(-20, 1050, 120, 44, ['#4f9457', '#7fb85c', '#c9de7c'], 9)) + a.at(bug, 890, 968, 1.35) + L.edge(L.grass(5, 46, -60, 300, 1060, 1095, 120, ['#5f9f58', '#8cc069', '#c9de7c']) + L.grass(8, 46, 720, 1090, 1070, 1095, 90, ['#5f9f58', '#8cc069', '#c9de7c'], -0.3) + L.petals(6, 12, 60, 1060, 200, 860, ['#fffef2', '#f6efb0'], 9)));
    // a petal for a cape: close to the air behind it, so the sleeves stay apart from the robe
    const cape = a.form('452,300 380,322 300,362 244,402 250,424 300,436! 350,424 400,446 452,436 470,490 572,490 590,430 640,440 680,414 738,408! 768,386 756,366 700,336 640,314 580,300', '#fafbe8', { dark: '#dfe9c4', sh: [-4, -22], ln: 2, line: '#c3d4a0', in: a.ink('440,330 360,370 290,440', '#e1eac8', 8) + a.ink('450,350 410,400 400,466', '#e1eac8', 7) + a.ink('590,330 670,370 730,420', '#e1eac8', 8) + a.ink('586,350 630,400 642,458', '#e1eac8', 7) });
    await K.svg(K.fl, cape);
    await K.svg(K.fr, `<clipPath id="cp"><path d="M200,280H470L462,470H200ZM560,280L584,470H800V280Z"/></clipPath><g clip-path="url(#cp)">${cape}</g>`);
    const sleeve = (p, w) => rod(p, w, coat, { dark: coatD, sh: [-8, -12], cap: 0.6 });
    await K.svg(K.fig, rod([[186, 600], [172, 640]], [40, 34], s.skin, { dark: s.skinD, line: s.line }) + hand(166, 650, 118, 1.0, -1, s) + sleeve([[290, 412], [258, 482], [218, 556], [186, 612]], [54, 72, 82, 88])
      + rod([[878, 570], [898, 606]], [40, 34], s.skin, { dark: s.skinD, line: s.line }) + hand(904, 616, 62, 1.0, 1, s) + sleeve([[704, 388], [774, 446], [838, 516], [882, 580]], [54, 74, 84, 90])
      + rod([[520, 740], [510, 824], [488, 858], [440, 832], [376, 792]], [70, 64, 52, 42, 34], '#4b3428', { dark: '#33211d', sh: [-5, -10], cap: 0.6 }) + shoe(366, 786, 156, 0.62, -1, '#4a2c2a')
      + rod([[530, 740], [534, 838], [520, 890], [462, 866], [400, 824]], [74, 72, 66, 52, 40], '#5a4030', { dark: '#38241f', sh: [-8, -9], cap: 0.7 }) + shoe(394, 820, 152, 0.74, -1, '#4a2c2a')
      + a.form(a.rib('516,330 515,300 514,270', [50, 46, 46], 0), s.skinD, { dark: '#5f3226', line: s.line, sh: [-6, 0] }) + a.form('470,312 560,312 584,470 592,640 604,800! 560,790 520,806 480,792 446,800! 458,640 462,470', coat, { dark: coatD, sh: [-26, -6], in: a.ink('504,420 490,600 478,780', coatD, 9) + a.ink('540,420 548,600 552,780', coatD, 9) + a.line('446,800 480,792 520,806 560,790 604,800', '#b87f34', 12) }) + rod([[466, 520], [522, 532], [582, 518]], [26, 28, 26], '#b87f34', { dark: '#855826', sh: [-3, -10] })
      + a.at(a.hero.as({ ...a.hero.pal, skin: s.skin, skinD: s.skinD, hair, hairL: '#7a4a38', cream: '#d9a04e', creamD: '#a9702f' }, () => a.hero.head('wide', { style: 'jing', wind: 6 })), 516, 214, 1.5, -6)
      // an acorn cup for a hat
      + a.form('416,140 440,92 510,70 580,88 614,134! 560,150 480,154', '#8a5a34', { dark: '#5c3626', sh: [-8, -12], in: [0, 1, 2].map((r) => Array.from({ length: 7 }, (_, i) => a.line(`${430 + i * 28 - r * 6},${134 - r * 20} ${444 + i * 28 - r * 6},${122 - r * 20} ${458 + i * 28 - r * 6},${134 - r * 20}`, '#5c3626', 3)).join('')).join('') }) + a.form(a.rib('512,76 516,56 528,40', [15, 12, 10], 0.5), '#5c3626', { sh: [-3, 0] }));
  };
  const css = window.Brush.css;

  // 口 : a child singing with the whole face, evening light
  window.Draw.口 = async (K) => {
    const a = A(), L = a.land, skin = '#f6cfa6', shade = '#e6ac86';
    K.sky([[0, '#6f8fb8'], [0.35, '#e8a88c'], [0.7, '#f5b98a'], [1, '#d98a72']]);
    await K.svg(K.bg, L.halo(1060, 560, 420, '#fff0c4', 1) + L.paint(L.cumulus(1060, 960, 420, 260, 12, ['#a8707c', '#d98f80', '#f7bd92', '#ffe6b4'], { n: 26, size: 1.2 }) + L.cumulus(-20, 960, 420, 300, 31, ['#a8707c', '#d98f80', '#f7bd92', '#ffe6b4'], { n: 26, size: 1.2 }) + L.range(5, 1000, 60, '#8a5a72', { x0: -200, x1: 1300, foot: 200, end: 1 }))
      + a.form('330,960 512,1040 700,960 720,1130 300,1130', '#e6ac86', { dark: '#c98668', sh: [0, 60], ln: 0 }) + a.form('120,1130 300,1060 512,1120 740,1060 930,1130 900,1200 140,1200', '#2f7580', { dark: '#1f5162', sh: [-10, -20], ln: 0 })
      + a.form('-20,-80 1044,-80 1046,300 1020,560 930,800 760,960 600,1040 512,1052 420,1040 260,960 100,800 4,560 -22,300', skin, { dark: '#eebd95', sh: [-22, -34], ln: 0, in: '<g filter="url(#b30)"><ellipse cx="96" cy="470" rx="92" ry="66" fill="#ef8f6c" opacity=".6"/><ellipse cx="936" cy="470" rx="88" ry="66" fill="#ef8f6c" opacity=".6"/></g>' + a.ink('40,452 64,440 84,426', '#e88464', 7, 'opacity=".55"') + a.ink('76,470 100,456 122,440', '#e88464', 7, 'opacity=".55"') + a.ink('910,440 934,456 956,470', '#e88464', 7, 'opacity=".55"') + a.ink('946,426 970,440 994,452', '#e88464', 7, 'opacity=".55"') + a.ink('430,900 512,914 590,898', shade, 12) })
      // eyes shut with joy, small brows, a button of a nose
      + a.ink('164,176 214,112 290,88 360,112 404,178', '#6e4038', 24) + a.ink('628,168 676,102 752,78 826,102 872,166', '#6e4038', 24) + a.ink('170,172 146,166 130,146', '#6e4038', 12) + a.ink('868,164 892,156 906,136', '#6e4038', 12)
      + a.ink('482,206 516,224 550,204', '#d27e60', 13) + a.shape('500,160 520,154 536,166 522,176', '#fbe0bf')
      // fringe along the top edge, blown to one side
      + a.form('-80,-80 1100,-80 1100,90 1060,40 1010,10 960,30 900,52! 930,10 880,-10 800,10 700,46! 740,0 660,-20 560,0 440,42! 480,-6 380,-20 280,10 170,60! 200,10 120,0 40,50 -10,130! -30,60 -80,90', '#54303a', { dark: '#3a2030', sh: [-6, -12], ln: 0 }));
    await K.svg(K.bg, a.form(a.rib('1086,30 1062,220 1076,400 1040,560', [130, 72, 40, 4], 0), '#54303a', { dark: '#3a2030', sh: [-8, 0], ln: 0 }) + a.form(a.rib('-66,30 -46,240 -56,420 -20,600', [130, 72, 40, 4], 0), '#54303a', { dark: '#3a2030', sh: [-8, 0], ln: 0 }));
    const out = '218,300 262,292 330,300 420,296 510,286 600,262 690,244 770,262 836,306 836,352 800,420 772,500 752,590 756,650 748,690 690,712 600,722 500,736 420,744 372,766 334,764 300,730 284,650 268,540 244,440 214,350', inn = '316,372 400,362 500,350 600,332 668,330 698,366 688,440 668,520 650,600 636,640 560,652 460,664 382,672 362,630 348,540 330,450';
    // the dark of the mouth, a soft tongue low in it
    await K.svg(K.fl, a.shape('300,350 500,334 690,316 716,360 690,520 660,656 500,676 370,690 340,560', '#381120') + `<clipPath id="mo"><path d="${a.curve(inn)}"/></clipPath><g clip-path="url(#mo)">` + a.shape('410,690 424,620 480,590 556,582 612,600 622,650 560,636 470,648', '#66283a') + a.shape('310,366 400,360 500,348 600,330 700,326 694,366! 664,380 640,374! 612,388 580,384! 548,398 514,392! 482,406 448,398! 420,410 386,402! 356,410 330,396!', '#fffaf0') + '</g>');
    await K.svg(K.fig, `<path d="${a.curve(out)}${a.curve(inn)}" fill-rule="evenodd" fill="#b95546"/><clipPath id="li"><path d="${a.curve(out)}${a.curve(inn)}" clip-rule="evenodd"/></clipPath><g clip-path="url(#li)">` + a.shape('200,290 400,296 560,284 700,250 840,310 700,300 560,318 400,340 300,350 290,420 340,640 300,640 240,440', '#c36350') + a.shape('360,700 480,690 620,676 760,650 760,760 300,790', '#a5473c') + a.ink('410,706 510,698 620,684', '#cf7560', 9) + a.ink('600,284 680,268 750,288', '#cf7560', 9) + a.ink('300,314 380,318 450,312', '#cf7560', 7) + a.ink('306,346 318,362 334,376', '#8a3a33', 7) + a.ink('352,664 346,694 326,716', '#8a3a33', 7) + a.ink('650,640 680,656 716,652', '#8a3a33', 7) + '</g>');
    // the song leaves the mouth as petals on the air
    let pet = ['780,590 880,600 980,520 1100,380', '770,620 890,650 1000,590 1110,500', '800,540 880,520 960,440 1080,270'].map((p, i) => a.ink(p, '#fff8e4', [15, 9, 11][i], `opacity="${[0.8, 0.6, 0.7][i]}"`)).join(''); for (const [x, y, k, q, c] of [[838, 560, 2, 20, 0], [900, 506, 1.5, 70, 1], [930, 590, 2.2, -30, 2], [990, 452, 2.1, 50, 0], [1034, 540, 1.7, 10, 1], [1040, 370, 1.8, 80, 2], [960, 360, 1.4, 30, 0]]) pet += a.at(a.shape('-13,0 -7,-8 4,-9 13,-2! 6,8 -6,8', ['#fffaf0', '#ffe3c4', '#f08a70'][c]), x, y, k, q);
    await K.svg(K.fl, pet);
  };
})();
