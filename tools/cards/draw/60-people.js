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
  /** eyes open and bright, looking up and out */
  const eye = (a, x, y, k) => a.shape(`${x - 12 * k},${y + 1} ${x - 7 * k},${y - 8} ${x + 2},${y - 10} ${x + 11 * k},${y - 4} ${x + 10 * k},${y + 6} ${x},${y + 9} ${x - 9 * k},${y + 7}`, '#fff6e4') + `<ellipse cx="${x + 1}" cy="${y - 1}" rx="${6.6 * k}" ry="8.4" fill="#3a2430"/><ellipse cx="${x + 1}" cy="${y + 3}" rx="${4.4 * k}" ry="3.6" fill="#8a5138"/><circle cx="${x + 3}" cy="${y - 4.4}" r="2.5" fill="#fffdf4"/>` + a.ink(`${x - 13 * k},${y + 1} ${x - 7 * k},${y - 9} ${x + 2},${y - 11.5} ${x + 12 * k},${y - 5}`, '#2a1626', 5.4);
  /** the heroine of 大 人 小 口: dark hair tied back, gold band */
  const heroine = (a, s, open) => { const hair = '#2b2a3a', hd = '#17182a';
    return a.form('520,80 560,74 592,92 622,84! 606,112 580,122 606,138! 574,146 544,142 516,136', hair, { dark: hd, sh: [-4, -8], in: a.ink('530,104 580,96 620,84', '#4d5570', 6) })
      + a.form('424,148 420,100 448,66 490,58 530,74 544,112 540,160 520,190 440,190', hair, { dark: hd, sh: [-4, -6] })
      + a.form('434,128 440,104 486,96 528,104 536,132 534,166 518,196 494,214 480,216 458,206 440,182 434,156', s.skin, { dark: s.skinD, line: s.line, sh: [-7, -2], flat: 1, in: '<ellipse cx="456" cy="174" rx="13" ry="7" fill="#c9543a" opacity=".5"/><ellipse cx="522" cy="174" rx="10" ry="7" fill="#c9543a" opacity=".5"/>' })
      + (open ? eye(a, 459, 150, 1) + eye(a, 515, 150, 0.94) : a.ink('446,154 458,143 471,153', '#2a1626', 6) + a.ink('504,153 516,143 527,153', '#2a1626', 6)) + a.ink('442,132 456,124 472,129', hair, 5) + a.ink('502,129 517,123 530,131', hair, 5) + a.line('490,160 493,168 488,171', s.line, 2.4)
      + (open ? a.form('472,181! 487,185 502,180! 499,193 488,198 477,193', '#7d2f30', { dark: '#5c1f28', sh: [0, -3], ln: 0 }) + a.shape('475,182! 487,185.4 499,181.6! 497,186 488,188 478,187', '#fff6e4') : a.form('466,180! 486,186 510,179! 506,198 490,204 474,199', '#7d2f30', { dark: '#5c1f28', sh: [0, -4], ln: 0 }) + a.shape('470,182! 487,187 506,181! 504,188 488,192 473,189', '#fff6e4'))
      + a.form('426,146 418,98 450,60 492,52 534,70 546,116 542,140! 528,116 508,104! 500,112 486,116! 482,106 476,104! 462,120 444,126! 438,140 436,160!', hair, { dark: hd, sh: [-4, -8], in: a.shape('442,90 470,68 506,68 526,84 494,80 462,90', '#4d5570') }) + a.form(a.rib('440,82 490,64 538,84', [13, 15, 13], 0), '#a8702c', { dark: '#7c4c22', sh: [-3, -5] }); };
  /** the brush over flat forms: warm light to the left, cool in the folds, never past the outline */
  const glaze = (K, seed) => K.on(K.fig, (c) => { const { fbm } = window.Brush; c.globalCompositeOperation = 'source-atop'; K.dabs({ box: [60, 30, 1000, 940], n: 800, len: 80, w: 17, dir: (x, y) => 1.3 + 0.9 * fbm(x / 120, y / 120, seed), col: (x, y) => { const v = fbm(x / 54, y / 70, seed + 1); return v > 0.12 ? '#ffdca0' : v < -0.16 ? '#1b1838' : null; }, a: 0.055, dry: 0.12, jit: 0.005, seed }); c.globalCompositeOperation = 'source-over'; });
  window.Folk = { glaze, rod, shoe, hand, fist, SK, pt, sub, heroine };
  const DAY = ['#9fb4d2', '#d6d3de', '#f6ead9', '#fffdf4'];

  // 大 : a giant seen from low down, arms flung out past the clouds
  window.Draw.大 = async (K) => {
    const a = A(), L = a.land, red = '#c23f2e', redD = '#8b2530', blue = '#2c3a5c', s = { skin: '#a9673f', skinD: '#7c4430', line: '#5a2a20' };
    const EVE = ['#a98aa6', '#dfb3a4', '#fbdcae', '#fff6dc'], G = ['#4d8f56', '#7fae54', '#c9cf74'];
    K.sky([[0, '#84bcc8'], [0.3, '#b9d8cc'], [0.55, '#efe3ba'], [0.76, '#fbcf95'], [1, '#fbcf95']]);
    await K.svg(K.bg, L.halo(60, 640, 700, '#fff3c4', 1) + L.paint(L.streaks(4, 4, 700, -30, 380, 120, '#f6ecd0', 0.8) + L.streaks(6, 3, -60, 120, 300, 100, '#f6ecd0', 0.8)) + L.paint(L.cumulus(50, 760, 560, 330, 12, EVE, { n: 26, size: 1.2, lx: -1 }) + L.cumulus(990, 770, 600, 450, 31, EVE, { n: 32, size: 1.2, lx: -1 }))
      + L.paint(L.range(5, 800, 70, '#c3bfa8', { x0: -200, x1: 1300, foot: 120 })) + L.mist(510, 830, 700, 50, '#ffe9bb', 0.9));
    K.on(K.bg, () => { K.hill([[-80, 872], [150, 856], [330, 866], [520, 880], [720, 872], [900, 858], [1120, 872]], '#c3c56c', '#8fae55', { y0: 850, y1: 1090, seed: 4 });
      // small fields, and the long shadow that starts under the right foot
      const r = a.rng(9); for (let n = 0; n < 34; n++) { const y = 912 + 170 * r() ** 0.8, t = (y - 912) / 170, x = -80 + 1220 * r(), w = (34 + 60 * r()) * (0.5 + t), h = (6 + 8 * r()) * (0.5 + t); K.fill([[[x, y], [x + w, y - h * 0.3], [x + w * 1.25, y + h], [x + w * 0.2, y + h * 1.3]]], ['#d9cf7e', '#a9bd62', '#7fa35a', '#e6d590', '#9fc07a'][n % 5], { a: 0.75, r: 2 }); }
      const sh = K.canvas(); K.on(sh, (c) => { c.filter = `blur(${Math.round(5 * K.k)}px)`; K.fill([[[800, 902], [930, 900], [1010, 930], [1130, 950], [1130, 1060], [980, 1010], [860, 950]]], '#4b6f58', { r: 4 }); K.fill([[[110, 893], [214, 894], [330, 922], [300, 936], [180, 912]]], '#4b6f58', { r: 3 }); }); K.stamp(sh, K.c, 0.42); });
    const roofs = ['#b8583c', '#5b7f88', '#8a5a72', '#c98a4a'], rr = a.rng(21); let town = ''; const spots = [];
    for (let n = 0; n < 200 && spots.length < 34; n++) { const t = rr(), y = 926 + 150 * t, left = rr() < 0.5, x = left ? -70 + (190 + 190 * t) * rr() : 1100 - (190 + 170 * t) * rr(); if (spots.every(([u, v]) => Math.abs(u - x) > 42 + 26 * t || Math.abs(v - y) > 17 + 12 * t)) spots.push([x, y, 0.27 + 0.2 * t]); }
    spots.sort((p, q) => p[1] - q[1]).forEach(([x, y, k], n) => { town += n % 7 === 3 ? L.pavilion(x, y, k * 1.15) : n % 3 === 1 ? L.pines(n, [[x - 12 * k, y, 74 * k], [x + 26 * k, y + 3, 56 * k]], '#3f7257', '#7fa35a') : L.house(x, y, k, { roof: roofs[n % 4] }); });
    await K.svg(K.bg, L.edge(town) + L.paint(L.leaves(440, 1100, 120, 26, G, 7) + L.leaves(660, 1104, 130, 24, G, 9)));
    // tiny birds below his hands
    await K.svg(K.bg, [[930, 540, 1.2], [984, 516, 0.9], [1010, 566, 0.8], [60, 590, 1.1], [110, 620, 0.8], [90, 560, 0.7]].map(([x, y, k]) => L.bird(x, y, k, '#4a4a68')).join(''));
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
    const head = heroine(a, s, true);
    await K.svg(K.fig, body + `<g transform="translate(486 158) scale(1.42) translate(-487 -140)">${head}</g>`); glaze(K, 3);
  };
})();
(() => {
  const { rod, shoe, hand, fist, SK, pt, sub, heroine, glaze } = window.Folk; const A = () => window.Art;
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

  // 小 : a child no bigger than your thumb gliding down on two leaves, among grass as tall as trees
  window.Draw.小 = async (K) => {
    const a = A(), L = a.land, robe = '#33437a', robeD = '#212a58', s = { skin: '#a9673f', skinD: '#7c4430', line: '#5a2a20' }, G = ['#5f9f58', '#8cc069', '#c9de7c'];
    K.sky([[0, '#dfe8a8'], [0.45, '#e9eeb8'], [0.8, '#e6ebac'], [1, '#cbdc90']]);
    K.on(K.bg, () => { K.glow(200, 40, 620, '#fffbe2', 0.9);
      const far = K.canvas(); K.on(far, (c) => { c.filter = `blur(${Math.round(10 * K.k)}px)`; for (const [d, w, col] of [['M150,1150 C140,800 210,420 120,-100', 40, '#dfe8ac'], ['M330,1150 C340,960 380,760 350,640', 30, '#e2eab4'], ['M900,1150 C930,760 850,360 960,-100', 44, '#dbe6a8'], ['M760,1150 C740,980 700,900 720,760', 30, '#e2eab4']]) { c.strokeStyle = css(col); c.lineWidth = w; c.stroke(new Path2D(d)); } }); K.stamp(far); });
    // morning light between the blades
    K.on(K.bg, (c) => { c.save(); c.filter = `blur(${Math.round(16 * K.k)}px)`; for (const [x, w] of [[120, 90], [360, 60], [620, 110]]) { c.fillStyle = K.grad(x, -60, x + 300, 1000, [0, '#fffef4', 0.85], [1, '#fffef4', 0]); K.trace([[[x, -80], [x + w, -80], [x + w + 380, 1050], [x + 230, 1050]]]); c.fill(); } c.restore(); });
    const blade = (d, w, c0, c1) => a.form(a.rib(d, w, 0), c0, { dark: c1, sh: [-16, -4], ln: 0, in: a.ink(d, a.hi(c0, 0.4), 5) });
    const shell = a.form('-96,22 -100,-36 -66,-92 0,-112 66,-90 98,-34 88,26 40,52 -50,52', '#e6c48c', { dark: '#cda06a', sh: [-16, -20], ln: 0, in: a.ink('-84,18 -72,-52 -14,-88 46,-66 62,-12 28,26 -22,18 -36,-20 -8,-44 20,-26', '#bd9058', 11) + a.ink('-70,-58 -30,-90 16,-96', '#f7e2b4', 9) });
    const snail = a.form('-210,70 -196,30 -168,-18 -140,-26 -118,-6 -112,30 -60,44 60,44 150,58 196,76! 60,84 -120,84', '#dccba6', { dark: '#bfa97f', sh: [-4, -16], ln: 0 }) + a.line('-160,-16 -182,-62', '#dccba6', 8) + a.line('-138,-18 -142,-72', '#dccba6', 8) + L.disc(-183, -66, 8, '#5a4a40') + L.disc(-142, -76, 8, '#5a4a40') + a.ink('-190,38 -178,46 -164,42', '#8d7454', 4) + a.at(shell, 20, 0);
    await K.svg(K.bg, L.paint(L.leaves(560, 1080, 420, 60, ['#8dbb66', '#a9cd76', '#d3e29a'], 5)) + a.at(snail, 868, 940, 1.1) + L.edge(blade('-50,1140 -20,760 30,380 -40,40', [110, 92, 60, 4], '#78ad58', '#568a4c') + blade('60,1140 70,900 20,640 -70,470', [90, 70, 44, 4], '#9cc768', '#74a656') + blade('1110,1140 1080,820 1000,500 1080,120', [100, 90, 60, 4], '#78ad58', '#568a4c') + blade('1010,1140 1030,1000 1090,860 1130,800', [80, 64, 40, 4], '#9cc768', '#74a656') + L.grass(5, 60, -60, 1090, 1080, 1100, 110, G)));
    // one dew drop, as big as her head
    await K.svg(K.bg, a.at(a.form('0,-64 30,-22 46,16 30,48 0,58 -30,48 -46,16 -30,-22', '#dff0e6', { dark: '#a6cfc4', sh: [-10, -14], ln: 0, in: a.ink('-26,18 -14,40 8,46', '#ffffff', 8) + L.disc(-16, -8, 9, '#ffffff') }), 52, 800, 1.0));
    // the breeze that carries her, and the sleeves that hold the leaves: pale, in the quiet layer, no outline
    K.on(K.fl, () => { for (const [d, w] of [['M940,240 C760,180 620,250 560,330', 9], ['M980,700 C820,760 700,760 610,700', 9], ['M60,330 C140,260 240,280 300,340', 8], ['M330,980 C420,1010 520,990 600,950', 8]]) K.pull(line(d), (t) => w * Math.sin(Math.PI * t) ** 0.8, '#ffffff', { a: 0.75, dry: 0.35, seed: w + d.length, n: 9 }); });
    const sleeve = { dark: '#dfe0a8', ln: 0, sh: [-4, -22], flat: 1 };
    await K.svg(K.fl, a.form(a.rib('470,560 400,590 340,560 268,604', [22, 30, 26, 3], 0), '#f4e2aa', { dark: '#ecd28c', sh: [-3, -8], ln: 0 })
      + a.form('500,306 440,318 360,352 300,384 288,404 306,436 346,446! 400,420 450,408 500,412', '#fffdf2', sleeve) + a.form('548,306 610,316 676,348 712,372 716,398 698,424 664,432! 626,408 580,402 548,412', '#fffdf2', sleeve));
    const leaf = (edge, rib, veins) => a.form(edge, '#3f8a48', { dark: '#286441', line: '#1f4f38', sh: [-10, -10], in: a.ink(rib, '#9fce74', 8) + veins.map((v) => a.ink(v, '#74b45f', 4.5)).join('') });
    await K.svg(K.fig, leaf('298,404 306,456 292,528 250,598 186,646 146,664! 142,612 148,540 186,470 238,424', '296,408 250,500 196,590 148,660', ['268,466 226,474 196,500', '246,508 206,520 172,552', '222,552 190,566 162,600', '278,452 286,488 276,530', '250,500 256,540 240,580', '220,554 218,586 200,620'])
      + leaf('690,374 752,390 824,432 876,490 910,556 908,620! 858,606 800,560 744,498 704,434', '694,378 764,440 838,516 906,616', ['740,420 790,426 830,452', '784,460 834,472 870,506', '824,502 868,522 894,560', '726,408 732,450 760,494', '772,448 782,500 812,542', '820,498 834,546 862,584'])
      + rod([[506, 700], [500, 800], [474, 836], [432, 818], [376, 790]], [62, 58, 50, 42, 32], '#3b3a5c', { dark: '#262543', sh: [-4, -9], cap: 0.7 }) + shoe(366, 786, 154, 0.66, -1, '#4a2c2a')
      + rod([[536, 700], [542, 826], [526, 886], [470, 866], [402, 824]], [72, 70, 66, 54, 40], '#8f5f38', { dark: '#63402a', sh: [-7, -11], cap: 0.7, in: [[436, 800, 424, 870], [462, 814, 452, 884]].map(([x, y, u, v]) => a.line(`${x},${y} ${u},${v}`, '#503023', 3.4)).join('') }) + shoe(394, 820, 152, 0.8, -1, '#4a2c2a')
      + a.form(a.rib('516,330 515,300 512,262', [50, 46, 46], 0), s.skinD, { dark: '#5f3226', line: s.line, sh: [-6, 0] })
      // a wrapped robe, its hem blown back
      + a.form('472,306 516,296 560,306 580,400 584,520 596,620 612,742! 570,728 530,760 486,748 424,774! 448,700 462,600 466,480 460,380', robe, { dark: robeD, sh: [-26, -8], in: a.ink('500,560 490,660 452,752', robeD, 10) + a.ink('548,560 552,660 560,728', robeD, 10) + a.ink('560,312 520,400 474,470', '#f2d68a', 9) + a.line('424,774 486,748 530,760 570,728 612,742', '#d39a3c', 12) })
      + rod([[464, 524], [520, 538], [584, 522]], [32, 36, 32], '#c98a34', { dark: '#96602a', sh: [-3, -11] })
      + `<g transform="translate(512 168) rotate(-6) scale(-1.36 1.36) translate(-487 -140)">${heroine(a, s, true)}</g>`);
    glaze(K, 5);
    await K.svg(K.fr, hand(318, 398, 150, 0.8, -1, s) + hand(678, 384, 28, 0.8, 1, s));
  };
  const { css, line } = window.Brush;

  // 口 : the heroine calling across a valley at sunset; painted planes, light from the left
  window.Draw.口 = async (K) => {
    const a = A(), L = a.land, { fbm, clamp, ramp, catmull, mix, rng } = window.Brush, EVE = ['#8d5f80', '#c97c80', '#f3a882', '#ffdba0'];
    K.sky([[0, '#7f6f9c'], [0.4, '#e08f78'], [0.66, '#fbbb7a'], [1, '#fbbb7a']]);
    await K.svg(K.bg, L.halo(-10, 830, 420, '#fff0bc', 1) + L.disc(-4, 812, 74, '#fff6d8') + L.paint(L.cumulus(1080, 800, 380, 230, 12, EVE, { n: 20, size: 1.2, lx: -1 }) + L.cumulus(-60, 700, 260, 120, 31, EVE, { n: 16, size: 1.2 })) + L.paint(L.range(5, 900, 90, '#c97f80', { x0: -200, x1: 1300, foot: 120 }) + L.range(9, 960, 90, '#9a5f7a', { x0: -200, x1: 1300, foot: 120 }) + L.range(14, 1030, 70, '#6b4668', { x0: -200, x1: 1300, foot: 200, end: 1 })) + L.mist(510, 940, 760, 26, '#ffd9a8', 0.6) + L.edge(L.house(60, 1034, 0.5, { roof: '#5a3550', lit: true }) + L.pines(3, [[6, 1046, 90], [118, 1050, 60], [1010, 1040, 100], [1058, 1050, 74]], '#4a2f52', '#8d5f80')));
    // shoulders, collar and the hair behind, blown to the right
    await K.svg(K.bg, a.form('1000,-80 1060,120 1040,340 1086,520 1130,600 1200,640 1200,-80', '#2b2a3a', { dark: '#17182a', sh: [-10, 0], ln: 0, in: a.ink('1060,-60 1100,160 1080,380 1140,560', '#4d5570', 16) }) + a.form('180,1140 300,1056 420,1030 640,1030 760,1060 880,1140', '#c23f2e', { dark: '#8b2530', sh: [-20, -14], ln: 0 }) + a.form('380,900 400,1040 510,1110 640,1040 664,900', '#a9673f', { dark: '#74402f', sh: [-50, 90], ln: 0 }) + a.form('360,1030 400,1020 520,1120 480,1150', '#f4e6c6', { dark: '#d3b98f', sh: [-6, -6], ln: 0 }) + a.form('690,1030 650,1020 520,1120 560,1150', '#e6d2a8', { dark: '#c5a97c', sh: [-6, -6], ln: 0 }));
    const skin = ramp([0, '#96543e'], [0.22, '#bc754c'], [0.45, '#d8945e'], [0.66, '#e7ac76'], [0.84, '#f3c48e'], [1, '#fcdcae']);
    const face = [catmull([[60, -90], [964, -90], [1000, 120], [1002, 300], [986, 470], [948, 640], [872, 790], [760, 910], [640, 986], [528, 1006], [420, 986], [300, 900], [190, 780], [108, 640], [64, 470], [42, 300], [40, 120], [60, -90]], 8)];
    // a head of planes: cheeks, brow, nose, the muscle round the mouth, the chin
    const G = (x, y, cx, cy, rx, ry, h) => h * Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
    const Z = (x, y) => 560 * Math.sqrt(Math.max(0.02, 1 - ((x - 512) / 540) ** 2 - ((y - 380) / 700) ** 2)) + G(x, y, 150, 400, 130, 120, 70) + G(x, y, 884, 400, 130, 120, 70) + G(x, y, 516, 170, 60, 90, 90) + G(x, y, 516, 900, 170, 70, 60) + G(x, y, 512, 830, 200, 40, -22) - G(x, y, 290, 110, 130, 50, 50) - G(x, y, 744, 104, 130, 50, 50) + G(x, y, 516, 30, 330, 50, 40);
    const V = (x, y) => { const e = 14, dx = (Z(x + e, y) - Z(x - e, y)) / (2 * e), dy = (Z(x, y + e) - Z(x, y - e)) / (2 * e), n = Math.hypot(dx, dy, 1); return (0.6 * dx + 0.3 * dy + 0.74) / n; };
    const tone = (x, y) => { const v = 0.1 + 0.86 * V(x, y) + 0.1 * fbm(x / 130, y / 130, 6); const ex = Math.max(0, 226 - x, x - 830, 262 - y, y - 750), lift = clamp(1.3 - ex / 110); return Math.max(clamp(0.7 * (Math.round(v * 6) / 6) + 0.3 * v), 0.82 * lift); };
    K.on(K.bg, () => K.form(() => K.fill(face, '#000', { r: 3, wl: 90 }), (c) => { c.fillStyle = css('#dd9a60'); c.fillRect(-100, -100, 1300, 1300);
      const base = K.canvas(); K.on(base, (b) => { b.filter = `blur(${Math.round(7 * K.k)}px)`; K.dabs({ box: [0, -100, 1040, 1040], n: 2600, len: 90, w: 34, dir: (x, y) => Math.atan2(y - 420, x - 512) + 1.57, col: (x, y) => skin(tone(x, y)), a: 0.9, dry: 0, jit: 0.004, seed: 2 }); }); K.stamp(base, c);
      K.dabs({ box: [20, -90, 1020, 1020], n: 1500, len: 120, w: 24, dir: (x, y) => Math.atan2(y - 420, x - 512) + 1.57 + 0.5 * fbm(x / 160, y / 160, 2), col: (x, y) => skin(tone(x, y)), a: 0.3, dry: 0.1, jit: 0.006, seed: 3 });
      // warmth in the cheeks, and the light catching the left side of the face
      for (const [x, y] of [[130, 470], [910, 470]]) { c.fillStyle = K.radial(x, y, 130, [0, '#d8603c', 0.42], [1, '#d8603c', 0]); c.fillRect(x - 140, y - 140, 280, 280); }
      K.pull(catmull([[58, 180], [66, 420], [118, 620], [210, 770]], 12), (t) => 9 * Math.sin(Math.PI * t), '#ffe6b4', { a: 0.75, dry: 0.3, seed: 4 });
      // nose: one plane of shade, one touch of light
      K.fill([catmull([[548, 90], [562, 140], [572, 186], [552, 206], [524, 208], [536, 170], [548, 90]], 6)], '#b87048', { a: 0.4, r: 3 }); K.fill([catmull([[500, 120], [516, 116], [522, 170], [508, 184], [496, 168], [500, 120]], 6)], '#ffdda6', { a: 0.4, r: 3 }); K.pull(catmull([[484, 214], [500, 226], [514, 222]], 8), () => 4.5, '#6e3428', { a: 0.9, dry: 0, seed: 2 }); K.pull(catmull([[530, 224], [546, 226], [558, 212]], 8), () => 4.5, '#6e3428', { a: 0.9, dry: 0, seed: 3 });
      // eyes shut tight with the force of the call
      const ink = (p, w, col = '#2a1626', al = 0.96) => { const q = catmull(p, 14), W = (t) => w * Math.sin(Math.PI * clamp(0.06 + 0.88 * t)) ** 0.7, side = (sg) => q.map(([x, y], n) => { const u = q[Math.max(0, n - 1)], v = q[Math.min(q.length - 1, n + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, h = (sg * W(n / (q.length - 1))) / 2; return [x - ((v[1] - u[1]) / l) * h, y + ((v[0] - u[0]) / l) * h]; }); K.fill([[...side(1), ...side(-1).reverse()]], col, { a: al, r: 1.4 }); };
      ink([[176, 118], [232, 158], [300, 166], [372, 140], [404, 108]], 12); ink([[636, 104], [672, 138], [742, 160], [808, 148], [860, 108]], 12);
      ink([[176, 120], [150, 116], [128, 98]], 6); ink([[860, 110], [886, 104], [904, 84]], 6); ink([[206, 92], [290, 70], [380, 92]], 5, '#8a4a34', 0.7); ink([[664, 88], [748, 64], [836, 86]], 5, '#8a4a34', 0.7);
      ink([[150, 20], [250, -24], [400, 24]], 15, '#2b2a3a'); ink([[640, 20], [790, -28], [886, 16]], 15, '#2b2a3a'); }));
    // hair over the temples and brow
    await K.svg(K.bg, a.form('-80,-90 1120,-90 1110,-20 1050,40! 1010,0 950,-6 880,30! 870,-10 800,-30 700,-30! 660,-20 600,20 566,84! 560,30 540,0 500,-20! 470,20 430,44 380,56! 400,10 380,-20 330,-34! 240,-20 130,20 60,110! 40,20 -10,20 -80,60', '#2b2a3a', { dark: '#17182a', sh: [-6, -12], ln: 0 }) + a.form(a.rib('30,-70 24,120 34,300 20,440 54,560', [90, 84, 66, 40, 3], 0), '#2b2a3a', { dark: '#17182a', sh: [-14, 0], ln: 0, in: a.ink('14,-60 10,140 18,320 14,440', '#5b6484', 10) }) + a.form(a.rib('1010,-70 1014,110 1000,260 1040,400 1100,480', [90, 80, 60, 40, 3], 0), '#2b2a3a', { dark: '#17182a', sh: [-14, 0], ln: 0, in: a.ink('1000,-60 1002,120 992,260 1030,390', '#4d5570', 9) }));
    const out = '216,298 262,290 330,300 420,294 510,284 600,260 690,244 772,262 838,308 834,356 802,420 774,500 754,590 758,650 746,694 690,714 600,724 500,738 420,746 372,768 334,764 300,728 284,650 268,540 244,440 214,350', inn = '322,384 360,366 420,360 500,350 600,332 660,330 696,350 700,390 688,450 668,530 652,606 624,642 560,654 460,666 396,670 364,640 350,550 332,460';
    const OUT = catmull(a.P(out).map((v) => [v.x, v.y]).concat([[216, 298]]), 6), INN = catmull(a.P(inn).map((v) => [v.x, v.y]).concat([[322, 384]]), 6);
    K.on(K.fl, () => { K.form(() => K.fill([OUT], '#000', { r: 0 }), (c) => { c.fillStyle = K.grad(0, 330, 0, 690, [0, '#10040a'], [1, '#14060c']); c.fillRect(0, 0, 1100, 1100);
      K.fill([catmull([[420, 640], [440, 606], [490, 590], [550, 584], [596, 598], [610, 628], [560, 640], [480, 650], [420, 640]], 8)], '#5a2434', { r: 3 }); K.pull(catmull([[456, 612], [510, 600], [576, 600]], 8), (t) => 7 * Math.sin(Math.PI * t), '#8a3f4c', { a: 0.7, dry: 0.2, seed: 1 });
      const teeth = [catmull([[310, 350], [420, 336], [560, 320], [710, 312], [696, 352], [640, 372], [560, 384], [470, 394], [390, 402], [336, 396], [310, 350]], 8)]; K.form(() => K.fill(teeth, '#000', { r: 1 }), (q) => { q.fillStyle = K.grad(310, 0, 710, 0, [0, '#fff4dc'], [1, '#dcc3a8']); q.fillRect(0, 0, 1100, 1100); }); }); });
    // lips, the strokes: rose brown, lit from the left, painted round the opening
    const m = K.canvas(); K.on(m, (c) => { K.fill([OUT], '#000', { r: 1.5, wl: 60 }); c.globalCompositeOperation = 'destination-out'; K.fill([INN], '#000', { r: 1.5, wl: 60 }); c.globalCompositeOperation = 'source-over'; }); const E = K.relief(m), fl = K.flow([0, 1, 2]), lip = ramp([0, '#7c2c2e'], [0.4, '#99403a'], [0.75, '#b45a4a'], [1, '#d07f64']);
    K.on(K.fig, () => K.form(() => K.stamp(m), (c) => { c.fillStyle = css('#99403a'); c.fillRect(-100, -100, 1300, 1300);
      K.dabs({ box: [190, 230, 860, 790], n: 2600, len: 90, w: 10, dir: (x, y) => fl(x, y).ang + 0.25 * fbm(x / 60, y / 60, 2), col: (x, y) => { const e = E(x, y); if (!e.d) return null; const b = clamp(e.d / 26); return lip(clamp(0.17 + 0.21 * b + 0.3 * b * (0.4 + e.light) - 0.16 * clamp((x - 560) / 300) + 0.24 * b * fbm(x / 50, y / 50, 4))); }, a: 0.5, dry: 0.2, seed: 6 });
      for (const [q, w] of [[[[300, 318], [400, 322], [480, 312]], 7], [[[420, 708], [500, 700], [590, 688]], 9], [[[254, 360], [284, 480], [306, 600]], 6]]) K.pull(catmull(q, 12), (t) => w * Math.sin(Math.PI * t), '#e9a487', { a: 0.55, dry: 0.35, seed: w }); }));
    // the call itself: warm breath leaving the mouth and riding the wind, in broken brush strokes
    K.on(K.fl, (c) => { c.save(); c.filter = `blur(${Math.round(9 * K.k)}px)`; const W = (t) => 10 + 44 * Math.sin(Math.PI * clamp(0.02 + 0.66 * t)) ** 1.5; K.pull(catmull([[800, 560], [880, 600], [960, 590], [1040, 530], [1130, 420]], 14), W, '#fff0d0', { a: 0.42, dry: 0, seed: 5, n: 34 }); c.restore();
      K.pull(catmull([[850, 606], [930, 610], [1010, 566], [1110, 460]], 14), (t) => 8 * Math.sin(Math.PI * t), '#fffaec', { a: 0.7, dry: 0.4, seed: 8, n: 9 }); K.pull(catmull([[900, 640], [980, 628], [1060, 570], [1130, 510]], 14), (t) => 6 * Math.sin(Math.PI * t), '#fffaec', { a: 0.6, dry: 0.4, seed: 9, n: 8 });
      const r = rng(6); for (let i = 0; i < 9; i++) { const x = 890 + 190 * r(), y = 600 - (x - 890) * 0.7 + 130 * (r() - 0.5), A = -0.9 + 1.2 * r(), C = Math.cos(A), S = Math.sin(A), z = 0.9 + 0.7 * r(), q = (u, v) => `${x + z * (u * C - v * S)},${y + z * (u * S + v * C)}`; K.fill(`M${q(-16, 0)} Q${q(-2, -13)} ${q(18, -2)} Q${q(2, 9)} ${q(-16, 0)}Z`, ['#fff3d4', '#e8684a', '#ffc98a'][i % 3], { a: 0.95, r: 0 }); } });
  };
})();
