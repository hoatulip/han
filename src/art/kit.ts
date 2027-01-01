// Drawing kit. Every picture is a pure function returning an SVG string on a 200 x 200 page, light from the top left.
// Points are written as "x,y x,y"; a trailing "!" makes a sharp corner, otherwise curves pass smoothly through them.
import type { Mood } from './index';
import outlines from './generated/outlines.json';

type Pt = { x: number; y: number; c?: boolean };
export const pts = (s: string, dx = 0, dy = 0): Pt[] => s.trim().split(/\s+/).map(t => {
  const c = t.endsWith('!'), [x, y] = (c ? t.slice(0, -1) : t).split(',').map(Number);
  return { x: x + dx, y: y + dy, c };
});
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Smooth path through points (Catmull-Rom). */
export function curve(p: Pt[], closed: boolean): string {
  const n = p.length, at = (i: number) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${r1(p[0].x)} ${r1(p[0].y)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    const c1 = b.c ? b : { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 };
    const c2 = c.c ? c : { x: c.x - (e.x - b.x) / 6, y: c.y - (e.y - b.y) / 6 };
    d += `C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(c.x)} ${r1(c.y)}`;
  }
  return closed ? d + 'Z' : d;
}
export const blob = (s: string, dx = 0, dy = 0) => curve(pts(s, dx, dy), true);
export const open = (s: string) => curve(pts(s), false);
/** Ellipse as points, so it can go through body(). */
export const oval = (x: number, y: number, rx: number, ry = rx, rot = 0) => Array.from({ length: 10 }, (_, i) => {
  const a = i / 10 * Math.PI * 2, c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180), u = Math.cos(a) * rx, v = Math.sin(a) * ry;
  return `${r1(x + u * c - v * s)},${r1(y + u * s + v * c)}`;
}).join(' ');
/** Rounded box as points. */
export const box = (x: number, y: number, w: number, h: number, r = 14, bulge = 3) => {
  const out: string[] = [], K = [[x + r, y + r, 180], [x + w - r, y + r, 270], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90]];
  K.forEach(([cx, cy, a], i) => {
    for (const d of [4, 31, 59, 86]) out.push(`${r1(cx + Math.cos((a + d) * Math.PI / 180) * r)},${r1(cy + Math.sin((a + d) * Math.PI / 180) * r)}`);
    if (w - 2 * r > 8 || h - 2 * r > 8) out.push([`${x + w / 2},${y - bulge}`, `${x + w + bulge},${y + h / 2}`, `${x + w / 2},${y + h + bulge}`, `${x - bulge},${y + h / 2}`][i]);
  });
  return out.join(' ');
};

/** A brush stroke: centre line plus widths along it. Returns the closed outline as points. */
export function ribbon(s: string, ...w: number[]): string {
  const p = pts(s), n = p.length, c: Pt[] = [];
  const g = (i: number) => p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) {
    const t = k / 4, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), f = (A: number, B: number, C: number, D: number) =>
      .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t ** 3);
    c.push({ x: f(a.x, b.x, d.x, e.x), y: f(a.y, b.y, d.y, e.y) });
  }
  c.push(p[n - 1]);
  const m = c.length - 1, L: string[] = [], R: string[] = [];
  const wat = (t: number) => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); const u = f - i, v = u * u * (3 - 2 * u); return (w[i] * (1 - v) + w[i + 1] * v) / 2; };
  let nx = 0, ny = 0;
  c.forEach((q, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(m, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, h = wat(i / m);
    nx = -(b.y - a.y) / l; ny = (b.x - a.x) / l;
    const cap = (dir: 1 | -1) => h > 1.5 && [[-.72 * dir, .7], [0, 1], [.72 * dir, .7]].forEach(([u, v]) => L.push(`${r1(q.x - nx * h * u + ny * h * v * dir)},${r1(q.y - ny * h * u - nx * h * v * dir)}`));
    if (i === 0) cap(-1);
    L.push(`${r1(q.x + nx * h)},${r1(q.y + ny * h)}`); R.unshift(`${r1(q.x - nx * h)},${r1(q.y - ny * h)}`);
    if (i === m) cap(1);
  });
  return [...L, ...R].join(' ');
}

/* ---------- Colour: shade goes cool, light goes warm ---------- */
const ch = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const A = ch(a), B = ch(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lo = (c: string, t = .3) => mix(c, '#2b2a5e', t);
export const hi = (c: string, t = .4) => mix(c, '#fff6cf', t);
export const inkOf = (c: string) => mix(mix(c, '#4a1f2e', .5), '#26203a', .38);

export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return 'h' + (h >>> 0).toString(36); };
/** Small seeded generator for texture: the same picture every time. */
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Paint ---------- */
export interface BodyOpt { ink?: string; line?: number; light?: string; dark?: string; in?: string; rim?: number; shade?: number; dabs?: number; flat?: boolean }
const extent = (p: Pt[]) => { const X = p.map(q => q.x), Y = p.map(q => q.y); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
/** A painted shape: inked edge (heavier lower right), gradient fill, cool shade, warm rim, a few dry brush dabs. */
export function body(s: string, c: string, o: BodyOpt = {}): string {
  const d = blob(s), k = hash(d + c), line = o.line ?? 4, ink = o.ink ?? inkOf(c);
  const light = o.light ?? hi(c, .5), dark = o.dark ?? lo(c, .2), sh = o.shade ?? 7;
  const [x0, y0, x1, y1] = extent(pts(s)), w = x1 - x0, h = y1 - y0, small = Math.min(w, h) < 26;
  const inv = (dx: number, dy: number) => `M-50-50H250V250H-50Z${blob(s, dx, dy)}`;
  let tex = '';
  if (!small && o.dabs !== 0) {
    const R = rng(d.length * 7 + Math.round(x0 * 13)); const A: string[] = [], B: string[] = [];
    for (let i = 0; i < (o.dabs ?? 7); i++) {
      const x = x0 + R() * w, y = y0 + R() * h, l = 9 + R() * 16, a = -.7 + R() * .5, W = 2 + R() * 4;
      const seg = blob(ribbon(`${x},${y} ${x + Math.cos(a) * l * .5},${y + Math.sin(a) * l * .5 + 1.5} ${x + Math.cos(a) * l},${y + Math.sin(a) * l}`, .5, W, .4));
      (x + y < (x0 + x1 + y0 + y1) / 2 ? A : B).push(seg);
    }
    tex = (A.length ? `<path d="${A.join('')}" fill="${hi(c, .75)}" opacity=".32"/>` : '') + (B.length ? `<path d="${B.join('')}" fill="${lo(c, .5)}" opacity=".14"/>` : '');
  }
  const edge = line ? `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"/><path d="${d}" transform="translate(${r1(line * .22)} ${r1(line * .3)})" fill="none" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"/>` : '';
  if (o.flat) return `${edge}<path d="${d}" fill="${c}"/>${o.in ?? ''}`;
  return `<clipPath id="c${k}"><path d="${d}"/></clipPath><linearGradient id="g${k}" x1=".15" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`
    + edge + `<path d="${d}" fill="url(#g${k})"/><g clip-path="url(#c${k})">${tex}`
    + `<path d="${inv(-sh * (small ? .5 : 1), -sh * (small ? .55 : 1.1))}" fill-rule="evenodd" fill="${lo(c, .48)}" opacity=".36"/>${o.in ?? ''}`
    + `<path d="${inv((o.rim ?? 2.6), (o.rim ?? 2.6) * 1.1)}" fill-rule="evenodd" fill="#fffbe6" opacity="${o.light === c ? 0 : .46}"/></g>`;
}
/** Flat painted mark with no outline. */
export const mark = (s: string, c: string, op = 1) => `<path d="${blob(s)}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const stroke = (s: string, c: string, w = 3, op = 1) => `<path d="${open(s)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
/** Soft pool of colour or light (radial gradient, no filter). */
export const glow = (x: number, y: number, rx: number, ry: number, c: string, op = .8) => {
  const k = 'r' + hash(c + op);
  return `<radialGradient id="${k}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${r1(op * 4.5) / 10}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${k})"/>`;
};
export const ground = (x = 100, y = 180, rx = 62, op = .34) => glow(x, y, rx, rx * .17, '#4a3510', op);

/** Tapered blades fanning up from a point. */
export const tuft = (x: number, y: number, h: number, c: string, n = 5, spread = 1) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, l = h * (1 - .35 * t * t) * (i % 2 ? .85 : 1), a = t * .75 * spread;
    d += blob(ribbon(`${x + t * n * .9},${y} ${x + t * n * .9 + Math.sin(a) * l * .5},${y - Math.cos(a) * l * .6} ${x + t * n + Math.sin(a) * l * 1.15},${y - Math.cos(a) * l}`, 3.6, 2.8, .3));
  }
  return `<path d="${d}" fill="${c}"/>`;
};
/** One leaf from its stem point. */
export const leaf = (x: number, y: number, l: number, deg: number, c: string, fat = .5, line = 2.6) => {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), f = l * fat / 2;
  const P = (t: number, v: number) => `${r1(x + ux * l * t - uy * v)},${r1(y + uy * l * t + ux * v)}`;
  return body(`${P(0, 0)}! ${P(.28, f * .85)} ${P(.62, f * .9)} ${P(1, 0)}! ${P(.62, -f * .9)} ${P(.28, -f * .85)}`, c, { line, dabs: 0, rim: 1.4, shade: 3, in: stroke(`${P(.05, 0)} ${P(.5, f * .08)} ${P(.86, 0)}`, lo(c, .35), 1.3, .55) });
};
/** Lumpy edge of foliage, moss, cloud or wool around an ellipse. */
export const puffs = (x: number, y: number, rx: number, ry: number, n = 9, lump = .2, seed = 1) => {
  const R = rng(seed * 97), out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - .4, a1 = a0 + Math.PI * 2 / n, j = 1 + (R() - .5) * lump * .9;
    const at = (a: number, k: number, c = '') => `${r1(x + Math.cos(a) * rx * k)},${r1(y + Math.sin(a) * ry * k)}${c}`;
    out.push(at(a0, 1 - lump * .55, '!'), at(a0 + (a1 - a0) * .25, (1 + lump * .32) * j), at(a0 + (a1 - a0) * .55, (1 + lump * .5) * j), at(a0 + (a1 - a0) * .84, (1 + lump * .2) * j));
  }
  return out.join(' ');
};
export const spark = (x: number, y: number, r: number, c = '#fff3b0', op = 1) => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="${c}" opacity="${op}"/>`;

export const at = (s: string, x: number, y: number, k = 1, rot = 0, flip = false) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${flip ? -k : k} ${k})">${s}</g>`;
/** Scale about the page so that page point (100,180) lands on (x,y). */
export const stand = (s: string, x: number, y: number, k: number, flip = false, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${flip ? -k : k} ${k}) translate(-100 -180)">${s}</g>`;
export const anim = (cls: string, s: string, ox = 100, oy = 180) => `<g class="${cls}" style="transform-origin:${ox}px ${oy}px">${s}</g>`;

/* ---------- Faces ---------- */
export interface FaceOpt { gap?: number; eye?: string; blush?: string; mouth?: number; look?: number; line?: string; noBlush?: boolean; noMouth?: boolean }
/** Signature face: wide-set tall eyes, tiny mouth between them, two cinnabar cheek dabs like thumbprints of seal paste. */
export function face(x: number, y: number, k: number, mood: Mood = 'idle', o: FaceOpt = {}): string {
  const g = (o.gap ?? 15) * k, e = o.eye ?? '#2a2030', L = o.line ?? e, lk = (o.look ?? 0) * k, bl = o.blush ?? '#ef6a55';
  const n = (v: number) => r1(v);
  const ball = (cx: number, rx: number, ry: number, big = 1) => `<ellipse cx="${n(cx)}" cy="${n(y)}" rx="${n(rx * k)}" ry="${n(ry * k)}" fill="${e}"/>`
    + `<ellipse cx="${n(cx + .5 * k)}" cy="${n(y + ry * k * .46)}" rx="${n(rx * k * .62)}" ry="${n(ry * k * .36)}" fill="#a86a4a" opacity=".6"/>`
    + `<ellipse cx="${n(cx - rx * k * .3 + lk * .4)}" cy="${n(y - ry * k * .38)}" rx="${n(rx * k * .42 * big)}" ry="${n(ry * k * .36 * big)}" fill="#fff"/><circle cx="${n(cx + rx * k * .38)}" cy="${n(y + ry * k * .3)}" r="${n(1.15 * k * big)}" fill="#fff" opacity=".9"/>`;
  const arc = (cx: number, w: number, h: number) => `<path d="M${n(cx - w * k)} ${n(y + h * .35 * k)}Q${n(cx)} ${n(y - h * k)} ${n(cx + w * k)} ${n(y + h * .35 * k)}" fill="none" stroke="${L}" stroke-width="${n(2.9 * k)}" stroke-linecap="round"/>`;
  const two = (f: (cx: number) => string) => f(x - g) + f(x + g);
  const eyes = mood === 'happy' ? two(c => arc(c, 5.4, 7)) : mood === 'sleepy' ? two(c => arc(c, 5.4, -5.4)) :
    mood === 'wow' ? two(c => ball(c, 6.3, 7.8, 1.15)) :
    mood === 'sad' ? two(c => ball(c, 5, 5.8)) + `<path d="M${n(x - g - 7 * k)} ${n(y - 9 * k)}Q${n(x - g)} ${n(y - 13.5 * k)} ${n(x - g + 6 * k)} ${n(y - 13 * k)}M${n(x + g + 7 * k)} ${n(y - 9 * k)}Q${n(x + g)} ${n(y - 13.5 * k)} ${n(x + g - 6 * k)} ${n(y - 13 * k)}" fill="none" stroke="${L}" stroke-width="${n(2.1 * k)}" stroke-linecap="round"/>` :
    two(c => ball(c, 5.2, 6.7));
  const my = y + 6.6 * k, mk = k * (o.mouth ?? 1);
  const mouth = o.noMouth ? '' : mood === 'happy' ? `<path d="M${n(x - 5.6 * mk)} ${n(my - .6 * mk)}Q${n(x)} ${n(my + 1.6 * mk)} ${n(x + 5.6 * mk)} ${n(my - .6 * mk)}Q${n(x + 4.4 * mk)} ${n(my + 8.6 * mk)} ${n(x)} ${n(my + 8.6 * mk)}Q${n(x - 4.4 * mk)} ${n(my + 8.6 * mk)} ${n(x - 5.6 * mk)} ${n(my - .6 * mk)}Z" fill="#7a2431" stroke="${L}" stroke-width="${n(1.5 * k)}" stroke-linejoin="round"/><ellipse cx="${n(x)}" cy="${n(my + 6.3 * mk)}" rx="${n(3 * mk)}" ry="${n(1.9 * mk)}" fill="#f58a86"/>`
    : mood === 'wow' ? `<ellipse cx="${n(x)}" cy="${n(my + 4 * mk)}" rx="${n(3 * mk)}" ry="${n(3.8 * mk)}" fill="#7a2431" stroke="${L}" stroke-width="${n(1.4 * k)}"/>`
    : mood === 'sad' ? `<path d="M${n(x - 4.2 * mk)} ${n(my + 5 * mk)}Q${n(x)} ${n(my + .6 * mk)} ${n(x + 4.2 * mk)} ${n(my + 5 * mk)}" fill="none" stroke="${L}" stroke-width="${n(2.1 * k)}" stroke-linecap="round"/>`
    : mood === 'sleepy' ? `<ellipse cx="${n(x + 1)}" cy="${n(my + 3.4 * mk)}" rx="${n(2 * mk)}" ry="${n(1.6 * mk)}" fill="${L}"/>`
    : `<path d="M${n(x - 4.4 * mk)} ${n(my)}Q${n(x - 2.2 * mk)} ${n(my + 3.9 * mk)} ${n(x)} ${n(my + .7 * mk)}Q${n(x + 2.2 * mk)} ${n(my + 3.9 * mk)} ${n(x + 4.4 * mk)} ${n(my)}" fill="none" stroke="${L}" stroke-width="${n(2 * k)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bx = g + 9.2 * k, by = y + 7.4 * k;
  const cheeks = o.noBlush ? '' : [-1, 1].map(s => `<ellipse cx="${n(x + s * bx)}" cy="${n(by)}" rx="${n(5.4 * k)}" ry="${n(3.5 * k)}" fill="${bl}" opacity=".5"/><path d="M${n(x + s * bx - 2.4 * k)} ${n(by + 1.1 * k)}l${n(1.7 * k)} ${n(-2.6 * k)}M${n(x + s * bx + .7 * k)} ${n(by + 1.3 * k)}l${n(1.7 * k)} ${n(-2.6 * k)}" stroke="${bl}" stroke-width="${n(1.1 * k)}" stroke-linecap="round" opacity=".85"/>`).join('');
  const tear = mood === 'sad' ? `<path d="M${n(x + g + 3 * k)} ${n(y + 6 * k)}q${n(3.4 * k)} ${n(5 * k)} 0 ${n(6.6 * k)}q${n(-3.4 * k)} ${n(-1.6 * k)} 0 ${n(-6.6 * k)}Z" fill="#8fd6f2" stroke="#fff" stroke-width=".7"/>` : '';
  const blink = mood === 'idle' || mood === 'sad' ? `<g class="sp-blink" style="transform-origin:${n(x)}px ${n(y)}px">${eyes}</g>` : eyes;
  return cheeks + blink + mouth + tear;
}

/* ---------- Glyph outlines ---------- */
const data = outlines as unknown as Record<string, [string, number[][]]>;
export const hasGlyph = (id: string) => id in data;
export const glyphPath = (id: string) => data[id]?.[0] ?? '';
export const medians = (id: string) => data[id]?.[1] ?? [];
/** The modern character on the 200 page, in the same place spirits are drawn to. */
export const glyphOnPage = (id: string, c: string, op = 1) => `<path transform="translate(12 12) scale(.34375)" d="${glyphPath(id)}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
