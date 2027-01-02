// Round 4: cards with a view of their own. Sketched with the art lane's forms, then laid in with its brush pass.
(() => {
  const A = () => window.Art, V = window.Views, rect = (f, v) => `<rect x="${v[0] - 5}" y="${v[1] - 5}" width="${v[2] + 10}" height="${v[2] + 10}" fill="${f}"/>`;
  let n = 0; const grad = (st, o = 'x1="0" y1="0" x2="0" y2="1"', tag = 'linearGradient') => { const id = `rg${n++}`; return [`url(#${id})`, `<${tag} id="${id}" ${o}>${st.map(([t, c, a = 1]) => `<stop offset="${t}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</${tag}>`]; };
  const ell = (x, y, rx, ry, c, a) => { const [f, d] = grad([[0, c, a], [0.5, c, a * 0.5], [1, c, 0]], '', 'radialGradient'); return `${d}<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`; };
  const S = (K, i, fill) => `<path d="${K.g.strokes[i]}" fill="${fill}"/>`, inS = (K, ids, body) => { const id = `cs${n++}`; return `<clipPath id="${id}">${ids.map((i) => `<path d="${K.g.strokes[i]}"/>`).join('')}</clipPath><g clip-path="url(#${id})">${body}</g>`; };
  window.R4 = { rect, grad, ell, S, inS };

  // ---- 日 : the low sun over the sea. Strokes and inside are one glowing body, the rim melts into the light.
  V.日 = [-62, -14, 1148];
  const rays = (a, cx, cy, rx, ry, len, N, w, c) => Array.from({ length: N }, (_, i) => { const t = (i + 0.5) / N * Math.PI * 2, L = len * (i % 2 ? 0.74 : 1), X = Math.cos(t), Y = Math.sin(t), b = 1 / Math.max(Math.abs(X) / rx, Math.abs(Y) / ry), p = (r) => `${cx + X * r},${cy + Y * r}`; return a.shape(a.rib(`${p(b)} ${p(b + L * 0.5)} ${p(b + L)}`, [w * 2, w * 1.5, 2], 0.3), c); }).join('');
  window.Draw.日 = async (K) => {
    const a = A(), v = V.日, [s, sd] = grad([[0, '#1d0f33'], [0.5, '#3d1433'], [0.8, '#5f1e30'], [0.86, '#7a2a30']]), r = a.rng(3);
    const [f, fd] = grad([[0, '#ffffff'], [0.6, '#fffdf0'], [1, '#fff8da']], 'cx="506" cy="500" r="330" gradientUnits="userSpaceOnUse"', 'radialGradient');
    let sea = '<rect x="-70" y="960" width="1170" height="190" fill="#2b1438"/>'; for (let i = 0; i < 46; i++) { const y = 968 + 160 * r(), x = -60 + 1150 * r(), w = 30 + 70 * r(); sea += a.ink(`${x - w},${y} ${x},${y - 4} ${x + w},${y}`, r() < 0.5 ? '#45203f' : '#5c2a42', 7 + 8 * (y - 960) / 160); }
    for (let i = 0; i < 34; i++) { const t = r(), y = 990 + 138 * t, x = 506 + (r() - 0.5) * (150 + 260 * t), w = 16 + 46 * r(); sea += a.ink(`${x - w},${y} ${x},${y - 4} ${x + w},${y + 1}`, ['#ff9a3c', '#ffc663', '#ffe2a0', '#e8662c'][i % 4], 7 + 9 * t); }
    const sky = [[-20, 250, 150, 20], [985, 180, 170, 22], [1040, 620, 130, 18], [10, 700, 130, 20], [950, 860, 190, 20], [90, 890, 190, 18]].map(([x, y, w, h], i) => a.shape(a.rib(`${x - w},${y + 8} ${x - w * 0.3},${y - 6} ${x + w * 0.4},${y + 4} ${x + w},${y - 4}`, [3, h, h * 1.4, 4], 0), i % 2 ? '#6d2640' : '#5a1f3c') + a.ink(`${x - w * 0.7},${y + 14} ${x},${y + 12} ${x + w * 0.6},${y + 10}`, '#a8433a', 8)).join('');
    const hole = a.shape('326,258! 705,214! 690,768! 322,778!', f);
    await K.brush(K.bg, sd + fd + rect(s, v) + rays(a, 508, 530, 352, 432, 128, 24, 11, '#9c3b2d') + sky + sea + hole, { seed: 8, focus: [[506, 520, 300, 0.8]] });
    await K.svg(K.bg, fd + hole.replace('<path ', '<path opacity=".8" '));
    await K.brush(K.bg, a.form('-90,1200 -90,952 10,938 100,950 176,986 226,1046 262,1110 290,1200', '#1a0e2a', { dark: '#120920', sh: [-6, -20], ln: 0 }) + Array.from({ length: 16 }, (_, i) => a.ink(`${-60 + i * 15},${952 + i * i * 0.28} ${-56 + i * 15},${938 + i * i * 0.28} ${-48 + i * 15},${926 + i * i * 0.28}`, '#2e1838', 5)).join('') + a.at(a.mo.mo('write', { tip: '#ef8a35' }), -22, 814, 0.155), { fig: 0.35, seed: 4, focus: [[46, 880, 60, 0.9]] });
    // the rim: hottest where it meets the light at mid height, red where it meets the night
    const [g1, gd] = grad([[0, '#f37c1e'], [0.66, '#f27a1c'], [0.86, '#e35a1b'], [1, '#d8461a']], 'cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(508 520) scale(300 430)"', 'radialGradient');
    await K.brush(K.fig, gd + [0, 1, 3].map((i) => S(K, i, g1)).join('') + S(K, 2, '#8a3a58') + inS(K, [2], a.ink('330,486 440,488 590,462', '#a8526a', 16)), { fig: 1.1, seed: 2, vary: 0.9, keep: 0.5, soft: 3.2 });
  };

  // ---- 口 : the nestling, so close that the mouth is the picture
  V.口 = [-142, -190, 1310];
  window.Draw.口 = async (K) => {
    const a = A(), v = V.口, [s, sd] = grad([[0, '#79aa8c'], [1, '#d3dfa4']]), r = a.rng(12), P = Math.PI / 180;
    const down = (x, y, t, l, c, w) => a.ink(`${x},${y} ${x + Math.cos(t * P) * l * 0.55},${y + Math.sin(t * P) * l * 0.55 - 7} ${x + Math.cos(t * P) * l},${y + Math.sin(t * P) * l}`, c, w);
    let leaves = ''; for (const [x, y, l, t, c] of [[0, 30, 250, 30, '#9ccc90'], [1010, 50, 270, 160, '#a8d298'], [1060, 420, 190, 200, '#8dbd86'], [-40, 430, 200, -20, '#93c38a']]) { const q = (u, w) => `${x + Math.cos(t * P) * l * u - Math.sin(t * P) * l * w},${y + Math.sin(t * P) * l * u + Math.cos(t * P) * l * w}`; leaves += a.form(`${q(-0.5, 0)}! ${q(-0.1, 0.2)} ${q(0.3, 0.14)} ${q(0.55, 0)}! ${q(0.3, -0.14)} ${q(-0.1, -0.2)}`, c, { dark: a.lo(c, 0.25), sh: [-8, -14], ln: 0, flat: 1 }) + a.ink(`${q(-0.5, 0)} ${q(0, 0.01)} ${q(0.5, 0)}`, a.hi(c, 0.4), 7); }
    await K.brush(K.bg, sd + rect(s, v) + ell(520, 420, 780, 620, '#fff0bd', 0.7) + leaves, { seed: 5, vary: 1.2 });
    // a round soft dome of down: short curved dabs that follow the head, never spikes
    let fur = ''; const C = ['#70502f', '#5d4229', '#7f5d38', '#523822'];
    for (let i = 0; i < 300; i++) { const t = 360 * r(), q = Math.sqrt(r()), x = 512 + Math.cos(t * P) * 430 * q, y = 480 + Math.sin(t * P) * 470 * q; fur += down(x, y, t + 62 + 20 * (r() - 0.5), 46 + 40 * r(), C[(i * 7) % 4], 20 + 12 * r()); }
    const fluff = Array.from({ length: 62 }, (_, i) => { const t = 360 * i / 62; return down(512 + Math.cos(t * P) * 446, 486 + Math.sin(t * P) * 462, t + 54 + 10 * (r() - 0.5), 60 + 20 * r(), ['#8a6843', '#7a5936', '#9b7950'][i % 3], 34); }).join('');
    const crest = [[-26, -118, 110], [0, -94, 150], [24, -70, 116]].map(([x, t, l], i) => a.ink(`${512 + x},46 ${512 + x + Math.cos(t * P) * l * 0.5},${34 + Math.sin(t * P) * l * 0.5} ${512 + x * 2 + Math.cos(t * P) * l + 20},${40 + Math.sin(t * P) * l}`, ['#b08d5e', '#e6cf9f', '#c9a874'][i], 28)).join('');
    const wing = (f) => a.at(a.form('0,0 -70,-60 -150,-170 -176,-250 -130,-226 -112,-262 -76,-214 -48,-236 -10,-160 40,-60 50,20', '#7a5936', { dark: '#523822', sh: [-8, -14], ln: 0, flat: 1, in: a.ink('-130,-200 -80,-110 0,-30', '#9b7950', 16) + a.ink('-70,-190 -40,-110 10,-50', '#9b7950', 14) }), f > 0 ? 92 : 932, 800, 1, 0, f);
    await K.brush(K.bg, wing(1) + wing(-1) + fluff + crest + a.form('66,490 92,290 190,120 340,40 512,16 684,40 834,120 932,290 958,490 930,690 830,850 690,930 512,956 334,930 194,850 94,690', '#664829', { dark: '#4a321d', sh: [-16, -36], ln: 0, flat: 1, in: fur }), { fig: 1.2, seed: 3, vary: 1 });
    const eye = (x, y) => a.at('<circle r="41" fill="#151014"/><circle cx="-10" cy="-12" r="10" fill="#fff8ea"/><circle cx="10" cy="12" r="5" fill="#8d7c70"/>' + a.ink('-46,-28 0,-52 46,-26', '#b08d5e', 10), x, y);
    await K.brush(K.bg, eye(318, 168) + eye(712, 158), { fig: 0.5, focus: [[318, 168, 70, 0.95], [712, 158, 70, 0.95]] });
    await K.brush(K.bg, a.shape('306,326! 734,282! 682,684! 340,698!', '#5e0f14') + a.shape('392,400 560,372 650,384 606,560 500,600 410,570', '#3a090f') + a.form('428,614 462,536 530,506 590,520 612,566 600,606 520,622', '#a8402f', { dark: '#7c2724', sh: [-6, -12], ln: 0, flat: 1 }) + a.ink('528,524 522,570 524,606', '#7c2724', 7), { fig: 0.8, seed: 6 });
    let nest = ''; for (let i = 0; i < 130; i++) { const t = r(), x = -150 + 1330 * r(), y = 938 + 170 * t - 24 * ((x - 512) / 560) ** 2, l = 34 + 46 * r(), b = (r() - 0.5) * 1.3; nest += a.ink(`${x - l * Math.cos(b)},${y - l * Math.sin(b) * 0.7} ${x},${y - 8 - 12 * r()} ${x + l * Math.cos(b)},${y + l * Math.sin(b) * 0.7}`, ['#9c7a52', '#bb9766', '#86643f', '#cfae7e'][i % 4], 11 + 7 * r()); }
    await K.brush(K.bg, nest, { fig: 0.6, seed: 9 });
    const [y1, yd] = grad([[0, '#ffdc5c'], [1, '#f9c02f']]); await K.brush(K.fig, yd + [0, 1, 2].map((i) => S(K, i, y1)).join('') + inS(K, [0, 1, 2], a.ink('300,300 480,296 740,262', '#fff0a4', 16) + a.ink('256,330 300,500 340,690', '#fff0a4', 12) + a.ink('350,712 520,690 660,664', '#eaa62a', 14) + a.ink('806,330 730,470 690,640', '#eaa62a', 14)), { fig: 1, seed: 2, vary: 1, keep: 0.4, soft: 1 });
  };
})();
