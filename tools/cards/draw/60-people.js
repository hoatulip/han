// People, drawn from joints with the art lane's two-tone forms. Flat colour, light from the top left, cloth and hair that move.
(() => {
  const { rng, clamp } = window.Brush;
  const pt = (a) => `${a[0]},${a[1]}`, sub = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const SK = { skin: '#c98a5e', skinD: '#9a5a41', line: '#6e3528' };
  const A = () => window.Art;
  /** limb through points with full widths */
  const rod = (pts, w, c, o = {}) => A().form(A().rib(pts.map(pt).join(' '), w, o.cap ?? 0.5), c, o);
  const shoe = (x, y, r, k = 1, f = 1, c = '#4a2c2a') => A().at(A().form('-16,-20 8,-24 22,-12 50,-4 62,8 56,18 -14,20 -22,4', c, { dark: A().lo(c, 0.4), sh: [-2, -8], in: A().shape('-30,11 70,11 70,26 -30,26', '#e9d9b4') + A().line('2,-20 12,-4 26,-4', A().hi(c, 0.3), 2.6) }), x, y, k, r, f);
  /** open hand, fingers along +x after rotation r (degrees) */
  const hand = (x, y, r, k = 1, f = 1, s = SK) => { const a = A(), o = { dark: s.skinD, line: s.line, sh: [-2, -3], ln: 1.6 }; return a.at([['8,-9 24,-15 38,-19', 9], ['10,-3 29,-5 46,-6', 9.6], ['10,4 28,5 43,7', 9.4], ['8,10 22,14 34,19', 8.4]].map(([p, w]) => a.form(a.rib(p, [w, w, w * 0.72]), s.skin, o)).join('') + a.form('-12,-9 0,-15 13,-13 17,0 13,14 0,15 -12,9', s.skin, o) + a.form(a.rib('-2,-11 6,-22 16,-29', [10, 9, 7]), s.skin, o), x, y, k, r, f); };
  const fist = (x, y, r, k = 1, s = SK) => { const a = A(); return a.at(a.form('-13,-10 -2,-15 10,-12 15,-1 12,11 1,14 -11,11 -16,1', s.skin, { dark: s.skinD, line: s.line, sh: [-3, -4], in: a.line('-3,-11 5,-4 3,3', s.skinD, 2) + a.line('4,-11 11,-3 9,5', s.skinD, 2) }), x, y, k, r); };
  window.Folk = { rod, shoe, hand, fist, SK, pt, sub };
  const DAY = ['#9fb4d2', '#d6d3de', '#f6ead9', '#fffdf4'];

  // 大 : a giant seen from low down, arms flung out past the clouds
  window.Draw.大 = async (K) => {
    const a = A(), L = a.land, red = '#c23f2e', redD = '#8b2530', blue = '#2c3a5c', s = { ...SK };
    K.sky([[0, '#4f9fc6'], [0.35, '#8cc8d6'], [0.62, '#d3e8d8'], [0.8, '#fbeec4'], [1, '#fbeec4']]);
    await K.svg(K.bg, L.halo(870, 660, 420, '#fff3c6', 0.9) + L.paint(L.streaks(4, 7, -60, 60, 1100, 150, '#eef8f2', 0.55)) + L.paint(L.cumulus(60, 760, 560, 360, 12, DAY, { n: 34, size: 1.2 }) + L.cumulus(980, 770, 600, 470, 31, DAY, { n: 40, size: 1.2 }))
      + L.paint(L.range(5, 800, 70, '#a9cfca', { x0: -200, x1: 1300, foot: 120 })) + L.mist(510, 830, 700, 50, '#fff6da', 0.9));
    K.on(K.bg, () => { K.hill([[-80, 872], [150, 856], [330, 866], [520, 880], [720, 872], [900, 858], [1120, 872]], '#a8cf7c', '#8cbd6c', { y0: 850, y1: 1090, seed: 4 }); K.hill([[-80, 960], [200, 930], [480, 950], [760, 934], [1120, 966]], '#8fc06c', '#5e9f5c', { y0: 930, y1: 1090, seed: 6 });
      K.c.save(); for (const [x, y, w] of [[130, 902, 110], [890, 912, 140]]) { K.c.save(); K.c.translate(x, y); K.c.scale(1, 0.14); K.c.fillStyle = K.radial(0, 0, w, [0, '#2f6a50', 0.8], [1, '#2f6a50', 0]); K.c.beginPath(); K.c.arc(0, 0, w, 0, 7); K.c.fill(); K.c.restore(); } K.c.restore(); });
    const G = ['#3f8f66', '#68ab63', '#a9d074'];
    await K.svg(K.bg, L.edge(L.house(20, 930, 0.5, { roof: '#b8583c' }) + L.house(62, 944, 0.42, { roof: '#5b7f88' }) + L.pavilion(1040, 942, 0.62) + L.pines(3, [[-22, 944, 50], [96, 950, 36], [986, 946, 44], [1078, 952, 54], [1004, 954, 30]], '#35705a', '#5d9a68')) + L.paint(L.leaves(-10, 1000, 70, 30, G, 3) + L.leaves(1060, 1010, 80, 34, G, 5) + L.leaves(300, 1060, 60, 22, G, 7) + L.leaves(760, 1066, 70, 24, G, 9)) + L.edge(L.grass(5, 90, -60, 1090, 1030, 1095, 34, ['#4f9457', '#7fb85c', '#c9de7c'])));
    await K.svg(K.bg, [[930, 540, 1.5], [984, 516, 1.1], [1010, 566, 1], [60, 560, 1.3], [110, 590, 1]].map(([x, y, k]) => L.bird(x, y, k, '#31586b')).join(''));
    // wind in the cloth, in the quiet layer
    const P = { hip: [478, 520] };
    await K.svg(K.fl, a.form(a.rib('452,548 400,640 400,700 340,760', [40, 54, 46, 6], 0), '#e0a04a', { dark: '#b8742f', sh: [-8, -8], ln: 0 }));
    const leg = (pts, w, c) => rod(pts, w, c, { dark: a.lo(c, 0.42), sh: [-16, -4], cap: 0.3, in: a.ink(`${pt(sub(pts[1], pts[2], 0.1))} ${pt(sub(pts[1], pts[2], 0.6))} ${pt(pts[2])}`, a.lo(c, 0.55), 9) });
    const body = leg([[486, 470], [590, 640], [700, 770], [800, 842]], [60, 84, 104, 84], blue) + shoe(836, 858, 4, 1.75, 1)
      + leg([[462, 500], [440, 640], [360, 750], [214, 832]], [76, 96, 90, 62], blue) + shoe(188, 838, -14, 1.3, -1)
      // sleeves: two sweeps of cloth, one line from hand to hand
      + rod([[300, 428], [262, 440], [214, 452]], [34, 30, 28], s.skin, { dark: s.skinD, line: s.line, sh: [-2, -7] }) + hand(206, 452, 172, 1.02, -1) + rod([[640, 362], [720, 354], [776, 352]], [38, 34, 32], s.skin, { dark: s.skinD, line: s.line, sh: [-2, -8] }) + hand(776, 352, -6, 1.16)
      + a.form('470,352 420,384 350,404 282,412 270,428 274,470 262,500! 318,492 372,482 440,476 480,440', red, { dark: redD, sh: [-6, -24], in: a.ink('440,400 360,430 290,440', redD, 8) + a.ink('450,440 380,462 300,470', redD, 7) })
      + a.form('500,344 560,350 630,328 690,312 704,330 706,376 724,420! 660,410 590,424 520,440 486,420', red, { dark: redD, sh: [-6, -24], in: a.ink('530,390 610,376 690,348', redD, 8) + a.ink('540,420 620,402 700,392', redD, 7) })
      // tunic, one sweep from collar to the left knee
      + a.form('440,262 480,250 522,262 540,330 528,420 528,500 536,560 520,600! 488,606 460,640 424,690! 392,664 366,660 350,640! 396,580 424,520 432,420 426,330', red, { dark: redD, sh: [-26, -6], in: a.ink('500,300 496,430 470,540 420,650', redD, 10) + a.ink('462,300 452,430 440,540 396,620', redD, 7) })
      + rod([[424, 494], [480, 508], [534, 492]], [30, 34, 30], '#e0a04a', { dark: '#b8742f', sh: [-3, -11] })
      + a.form(a.rib('484,300 484,250 482,216', [46, 42, 44], 0), s.skinD, { dark: '#7d4534', line: s.line, sh: [-8, 0] }) + a.form('438,272 462,244 486,300 482,352! 470,320', '#f4e6c6', { dark: '#d3b98f', sh: [-3, -4] }) + a.form('530,272 506,244 486,300 482,352! 500,320', '#e6d2a8', { dark: '#c5a97c', sh: [-3, -4] });
    // head lifted to the light, hair streaming
    const hair = '#2b2a3a', hd = '#17182a';
    const head = a.form('520,86 568,70 612,84 650,62! 634,104 592,118 640,128! 590,146 548,146 516,140', hair, { dark: hd, sh: [-4, -8], in: a.ink('530,104 580,96 620,84', '#4d5570', 6) })
      + a.form('424,148 420,100 448,66 490,58 530,74 544,112 540,160 520,190 440,190', hair, { dark: hd, sh: [-4, -6] })
      + a.form('434,128 440,104 486,96 528,104 536,132 534,166 518,196 494,214 480,216 458,206 440,182 434,156', s.skin, { dark: s.skinD, line: s.line, sh: [-12, -4], in: '<ellipse cx="456" cy="174" rx="13" ry="7" fill="#d8674a" opacity=".45"/><ellipse cx="522" cy="174" rx="10" ry="7" fill="#d8674a" opacity=".45"/>' })
      + a.ink('446,154 458,143 471,153', '#3a2030', 5) + a.ink('504,153 516,143 527,153', '#3a2030', 5) + a.ink('442,132 456,124 472,129', hair, 5) + a.ink('502,129 517,123 530,131', hair, 5) + a.line('490,160 493,168 488,171', s.line, 2.4)
      + a.form('466,180! 486,186 510,179! 506,198 490,204 474,199', '#7d2f30', { dark: '#5c1f28', sh: [0, -4], ln: 0 }) + a.shape('470,182! 487,187 506,181! 504,188 488,192 473,189', '#fff6e4')
      + a.form('426,146 418,98 450,60 492,52 534,70 546,116 542,140! 528,116 508,104! 500,112 486,116! 482,106 476,104! 462,120 444,126! 438,140 436,160!', hair, { dark: hd, sh: [-4, -8], in: a.shape('442,90 470,68 506,68 526,84 494,80 462,90', '#4d5570') }) + a.form(a.rib('440,82 490,64 538,84', [13, 15, 13], 0), '#e0a04a', { dark: '#b8742f', sh: [-3, -5] });
    await K.svg(K.fig, body + head);
  };
})();
