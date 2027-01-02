// Mo in the cards: the strokes set the pose, his parts come from the art lane (tools/art/paint/mo.mjs). Page units = glyph units / k.
(() => {
  const V = window.Views, { rect, grad, ell, inS } = window.R4, A = () => window.Art;
  /** In the cards everything that is a stroke stays dark: wraps and sash are in shade, or the stroke falls apart. */
  const shade = (M, f) => { const C = M.C, o = { ...C }; Object.assign(C, { cream: '#4a5068', creamD: '#30364e', pants: '#3f4864', pantsD: '#272d45', sash: '#235a62', coat: '#33797e', coatD: '#1b4b5b' }); const s = f(); Object.assign(C, o); return s; };
  /** arms and hands against the light */
  const dim = (M, f) => { const o = { skin: M.C.skin, skinD: M.C.skinD }, d = M.skinO.dark; M.C.skin = '#ab6a44'; M.C.skinD = M.skinO.dark = '#7c432f'; const s = f(); Object.assign(M.C, o); M.skinO.dark = d; return s; };
  const bands = (list) => list.map(([y, h, c]) => `<rect x="-60" y="${y}" width="1200" height="${h}" fill="${c}"/>`).join('');
  const gr = (k, s) => `<g transform="scale(${k})">${s}</g>`;
  const hand = (a, M, x, y, r, f = 1, k = 1) => a.at(['6,-10 16,-26 22,-38', '11,-5 28,-16 38,-24', '13,2 32,0 42,-2', '10,8 26,14 34,18'].map((p) => a.form(a.rib(p, [10, 10, 6]), M.C.skin, { ...M.skinO, ln: 1.6 })).join('') + a.form('-14,-10 2,-15 15,-8 16,7 4,15 -12,12', M.C.skin, M.skinO) + a.form(a.rib('-4,-10 4,-20 14,-27', [10, 9, 6]), M.C.skin, { ...M.skinO, ln: 1.6 }), x, y, k, r, f);
  /** a boot that fills the broad foot of a stroke */
  const boot = (a, M, p) => a.form(p, M.C.shoe, { dark: a.lo(M.C.shoe, 0.5), sh: [-4, -9], ln: 2, flat: 1 });
  const town = (L, list) => list.map(([x, y, k], i) => (i % 4 === 3 ? L.pines(i, [[x - 14 * k, y, 74 * k], [x + 24 * k, y + 3, 56 * k]], '#3f7257', '#7fa35a') : L.house(x, y, k, { roof: ['#b8583c', '#5b7f88', '#8a5a72', '#c9763f'][i % 4] }))).join('');

  // ---- 大 : the laughing giant over the villages
  V.大 = [10, -2, 1070];
  window.Draw.大 = async (K) => {
    const a = A(), L = a.land, M = a.mo, C = M.C, v = V.大, [s, sd] = grad([[0, '#b9e2e8'], [0.3, '#dcf1ea'], [0.6, '#fdf6d8'], [1, '#fdf6d8']]), r = a.rng(5);
    const cl = (x, y, k) => a.at(a.form('-120,24 -104,-6 -66,-12 -44,-44 4,-48 34,-22 70,-28 96,-2 126,24', '#fffdf3', { dark: '#dfe6dc', sh: [-4, -16], ln: 0, flat: 1 }), x, y, k);
    let fields = ''; for (let i = 0; i < 26; i++) { const t = r(), y = 905 + 170 * t, x = -60 + 1180 * r(), w = (50 + 70 * r()) * (0.5 + t), h = (9 + 10 * r()) * (0.5 + t); fields += a.shape(`${x},${y}! ${x + w},${y - h * 0.4}! ${x + w * 1.2},${y + h}! ${x + w * 0.2},${y + h * 1.4}!`, ['#d8d27c', '#b4c76c', '#8fb362', '#e5cf86'][i % 4]); }
    const spots = []; for (let i = 0; i < 300 && spots.length < 42; i++) { const t = r(), y = 948 + 118 * t, x = 30 + 1040 * r(); if (spots.every(([u, w]) => Math.abs(u - x) > 46 + 24 * t || Math.abs(w - y) > 20 + 10 * t)) spots.push([x, y, 0.34 + 0.24 * t]); } spots.sort((p, q) => p[1] - q[1]);
    await K.brush(K.bg, sd + rect(s, v) + ell(900, 660, 420, 300, '#fffbe2', 0.9) + cl(300, 600, 1.05) + cl(790, 640, 1.25) + cl(960, 170, 0.8) + cl(70, 190, 0.6)
      + a.shape('-80,770 60,716 190,752 330,706 480,756 640,712 800,752 960,702 1110,750 1110,920 -80,920', '#b2d1c4') + a.shape('-80,835 200,806 520,828 860,800 1110,826 1110,1100 -80,1100', '#b9d08a') + a.shape('-80,905 260,880 560,905 860,884 1110,902 1110,1100 -80,1100', '#9cc06c') + fields
      + ell(190, 880, 130, 20, '#56805a', 0.9) + ell(900, 888, 150, 22, '#56805a', 0.9), { seed: 7 });
    await K.brush(K.bg, town(L, spots), { fig: 0.34, seed: 3, focus: [[540, 1010, 560, 0.7]] });
    await K.svg(K.bg, [[90, 620, 1.2], [140, 648, 0.9], [960, 520, 1.1], [1004, 548, 0.8], [250, 190, 0.8]].map(([x, y, k]) => L.bird(x, y, k, '#3c4a62')).join(''));
    const fig = shade(M, () => inS(K, [1, 2], bands([[0, 250, C.hair], [250, 120, '#a5643f'], [370, 600, C.pants]])) + inS(K, [0], bands([[200, 400, '#a5643f']]) + `<rect x="330" y="200" width="330" height="400" fill="${C.coat}"/>`)
      + gr(1.25, M.leg([360, 396], [290, 566], [134, 672], [-6, 2, 20, -1]) + M.leg([392, 390], [508, 562], [664, 676], [4, 0, 14])
        + boot(a, M, '96,668 130,656 168,664 176,690 150,702 110,700 84,692') + boot(a, M, '636,660 672,652 716,668 766,680 772,694 742,704 664,702 626,690')
        + M.coat('424,266 372,262 346,290 354,346 324,388 280,498! 308,520 342,522! 374,450 392,404! 420,450 462,514! 494,510 518,486! 458,400 440,346 440,298', [['366,380 330,450 312,512', 8], ['428,384 462,440 492,498', 8]], '280,498 308,520 342,522', ['352,352 396,360 440,350', '354,358 396,366 440,356'], '380,272 400,300 424,274')
        + dim(M, () => M.workArm([374, 302], [276, 338], [196, 356], { w: 54, cap: [0, -4] }) + hand(a, M, 172, 361, -14, -1, 1.2) + M.workArm([422, 300], [524, 302], [604, 300], { w: 54, cap: [0, -4] }) + hand(a, M, 628, 295, 14, 1, 1.2))
        + M.scarfWrap('360,266 384,284 414,284 434,262', [26, 36, 34, 26]) + a.at(M.heads.laugh(), 392, 168, 1.4, 4)));
    await K.brush(K.fig, fig, { fig: 1, focus: [[500, 215, 130, 0.95], [205, 455, 60, 0.8], [800, 362, 60, 0.8]], keep: 0.3, tint: ['#bfe0e6', '#a8b45c', 0.3] });
  };

  // ---- 人 : striding along, seen from the side; one near arm, plain to see
  V.人 = [0, 30, 1050];
  window.Draw.人 = async (K) => {
    const a = A(), L = a.land, M = a.mo, C = M.C, v = V.人, [s, sd] = grad([[0, '#fbdcae'], [0.25, '#fdebc8'], [0.7, '#fff6de'], [1, '#fff6de']]), r = a.rng(8);
    let grass = ''; for (let i = 0; i < 120; i++) { const t = r(), y = 880 + 200 * t, x = -20 + 1100 * r(), h = (16 + 24 * r()) * (0.6 + t); grass += a.ink(`${x},${y} ${x + h * 0.22},${y - h * 0.6} ${x + h * 0.6},${y - h}`, ['#a87b43', '#8f6638', '#d6aa63', '#e9c887'][i % 4], 7); }
    await K.brush(K.bg, sd + rect(s, v) + ell(790, 560, 330, 300, '#fffbe8', 0.95) + '<circle cx="790" cy="560" r="62" fill="#fffdf2"/>' + a.shape(a.rib('-40,190 160,176 380,188 560,174', [4, 22, 18, 3], 0), '#fbe3bd') + a.shape(a.rib('540,250 760,226 1000,240', [6, 60, 8], 0), '#fff3d6') + a.shape(a.rib('700,120 860,110 1000,122', [4, 18, 4], 0), '#fff0d0')
      + a.shape('-60,760 120,690 260,742 420,700 600,760 780,716 930,752 1100,704 1100,900 -60,900', '#eccaa0') + a.shape('-60,806 220,776 520,800 820,772 1100,796 1100,1100 -60,1100', '#ecd0a2') + a.shape('-60,842 260,826 560,836 860,824 1100,838 1100,1100 -60,1100', '#dcb47c')
      + a.shape('420,1100 560,960 640,890 690,838 730,838 740,890 740,960 780,1100', '#ecd0a0') + ell(120, 850, 100, 12, '#9a6f45', 0.6) + ell(900, 862, 130, 12, '#9a6f45', 0.6) + grass, { seed: 11 });
    await K.brush(K.bg, L.pines(4, [[968, 800, 84], [1000, 806, 64], [940, 806, 52]], '#8a7a54', '#b59a63') + L.house(196, 786, 0.46, { roof: '#a5603f' }), { fig: 0.34, focus: [[196, 776, 60], [970, 770, 80]] });
    const fig = shade(M, () => inS(K, [0, 1], bands([[0, 1000, C.pants]])) + inS(K, [0], bands([[0, 240, C.hair], [240, 50, C.redD], [290, 180, C.coat]]))
      + gr(1.2, M.leg([352, 384], [268, 508], [92, 650], [32, 4, 18], true) + M.leg([402, 378], [544, 552], [712, 668], [-4, 2, 12]) + boot(a, M, '684,656 716,646 760,660 812,668 824,680 790,692 706,694 674,684')
        + M.coat('446,236 402,234 380,262 372,320 326,366 272,470! 300,498 332,500! 374,444 400,398! 438,440 486,492! 514,482 528,458! 446,376 426,340 456,290', [['376,360 326,430 302,490', 8], ['424,370 466,424 504,474', 8]], '272,470 300,498 332,500', ['364,350 396,362 432,352', '366,356 396,368 432,358'], '410,240 428,266 448,242')
        + dim(M, () => M.workArm([418, 270], [392, 352], [456, 340], { w: 56, cap: [-4, 2], bulge: -1 }) + M.grip(468, 334, 60)) + M.scarfWrap('392,232 414,250 440,246 454,228', [24, 34, 32, 24]) + a.at(M.heads.level({ eye: { look: [1.5, 0] } }), 426, 158, 1.26, 4)));
    await K.brush(K.fig, fig, { fig: 1, focus: [[515, 200, 120, 0.95], [560, 400, 50, 0.8]], keep: 0.3, tint: ['#ffd9a8', '#a8703c', 0.3] });
  };
})();
