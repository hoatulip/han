// The road through a world: 800 x 1320 units seen from above and ahead, drawn as overlapping terraces. Same numbers as src/shell/levels.ts.
// Each world gives a palette and a function that furnishes the land.
import { at, hi, ink, lo, mix, path, rib, rng, shape } from './kit.mjs';
import { disc, edge, grass, halo, house, lantern, leaves, mist, oldPine, paint, peak, petals, pines, ripples, tree } from './land.mjs';
export const W = 800, H = 1320, n1 = v => Math.round(v * 10) / 10;
const SWAY = [0, 62, 78, 26, -42, -78, -54, 0];
/** Landmark spots in page units, mirrored in even worlds. */
export const spots = m => SWAY.map((x, i) => [400 + x * (m ? -1 : 1), H - (260 + i * 130)]);
const roadPts = m => [[400, H + 30], [400, H - 102], ...spots(m), [400, -30]];
/** Centre of the road at a height, same easing as the shell's path. */
export const roadAt = (y, m) => { const p = roadPts(m); for (let i = 1; i < p.length; i++) if (y >= p[i][1]) { const a = p[i - 1], b = p[i]; let lo2 = 0, hi2 = 1; for (let k = 0; k < 22; k++) { const t = (lo2 + hi2) / 2, u = 1 - t, mid = (a[1] + b[1]) / 2, Y = a[1] * u * u * u + mid * 3 * u * t + b[1] * t * t * t; if (Y > y) lo2 = t; else hi2 = t; } const t = lo2, u = 1 - t; return a[0] * (u * u * u + 3 * u * u * t) + b[0] * (3 * u * t * t + t * t * t); } return 400; };
const roadPath = (m, dx = 0) => { const p = roadPts(m); return p.map(([x, y], i) => { if (!i) return `M${x + dx} ${y}`; const q = p[i - 1], mid = (q[1] + y) / 2; return `C${q[0] + dx} ${mid} ${x + dx} ${mid} ${x + dx} ${y}`; }).join(''); };
/** The road itself: trodden earth with a worn edge, pale stones, wheel marks and tufts. */
export function road(c, m, seed = 3) {
  const r = rng(seed), d = roadPath(m), st = (w, col, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${x}/>`; let s = '';
  for (let y = H - 10; y > 0; y -= 17) { const x = roadAt(y, m), o = (r() - .5) * 20, w = 5 + r() * 6; s += `<ellipse cx="${n1(x + o)}" cy="${n1(y)}" rx="${n1(w)}" ry="${n1(w * .55)}" fill="${r() < .5 ? hi(c, .45) : lo(c, .14)}"/>`; }
  return edge(`<g transform="translate(5 7)">${st(44, lo(c, .52), 'opacity=".45"')}</g>` + st(42, lo(c, .34)) + st(36, c) + `<path d="${roadPath(m, -9)}" fill="none" stroke="${hi(c, .4)}" stroke-width="9" opacity=".7"/>` + `<path d="${roadPath(m, 13)}" fill="none" stroke="${lo(c, .2)}" stroke-width="7" opacity=".7"/>` + s);
}
/** One terrace: its far lip catches the light, its face falls into shade toward the viewer. */
export function terrace(y, c, seed, { amp = 26, tilt = 0, deep = 0, cliff = '#8aa08c', rim } = {}) {
  const r = rng(seed), a = r() * 6, b = r() * 6, f = x => y + tilt * (x - 400) / 400 + amp * Math.sin(x / 190 + a) + amp * .45 * Math.sin(x / 71 + b), line = dy => { let d = `M-30 ${n1(f(-30) + dy)}`; for (let x = 0; x <= 840; x += 20) d += `L${x} ${n1(f(x) + dy)}`; return d; };
  const face = (() => { const k = rng(seed + 50); let up = '', d = `M-30 ${n1(f(-30) - 4)}`; for (let x = 0; x <= 840; x += 20) d += `L${x} ${n1(f(x) - 4)}`; for (let x = 840; x >= -30; x -= 15) d += `L${x} ${n1(f(x) - deep * (.55 + .45 * Math.sin(x / 120 + b)) - k() * 7)}`; d += 'Z'; for (let i = 0; i < 46; i++) { const x = k() * 800, y = f(x), l = deep * (.55 + .45 * Math.sin(x / 120 + b)); if (l > 16) up += ink(`${n1(x)},${n1(y - l + 6)} ${n1(x + 3)},${n1(y - l * .5)} ${n1(x - 2)},${n1(y - 8)}`, k() < .5 ? lo(cliff, .3) : hi(cliff, .28), 4 + k() * 6, 'opacity=".7"'); } return path(d, cliff) + up; })();
  return { f, y, face: deep ? face + `<path d="${line(0)}" fill="none" stroke="#173f42" stroke-width="12" opacity=".2"/>` : '', top: path(line(0) + `L840 ${H + 40}L-30 ${H + 40}Z`, c) + `<path d="${line(8)}" fill="none" stroke="${rim ?? hi(c, .4)}" stroke-width="13" opacity=".8"/>` };
}
/** Brushed light and shade lying on the ground. */
const strokes = (seed, n, c, a = .5) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = r() * 800, y = r() * H, l = 50 + r() * 130; return ink(`${n1(x)},${n1(y)} ${n1(x + l * .5)},${n1(y - 8)} ${n1(x + l)},${n1(y + 4)}`, r() < .5 ? hi(c, .35) : lo(c, .18), 6 + r() * 12, `opacity="${n1(a * (.3 + r() * .7))}"`); }).join(''); };
/** Things stand in order of height, so nearer ones cover farther ones. */
const stand = list => list.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
const shadow = (x, y, w, c = '#1f4a42') => `<ellipse cx="${x + w * .18}" cy="${y}" rx="${w}" ry="${n1(w * .26)}" fill="${c}" opacity=".3"/>`;
const rockAt = (x, y, s, c = '#8ba39a') => shadow(x, y + s * .3, s * 1.1) + at(shape('-20,10 -18,-8 -6,-20 8,-18 20,-4 20,10', c) + shape('4,-19 8,-18 20,-4 20,10 6,10 10,-6', lo(c, .3)) + ink('-12,-8 -4,-15 4,-15', hi(c, .5), 4), x, y, s / 20);
const flowers = (seed, n, x0, x1, y0, y1, cols) => petals(seed, n, x0, x1, y0, y1, cols, 7);
export const maps = {
  w1() {
    const m = false, G = ['#2a6a52', '#4f9a55', '#a3cf62'], far = ['#3f8068', '#6aae68', '#b9d77e'], r = rng(12);
    // [height, colour, cliff]: near ground is deep and cool, far ground is pale and gold
    const t = [[30, '#d3dc9a', 0], [176, '#b9d488', 34], [338, '#a5cb6f', 30], [508, '#8fc062', 46], [690, '#9cc860', 0], [852, '#79b258', 44], [1030, '#68a654', 40], [1190, '#549650', 46]].map(([y, c, deep], i) => terrace(y, c, 20 + i, { tilt: i % 2 ? 26 : -26, deep, cliff: mix('#b9c0a0', '#5f8580', y / 1250) }));
    const woodsAt = [], put = (x, y, s, c = G) => woodsAt.push([y, shadow(x + s * .3, y + 2, s * .95) + leaves(x, y - s * .5, s, s * .78, c, Math.round(x + y), { n: 15 })]);
    const tone = y => G.map((g, i) => mix(far[i], g, Math.min(1, Math.max(0, (y - 120) / 620)))).map(g => y > 900 ? lo(g, (y - 900) / 2600) : g);
    // woods stand in masses along both sides, thick at the edge and thinning toward the road
    for (const [side, y, n] of [[-1, 150, 5], [1, 170, 5], [-1, 330, 6], [1, 330, 4], [-1, 500, 7], [1, 560, 6], [1, 690, 4], [-1, 690, 4], [1, 900, 7], [-1, 1010, 6], [1, 1080, 6], [-1, 1190, 7], [1, 1280, 8], [-1, 1330, 7]]) for (let i = 0; i < n; i++) { const u = i / n; put(400 + side * (400 - u * 165 + r() * 20), y - (r() * 34) + u * 14, 50 - u * 22 + r() * 8, tone(y)); }
    const river = 'M-40 742C60 700 140 742 214 724C300 704 340 668 420 688C520 712 560 760 660 744C730 732 780 760 850 738V812C780 826 730 800 660 814C560 830 510 776 420 752C340 734 300 772 220 792C140 810 60 772 -40 812Z';
    const bx = roadAt(722, m);
    return paint(`<rect x="-30" y="-30" width="860" height="1380" fill="#b9d9a0"/>` + peak(110, 210, 300, 330, '#8fbdb0', 11, { dark: '#5f979c', cuts: 16, from: .5 }) + peak(700, 200, 330, 300, '#8fbdb0', 15, { dark: '#5f979c', cuts: 16, from: .5 }) + halo(420, 20, 300, '#fff2c4', .9) + t.map(q => q.face + q.top).join('') + strokes(7, 60, '#90c060', .35) + `<g fill="#2f7f78" opacity=".16">${[[150, 430, 170, 40], [610, 640, 190, 44], [210, 1100, 200, 44]].map(([x, y, a1, b1]) => `<ellipse cx="${x}" cy="${y}" rx="${a1}" ry="${b1}"/><ellipse cx="${x + a1 * .6}" cy="${y + 16}" rx="${a1 * .7}" ry="${b1 * .8}"/>`).join('')}</g>`)
      + paint(path(river, '#5fb0bd', 'transform="translate(0 -8)"') + path(river, '#3f8fa6') + `<g transform="translate(0 7)">${path(river, '#7cc8cc')}</g>` + ripples(4, 46, 0, 800, 712, 806, ['#e6f7ec', '#bfe6e2', '#3f8fa6']))
      + road('#ecd6a4', m)
      // plank bridge over the river
      + edge(path(`M${bx - 34} 676L${bx + 30} 676L${bx + 40} 800L${bx - 24} 800Z`, '#6b4530') + Array.from({ length: 10 }, (_, i) => path(`M${bx - 32 + i * 1.1} ${680 + i * 12}h64v8h-64z`, i % 2 ? '#c08e5a' : '#d2a268')).join('') + [[-38, 672], [32, 672], [-28, 796], [44, 796]].map(([x, y]) => path(`M${bx + x - 4} ${y + 6}v-34h8v34z`, '#8a3b2e') + disc(bx + x, y - 29, 5.5, '#cf4630')).join('') + ink(`${bx - 38},650 ${bx - 36},720 ${bx - 28},772`, '#a84a36', 5) + ink(`${bx + 32},650 ${bx + 34},720 ${bx + 44},772`, '#a84a36', 5))
      + edge(stand([...woodsAt,
        // the village on the open side of the first bend
        ...[0, 1, 2, 3].map(i => [1000 + i, ink(`${196 + i * 6},${1004 + i * 17} ${250},${996 + i * 17} ${322 - i * 4},${1006 + i * 17}`, i % 2 ? '#cfe58a' : '#e6df86', 11) + ink(`${200 + i * 6},${1012 + i * 17} ${254},${1004 + i * 17} ${320 - i * 4},${1013 + i * 17}`, '#4f8f56', 4)]),
        [880, shadow(286, 882, 62) + house(286, 880, .95, { roof: '#b8583c' })], [846, shadow(212, 848, 50) + house(212, 846, .78, { roof: '#5b7f88' })], [930, tree(232, 930, 96, G, 4)], [938, rockAt(330, 936, 12)],
        // rice terraces, pond, tea pavilion on the other side
        [470, paint(path('M470 420C530 396 620 404 640 436C650 470 560 486 510 478C470 472 446 446 470 420Z', '#6fbcc4') + path('M484 428C540 408 610 414 624 436C630 458 560 470 516 464C484 458 466 444 484 428Z', '#a9dcd6')) + ink('500,440 540,434 576,438', '#eefaf0', 5)], [404, shadow(590, 404, 40) + at(shape('-50,0! -50,-9! 50,-9! 50,0!', '#9a8a72') + [-36, -12, 12, 36].map(a => path(`M${a - 3} -8v-44h6v44z`, '#6b3530')).join('') + shape('-64,-44! -38,-54 -18,-80! 18,-80! 38,-54 64,-44! 0,-52', '#b8402c') + shape('4,-80! 18,-80! 38,-54 64,-44! 10,-51', '#7f2c2a') + shape('-6,-80! 0,-98! 6,-80!', '#b8402c'), 590, 404, 1)], [500, rockAt(480, 496, 15) + rockAt(636, 470, 20)],
        [596, shadow(570, 596, 30) + tree(566, 596, 104, G, 9)], [1100, tree(250, 1104, 100, G, 12)], [1150, rockAt(276, 1152, 16)], [1180, tree(560, 1184, 110, G, 15)], [1110, rockAt(530, 1110, 12)], [300, tree(262, 300, 84, far, 21)], [250, tree(560, 246, 78, far, 23)], [330, rockAt(300, 330, 12)],
        ...[[236, 640], [300, 618], [560, 860], [618, 900]].map(([x, y], i) => [y, grass(60 + i, 26, x - 34, x + 34, y - 8, y + 8, 24, G)])]))
      + flowers(31, 46, 200, 600, 200, 1290, ['#fff3c4', '#f6e08a', '#f2b0a0', '#ffffff']) + edge(grass(33, 150, 190, 610, 150, 1310, 15, [lo('#86ba62', .25), '#c3e07e', '#5fa055']))
      + mist(400, 20, 560, 110, '#fff3d2', .85) + mist(90, 486, 240, 24, '#fff6e0', .7) + mist(720, 326, 240, 24, '#fff6e0', .7) + mist(700, 842, 240, 22, '#fff6e0', .6) + mist(130, 1030, 240, 22, '#eef6dc', .55) + `<rect x="-30" y="-30" width="860" height="520" fill="url(#gold)"/><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></linearGradient>`;
  },
};
void mix; void rib; void lantern; void pines;
