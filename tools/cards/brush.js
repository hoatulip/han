// The brush: a small gouache engine that runs in the browser page. Everything is seeded, all coordinates are glyph space.
(() => {
  const VIEW = [-62, -58, 1148]; // x, y, size of the card in glyph space
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647 - 12345); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, s = 1) => { const X = Math.floor(x), Y = Math.floor(y), u = sm(x - X), v = sm(y - Y); const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
  const fbm = (x, y, s) => noise(x, y, s) * 0.6 + noise(x * 2.1, y * 2.1, s + 7) * 0.28 + noise(x * 4.3, y * 4.3, s + 13) * 0.12;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // colour: mix in OKLab so paint stays clean
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), del = (c) => 255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  const cache = {};
  const lab = (h) => { if (Array.isArray(h)) return h; if (cache[h]) return cache[h]; const n = parseInt(h.slice(1), 16), r = lin((n >> 16) / 255), g = lin(((n >> 8) & 255) / 255), b = lin((n & 255) / 255); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return (cache[h] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]); };
  const css = (c, a = 1) => { const [L, A, B] = lab(c); const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3; return `rgba(${del(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s).toFixed(0)},${del(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s).toFixed(0)},${del(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s).toFixed(0)},${a})`; };
  const mix = (a, b, t) => { const p = lab(a), q = lab(b); return [0, 1, 2].map((i) => lerp(p[i], q[i], t)); };
  const ramp = (...st) => (t) => { if (t <= st[0][0]) return lab(st[0][1]); for (let i = 1; i < st.length; i++) if (t <= st[i][0]) return mix(st[i - 1][1], st[i][1], (t - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return lab(st.at(-1)[1]); };

  const NS = 'http://www.w3.org/2000/svg';
  /** path string -> array of closed polygons, sampled every `step` units */
  const poly = (d, step = 5) => d.trim().split(/(?=M)/).filter(Boolean).map((sub) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', sub); const L = e.getTotalLength(), n = Math.max(8, Math.ceil(L / step)); return Array.from({ length: n }, (_, i) => { const p = e.getPointAtLength((L * i) / n); return [p.x, p.y]; }); });
  const line = (d, step = 5) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); const L = e.getTotalLength(), n = Math.max(6, Math.ceil(L / step)); return Array.from({ length: n + 1 }, (_, i) => { const p = e.getPointAtLength((L * i) / n); return [p.x, p.y]; }); };
  /** a hand does not cut a perfect edge: move points with a shared noise field */
  const rough = (pts, amp = 3, wl = 38, seed = 1) => pts.map(([x, y]) => [x + amp * fbm(x / wl, y / wl, seed), y + amp * fbm(x / wl + 40, y / wl, seed)]);
  const catmull = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(p.at(-1)); return o; };
  const resample = (p, n) => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L.at(-1), o = []; let j = 1; for (let i = 0; i < n; i++) { const t = (T * i) / (n - 1); while (j < p.length - 1 && L[j] < t) j++; const u = (t - L[j - 1]) / (L[j] - L[j - 1] || 1); o.push([lerp(p[j - 1][0], p[j][0], u), lerp(p[j - 1][1], p[j][1], u)]); } o.len = T; return o; };

  class Kit {
    constructor(glyph, px = 1024) { this.g = glyph; this.px = px; this.k = px / VIEW[2]; this.bg = this.canvas(); this.fl = this.canvas(); this.fig = this.canvas(); this.fr = this.canvas(); this.c = this.bg; this.ribs = {}; }
    canvas() { const c = document.createElement('canvas'); c.width = c.height = this.px; const x = c.getContext('2d'); x.setTransform(this.k, 0, 0, this.k, -VIEW[0] * this.k, -VIEW[1] * this.k); x.lineJoin = x.lineCap = 'round'; return x; }
    /** run fn with drawing directed to another canvas */
    on(ctx, fn) { const o = this.c; this.c = ctx; fn(ctx); this.c = o; return ctx; }
    stamp(from, to = this.c, a = 1, op = 'source-over') { to.save(); to.setTransform(1, 0, 0, 1, 0, 0); to.globalAlpha = a; to.globalCompositeOperation = op; to.drawImage(from.canvas, 0, 0); to.restore(); }
    trace(ps, close = true, c = this.c) { c.beginPath(); for (const p of ps) { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); } }
    P(d, r = 2.2, seed = 1, wl = 34) { const ps = typeof d === 'string' ? poly(d) : d; return r ? ps.map((p) => rough(p, r, wl, seed)) : ps; }
    fill(d, col, { a = 1, r = 2.2, seed = 1, wl } = {}) { const c = this.c; c.fillStyle = typeof col === 'object' && !Array.isArray(col) ? col : css(col, a); this.trace(this.P(d, r, seed, wl)); c.fill(); }
    grad(x0, y0, x1, y1, ...st) { const g = this.c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col, a = 1]) => g.addColorStop(o, css(col, a))); return g; }
    radial(x, y, r, ...st) { const g = this.c.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, col, a = 1]) => g.addColorStop(o, css(col, a))); return g; }
    /** true stroke outline(s) grown by g */
    S(i, col, grow = 0) { const c = this.c; c.fillStyle = c.strokeStyle = css(col); c.lineWidth = grow * 2; for (const k of [].concat(i)) { this.trace(poly(this.g.strokes[k], 4).map((p) => rough(p, 2, 30))); c.fill(); if (grow) c.stroke(); } }
    /** paint a layer whose silhouette is whatever maskFn draws; paintFn paints inside it */
    form(maskFn, paintFn, to = this.c) { const m = this.canvas(), p = this.canvas(); this.on(m, maskFn); this.on(p, () => paintFn(p)); this.stamp(m, p, 1, 'destination-in'); this.stamp(p, to); return m; }
    /** One loaded brush pull: a bundle of bristles along pts. w(t) is half width. */
    pull(pts, w, col, { a = 0.9, dry = 0.25, seed = 1, n, jit = 0.02, taper = true, rag = 0 } = {}) {
      const c = this.c, r = rng(seed * 7919 + 13), W = typeof w === 'function' ? w : () => w; const mid = W(0.5) || W(0.2); const N = n || Math.max(5, Math.round(mid * 1.1)); const base = lab(col);
      const nr = pts.map((p, i) => { const a0 = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a0[0], b[1] - a0[1]) || 1; return [-(b[1] - a0[1]) / L, (b[0] - a0[0]) / L]; });
      for (let b = 0; b < N; b++) {
        const s = N === 1 ? 0 : (b / (N - 1)) * 2 - 1, sd = r() * 1000, L = (r() - 0.5) * 2 * jit, edge = Math.abs(s) ** 3; c.strokeStyle = css([base[0] + L, base[1], base[2]], a);
        const from = taper ? (0.06 + rag + edge * 0.1) * r() : 0, to = 1 - (taper ? (0.1 + rag + dry * 0.5 + edge * 0.18) * r() : 0); let open = false; c.lineWidth = Math.max(0.8, (2.5 * mid) / N);
        for (let i = 0; i < pts.length; i++) { const t = i / (pts.length - 1); const on = t >= from && t <= to && (dry <= 0 || noise(sd, t * (rag ? 2.2 : pts.length * 0.16), 3) * 0.5 + 0.5 > dry * (0.25 + t * 0.9)); const x = pts[i][0] + nr[i][0] * s * W(t), y = pts[i][1] + nr[i][1] * s * W(t); if (on) { if (!open) { c.beginPath(); c.moveTo(x, y); open = true; } else c.lineTo(x, y); } else if (open) { c.stroke(); open = false; } }
        if (open) c.stroke();
      }
    }
    /** cover an area with short gouache dabs. dir(x,y) angle, col(x,y) colour or null */
    dabs({ box = [0, 0, 1024, 1024], n = 500, len = 60, w = 9, dir = () => 0, col, a = 0.55, dry = 0.35, jit = 0.03, seed = 1 }) {
      const r = rng(seed * 101 + 5);
      for (let i = 0; i < n; i++) { let x = lerp(box[0], box[2], r()), y = lerp(box[1], box[3], r()); const c = col(x, y, r); if (!c) { continue; } const L = len * (0.5 + r()), pts = []; const st = 15; for (let k = 0; k < 16; k++) { pts.push([x, y]); const A = dir(x, y); x += (Math.cos(A) * L) / st; y += (Math.sin(A) * L) / st; } const o = lab(c), d = (r() - 0.5) * 2 * jit; this.pull(pts, w * (0.6 + r() * 0.7), [o[0] + d, o[1] + d * 0.15, o[2] + d * 0.2], { a, dry, seed: i + seed * 1000, n: Math.max(4, Math.round(w * 0.8)), jit: 0.012, rag: 0.3 }); }
    }
    /** ribbon frame of stroke i: centre, normal and half widths to both edges, sampled n times */
    rib(i, n = 90) {
      if (this.ribs[i]) return this.ribs[i]; const pg = poly(this.g.strokes[i], 4)[0]; let m = this.g.medians[i].map((p) => p.slice());
      m = resample(catmull(m, 10), n); const len = m.len; for (let k = 0; k < 2; k++) m = m.map((p, j) => (j && j < n - 1 ? [(m[j - 1][0] + 2 * p[0] + m[j + 1][0]) / 4, (m[j - 1][1] + 2 * p[1] + m[j + 1][1]) / 4] : p));
      const hit = (x, y, dx, dy) => { let best = 1e9; for (let j = 0; j < pg.length; j++) { const [ax, ay] = pg[j], [bx, by] = pg[(j + 1) % pg.length], ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const t = ((ax - x) * ey - (ay - y) * ex) / den, u = ((ax - x) * dy - (ay - y) * dx) / den; if (t >= 0 && u >= 0 && u <= 1 && t < best) best = t; } return best > 120 ? 20 : best; };
      const f = m.map((p, j) => { const a = m[Math.max(0, j - 2)], b = m[Math.min(n - 1, j + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L; return { p, t: [tx, ty], n: [ty, -tx], ang: Math.atan2(ty, tx), L: 0, R: 0 }; });
      f.forEach((q) => { q.L = Math.min(75, hit(q.p[0], q.p[1], q.n[0], q.n[1])); q.R = Math.min(75, hit(q.p[0], q.p[1], -q.n[0], -q.n[1])); });
      for (let k = 0; k < 2; k++) f.forEach((q, j) => { if (j && j < n - 1) { q.L = (f[j - 1].L + 2 * q.L + f[j + 1].L) / 4; q.R = (f[j - 1].R + 2 * q.R + f[j + 1].R) / 4; } });
      f.len = len; return (this.ribs[i] = f);
    }
    /** point at t along stroke i, s across (1 = left edge seen along the stroke, -1 = right edge), e extra units */
    at(i, t, s = 0, e = 0) { const f = this.rib(i), x = clamp(t) * (f.length - 1), j = Math.min(f.length - 2, Math.floor(x)), u = x - j, a = f[j], b = f[j + 1]; const q = (o) => [lerp(a[o][0], b[o][0], u), lerp(a[o][1], b[o][1], u)]; const p = q('p'), n = q('n'), w = s >= 0 ? lerp(a.L, b.L, u) : lerp(a.R, b.R, u), d = s * w + Math.sign(s || 1) * e; const over = t < 0 ? t : t > 1 ? t - 1 : 0, T = q('t'); return [p[0] + n[0] * d + T[0] * over * f.len, p[1] + n[1] * d + T[1] * over * f.len]; }
    /** polygon between two across-functions */
    band(i, t0, t1, s0, s1, n = 60) { const F = (s) => (typeof s === 'function' ? s : () => s); const A = F(s0), B = F(s1), a = [], b = []; for (let k = 0; k <= n; k++) { const u = k / n, t = lerp(t0, t1, u); a.push(this.at(i, t, A(u))); b.unshift(this.at(i, t, B(u))); } return [a.concat(b)]; }
    path(i, t0, t1, s, n = 50) { const F = typeof s === 'function' ? s : () => s; return Array.from({ length: n + 1 }, (_, k) => this.at(i, lerp(t0, t1, k / n), F(k / n))); }
    near(i, x, y) { const f = this.rib(i); let b = 1e12, o = null, k = 0; for (let j = 0; j < f.length; j++) { const d = (f[j].p[0] - x) ** 2 + (f[j].p[1] - y) ** 2; if (d < b) { b = d; o = f[j]; k = j; } } const s = (x - o.p[0]) * o.n[0] + (y - o.p[1]) * o.n[1]; return { t: k / (f.length - 1), s: s >= 0 ? s / (o.L || 1) : s / (o.R || 1), d: Math.sqrt(b), ang: o.ang }; }
    /** nearest of several strokes */
    flow(ids) { const fs = [].concat(ids); return (x, y) => { let b = null; for (const i of fs) { const q = this.near(i, x, y); if (!b || q.d < b.d) b = { ...q, i }; } return b; }; }
    /** painted ground: two close colours, broad soft pulls, nothing to look at */
    ground(stops, { seed = 3, amt = 0.018, ang = -0.06 } = {}) { const c = this.bg, [x, y, s] = VIEW; this.on(c, () => { c.fillStyle = this.grad(0, y, 0, y + s, ...stops); c.fillRect(x, y, s, s); const R = ramp(...stops); this.dabs({ box: [x - 80, y, x + s, y + s], n: 420, len: 300, w: 30, dir: (X, Y) => ang + 0.25 * fbm(X / 400, Y / 300, seed), col: (X, Y) => R(clamp((Y - y) / s)), a: 0.3, dry: 0.45, jit: amt, seed }); }); }
    glow(x, y, r, col, a = 0.5) { const c = this.c; c.fillStyle = this.radial(x, y, r, [0, col, a], [0.55, col, a * 0.45], [1, col, 0]); c.fillRect(...VIEW.slice(0, 2), VIEW[2], VIEW[2]); }
    /** loaded swoosh: several pulls side by side, for water, wind and sleeves */
    swoosh(d, w, cols, { seed = 1, dry = 0.35, a = 0.9, spread = 0.9, taper = (t) => Math.sin(Math.PI * clamp(t * 0.96 + 0.02)) ** 0.75 } = {}) { const p = line(d, 5); const n = cols.length; cols.forEach((col, k) => { const off = n === 1 ? 0 : ((k / (n - 1)) * 2 - 1) * w * spread * 0.6; const q = p.map(([x, y], i) => { const a0 = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a0[0], b[1] - a0[1]) || 1, t = i / (p.length - 1); return [x - ((b[1] - a0[1]) / L) * off * taper(t), y + ((b[0] - a0[0]) / L) * off * taper(t)]; }); this.pull(q, (t) => (w / n) * 1.25 * taper(t) + 0.4, col, { a, dry, seed: seed + k * 17, n: Math.max(6, Math.round((w / n) * 1.6)) }); }); }
    drop(x, y, s, ang, col) { const C = Math.cos(ang), S = Math.sin(ang), q = (a, b) => `${(x + a * C - b * S).toFixed(1)},${(y + a * S + b * C).toFixed(1)}`; this.fill(`M${q(s * 2, 0)} C${q(s * 0.8, s * 0.5)} ${q(s * 0.1, s)} ${q(-s * 0.5, s * 0.8)} C${q(-s * 1.1, s * 0.5)} ${q(-s * 1.1, -s * 0.5)} ${q(-s * 0.5, -s * 0.8)} C${q(s * 0.1, -s)} ${q(s * 0.8, -s * 0.5)} ${q(s * 2, 0)}Z`, col, { r: 1 }); }
    circle(x, y, r, col, a = 1, rr = 2) { this.fill([Array.from({ length: 60 }, (_, i) => [x + r * Math.cos((i / 60) * 6.2832), y + r * Math.sin((i / 60) * 6.2832)])], col, { a, r: rr }); }
    /** billowing cloud bank: puffs is [x, y, r]; lit from the top left, flat and soft below */
    cloud(puffs, [lit, mid, sh], { floor, a = 1, seed = 1 } = {}) {
      const c0 = this.c; const r = rng(seed); const all = []; for (const [x, y, R] of puffs) { all.push([x, y, R]); for (let k = 0; k < 9; k++) { const A = -Math.PI * (0.02 + 0.96 * r()), q = R * (0.3 + r() * 0.28); all.push([x + Math.cos(A) * R * 0.82, y + Math.sin(A) * R * 0.78, q]); } }
      const t = this.canvas(); this.on(t, (c) => { this.form((m) => { m.fillStyle = '#000'; for (const [x, y, R] of all) { this.trace([rough(Array.from({ length: 40 }, (_, i) => [x + R * Math.cos(i / 6.366), y + R * Math.sin(i / 6.366)]), 5, 30, 4)]); m.fill(); } }, (p) => {
        p.fillStyle = css(mid); p.fillRect(-100, -100, 1300, 1300); all.sort((p1, q1) => p1[1] - p1[2] - (q1[1] - q1[2]));
        for (const [x, y, R] of all) { const g = p.createLinearGradient(x - R * 0.45, y - R * 0.95, x + R * 0.35, y + R * 0.95); [[0, lit, 1], [0.34, lit, 1], [0.62, mid, 0.85], [0.84, sh, 0.35], [1, sh, 0]].forEach(([o, k, al]) => g.addColorStop(o, css(k, al))); p.fillStyle = g; this.trace([rough(Array.from({ length: 48 }, (_, i) => [x + R * Math.cos(i / 7.64), y + R * Math.sin(i / 7.64)]), 4, 26, 7)]); p.fill(); }
        this.dabs({ box: [-80, 300, 1100, 1100], n: 700, len: 46, w: 9, dir: (X, Y) => 0.3 + 0.8 * fbm(X / 60, Y / 60, 5), col: (X, Y) => { let b = null; for (const [x, y, R] of all) if ((X - x) ** 2 + (Y - y) ** 2 < R * R) b = ((X - x) * 0.45 + (Y - y) * 0.9) / R; return b === null ? null : b > 0.45 ? sh : b < 0 ? lit : mid; }, a: 0.2, dry: 0.55, seed });
      }); });
      if (floor) { const [f0, f1] = floor; t.save(); t.globalCompositeOperation = 'destination-out'; const g = t.createLinearGradient(0, f0, 0, f1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); t.fillStyle = g; t.fillRect(-100, f0, 1300, 1400); t.restore(); }
      this.stamp(t, c0, a);
    }
    /** far hill: a soft painted silhouette that dissolves downward into mist */
    hill(pts, top, foot, { y0, y1, seed = 1, r = 7, a = 1 } = {}) { const d = catmull(pts, 12); const t = this.canvas(); this.on(t, () => this.form((c) => { c.fillStyle = '#000'; this.trace([rough([...d, [1200, 1200], [-200, 1200]], r, 46, seed)]); c.fill(); }, (c) => { c.fillStyle = this.grad(0, y0, 0, y1, [0, top], [1, foot]); c.fillRect(-100, -100, 1300, 1300); this.dabs({ box: [-80, y0, 1100, y1], n: 260, len: 90, w: 13, dir: (X, Y) => 0.5 * fbm(X / 200, Y / 100, seed) + 0.1, col: (X, Y) => mix(top, foot, clamp((Y - y0) / (y1 - y0) + 0.25 * fbm(X / 80, Y / 60, seed + 2))), a: 0.4, seed }); })); this.stamp(t, this.c, a); }
    /** distance to the edge of a drawn form and the direction that edge faces, for light from the top left */
    relief(mask) {
      const n = 287, q = document.createElement('canvas'); q.width = q.height = n; const x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(mask.canvas, 0, 0, n, n); const a = x.getImageData(0, 0, n, n).data, u = VIEW[2] / n; const d = new Float32Array(n * n); for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3] > 127 ? 1e6 : 0;
      const g = (i, j, w) => { if (d[j] + w < d[i]) d[i] = d[j] + w; }; for (let y = 1; y < n - 1; y++) for (let X = 1; X < n - 1; X++) { const i = y * n + X; if (d[i]) { g(i, i - 1, 1); g(i, i - n, 1); g(i, i - n - 1, 1.414); g(i, i - n + 1, 1.414); } } for (let y = n - 2; y > 0; y--) for (let X = n - 2; X > 0; X--) { const i = y * n + X; if (d[i]) { g(i, i + 1, 1); g(i, i + n, 1); g(i, i + n + 1, 1.414); g(i, i + n - 1, 1.414); } }
      const at = (X, Y) => d[clamp(Y, 0, n - 1) * n + clamp(X, 0, n - 1)];
      return (X, Y) => { const i = Math.round((X - VIEW[0]) / u), j = Math.round((Y - VIEW[1]) / u); const gx = at(i + 3, j) - at(i - 3, j), gy = at(i, j + 3) - at(i, j - 3), L = Math.hypot(gx, gy) || 1; return { d: at(i, j) * u, light: (gx * 0.66 + gy * 0.75) / L }; };
    }
    /** clean two-tone form with a painted surface: cloth, skin, fur, metal. pal = [shade, base, light]; shades = extra shadow shapes, folds = pulled lines */
    skin(d, pal, { seed = 1, dir = 1.4, r = 2.4, edge = 26, lit = 0.62, dark = -0.3, folds = [], shades = [], lights = [], n = 1, grain = 0.35, hole } = {}) {
      const ds = [].concat(d), each = () => { ds.forEach((q) => this.fill(q, '#000', { r })); if (hole) { this.c.globalCompositeOperation = 'destination-out'; this.fill(hole, '#000', { r }); this.c.globalCompositeOperation = 'source-over'; } }; const m0 = this.canvas(); this.on(m0, each); const R = this.relief(m0); const ps = ds.flatMap((q) => this.P(q, 0).flat()), X = ps.map((q) => q[0]), Y = ps.map((q) => q[1]), box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], area = (box[2] - box[0]) * (box[3] - box[1]); const D = typeof dir === 'function' ? dir : () => dir;
      this.form(each, (c) => { c.fillStyle = css(pal[1]); c.fillRect(-100, -100, 1300, 1300);
        this.dabs({ box, n: Math.round(area / 60 * n), len: 40, w: 6, dir: (x, y) => D(x, y) + 0.3 * fbm(x / 50, y / 50, seed), col: (x, y) => { const q = R(x, y); if (!q.d) return null; const e = clamp(1 - q.d / edge), v = q.light * e + grain * fbm(x / 40, y / 50, seed); return v > lit ? pal[2] : v < dark ? pal[0] : mix(pal[1], v > 0 ? pal[2] : pal[0], Math.abs(v) * 0.35); }, a: 0.7, dry: 0.3, jit: 0.014, seed });
        shades.forEach((q, k) => this.fill(q, pal[0], { a: 0.85, r: 3, seed: seed + k })); lights.forEach((q, k) => this.fill(q, pal[2], { a: 0.9, r: 3, seed: seed + k }));
        folds.forEach(([q, w, col], k) => this.pull(line(q), (t) => w * Math.sin(Math.PI * clamp(t * 0.92 + 0.06)) ** 0.7 + 0.3, col || pal[0], { a: 0.95, dry: 0.12, seed: seed + k, n: Math.max(5, Math.round(w * 1.6)) })); });
    }
    /** an organic limb grown from true stroke i: widths scaled, ends drawn out to tips */
    limb(i, { grow = 8, w = () => 1, a = 0, b = 0, ta = 0.5, tb = 0.3, n = 60, t0 = 0, t1 = 1, bendA = 0, bendB = 0 } = {}) {
      const L = [], Rr = [], f = this.rib(i); const sub = (t, s) => { const q = (s > 0 ? w(t, 1) : w(t, -1)); const p = this.at(i, t, s * q, grow); return p; };
      for (let k = 0; k <= n; k++) { const t = lerp(t0, t1, k / n); L.push(sub(t, 1)); Rr.unshift(sub(t, -1)); }
      const end = (t, len, bend, sg) => { const q = f[Math.round(clamp(t) * (f.length - 1))], p = this.at(i, t, 0); return [p[0] + sg * q.t[0] * len + q.n[0] * bend, p[1] + sg * q.t[1] * len + q.n[1] * bend]; };
      const q3 = (p0, c, p1) => Array.from({ length: 8 }, (_, k) => { const u = (k + 1) / 9; return [0, 1].map((j) => (1 - u) ** 2 * p0[j] + 2 * u * (1 - u) * c[j] + u * u * p1[j]); });
      const out = [...L]; if (b) { const tip = end(t1, b, bendB, 1), m = end(t1, b * tb, bendB * 0.2, 1); const o = [L.at(-1)[0] - this.at(i, t1, 0)[0], L.at(-1)[1] - this.at(i, t1, 0)[1]]; out.push(...q3(L.at(-1), [m[0] + o[0], m[1] + o[1]], tip), tip, ...q3(tip, [m[0] - o[0], m[1] - o[1]], Rr[0])); } out.push(...Rr);
      if (a) { const tip = end(t0, a, bendA, -1), m = end(t0, a * ta, bendA * 0.2, -1), o = [L[0][0] - this.at(i, t0, 0)[0], L[0][1] - this.at(i, t0, 0)[1]]; out.push(...q3(Rr.at(-1), [m[0] - o[0], m[1] - o[1]], tip), tip, ...q3(tip, [m[0] + o[0], m[1] + o[1]], L[0])); } return [out];
    }
    /** paint an SVG string from the art lane's kit (glyph coordinates) onto a layer */
    async svg(layer, body, { a = 1 } = {}) { const im = new Image(), [x, y, s] = VIEW; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${this.px}" height="${this.px}" viewBox="${x} ${y} ${s} ${s}">${window.Art.defs}${body}</svg>`); await im.decode(); layer.save(); layer.setTransform(1, 0, 0, 1, 0, 0); layer.globalAlpha = a; layer.drawImage(im, 0, 0, this.px, this.px); layer.restore(); }
    /** The art lane's brush pass: the SVG is only the sketch, it is laid in stroke by stroke. fig: a figure on nothing, its edge is kept. focus: [[x, y, r, a]] in glyph units. */
    async brush(layer, body, { fig = 0, focus = [], a = 1, soft = 0, ...o } = {}) {
      const t = this.canvas(), A = window.Art, u = this.px / 1000; await this.svg(t, body); const im = new Image();
      im.src = await A.brushwork(t.canvas.toDataURL(), { w: this.px, h: this.px, ...(fig ? A.figure(u * fig, { tint: null }) : { sizes: [30, 15, 8, 4.5, 2.6].map((v) => v * u) }), ...o, focus: focus.map(([x, y, r, q]) => [(x - VIEW[0]) * this.k, (y - VIEW[1]) * this.k, r * this.k, q]) });
      await im.decode(); layer.save(); layer.setTransform(1, 0, 0, 1, 0, 0); layer.globalAlpha = a; if (soft) layer.filter = `blur(${soft * this.k}px)`; layer.drawImage(im, 0, 0); layer.restore();
    }
    /** full-card sky: [offset, colour] stops from top to bottom */
    sky(stops) { const c = this.bg, [x, y, s] = VIEW; this.on(c, () => { c.fillStyle = this.grad(0, y, 0, y + s, ...stops); c.fillRect(x - 5, y - 5, s + 10, s + 10); }); }
    /** paper tooth and pigment settling over the finished card */
    finish(c, a = 1) { const im = c.getImageData(0, 0, this.px, this.px), d = im.data, k = this.px / 384; for (let y = 0; y < this.px; y++) for (let x = 0; x < this.px; x++) { const o = (y * this.px + x) * 4; if (!d[o + 3]) continue; const v = (noise(x / (1.5 * k), y / (1.5 * k), 5) * 3.2 + noise(x / (7 * k), y / (5 * k), 9) * 2.6 + noise(x / (46 * k), y / (34 * k), 11) * 3) * a; d[o] += v; d[o + 1] += v; d[o + 2] += v * 0.9; } c.putImageData(im, 0, 0); }
  }
  window.Brush = { Kit, VIEW, rng, noise, fbm, lerp, clamp, mix, ramp, css, lab, poly, line, rough, resample, catmull };
  window.Draw = {}; window.Views = {}; // a card may be seen from further away or closer: [x, y, size]
  const V0 = [...VIEW]; window.setView = (c) => { (window.Views[c] || V0).forEach((v, i) => { VIEW[i] = v; }); };
})();
