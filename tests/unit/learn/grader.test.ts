import { describe, expect, it } from 'vitest';
import { describeStroke, frameOf, gradeStroke, hookStart, resample, turnsOf, type Pt } from '@/learn/strokes/grader';
import { strokeChars, strokeData } from '@/learn/strokes/data';
import { glyphs } from '@/content';
import { rounded, shortCut, slash, draw, FINGER, junk, reversed, rng, sideToSide, withoutHook, WOBBLY } from '@/learn/tools/synth';
import { strokeMessage } from '@/learn/strokes/message';

const every = strokeChars.flatMap((c) => strokeData(c)!.m.map((m, i) => ({ c, i, m, all: strokeData(c)!.m })));
const rate = (bad: number, n: number) => bad / n;

describe('stroke data', () => {
  it('covers every glyph in the content, with the right number of strokes', () => {
    for (const g of glyphs) { const d = strokeData(g.id); expect(d, g.id).toBeDefined(); expect(d!.m.length, g.id).toBe(g.strokes); expect(d!.s.length).toBe(g.strokes); }
  });
  it('describes every stroke in at least one plain movement', () => {
    for (const { m, c, i } of every) expect(describeStroke(m).dirs.length, c + (i + 1)).toBeGreaterThan(0);
    const d = (c: string, n: number) => describeStroke(strokeData(c)!.m[n - 1]);
    expect(d('一', 1)).toEqual({ dirs: ['right'], hook: false });
    expect(d('口', 2)).toEqual({ dirs: ['right', 'down'], hook: false });
    expect(d('人', 1).dirs).toEqual(['downLeft']);
    expect(d('小', 1)).toEqual({ dirs: ['down'], hook: true });
  });
});

describe('stroke grader over every stroke of every character', { timeout: 60_000 }, () => {
  it('accepts the model stroke itself', () => { for (const { c, i, m, all } of every) expect(gradeStroke(m, m, { all, index: i }).ok, c + (i + 1)).toBe(true); });
  it('rejects natural handwriting less than 1 time in 100, and very wobbly less than 5 in 100', () => {
    const r = rng(7); let n = 0, a = 0, b = 0, w = 0;
    for (const { i, m, all } of every) for (let k = 0; k < 4; k++) {
      n++; if (!gradeStroke(draw(m, FINGER, r), m, { all, index: i }).ok) a++;
      if (!gradeStroke(draw(m, FINGER, r), m, { all, index: i, leniency: 1.3 }).ok) b++;
      if (!gradeStroke(draw(m, WOBBLY, r), m, { all, index: i }).ok) w++;
    }
    expect(rate(a, n)).toBeLessThan(0.01); expect(rate(b, n)).toBeLessThan(0.01); expect(rate(w, n)).toBeLessThan(0.05);
  });
  it('accepts a stroke whose hook was left out, and says so most of the time', () => {
    const r = rng(8); let n = 0, ok = 0, told = 0;
    for (const { i, m, all } of every) { const h = withoutHook(m); if (!h) continue; n++; const g = gradeStroke(draw(h, FINGER, r), m, { all, index: i }); ok += +g.ok; told += +!!g.missedHook; }
    expect(ok / n).toBeGreaterThan(0.97); expect(told / n).toBeGreaterThan(0.75);
  });
  it('always catches a reversed stroke and names it', () => {
    const r = rng(9); let n = 0, named = 0;
    for (const { c, i, m, all } of every) { const g = gradeStroke(draw(reversed(m), FINGER, r), m, { all, index: i, leniency: 1.3 }); n++; expect(g.ok, c + (i + 1)).toBe(false); named += +(g.reason === 'direction'); }
    expect(named / n).toBeGreaterThan(0.99);
  });
  it('never lets junk through, even at memory leniency', () => {
    const r = rng(10);
    for (const [name, f] of Object.entries(junk)) { let n = 0, ok = 0; for (const { i, m, all } of every) { n++; ok += +gradeStroke(f(m, r), m, { all, index: i, leniency: 1.3 }).ok; } expect(ok / n, name).toBeLessThan(0.005); }
  });
  it('catches a stroke out of order and says which one it was', () => {
    const r = rng(11); let n = 0, ok = 0, named = 0;
    for (const { i, all, m } of every) all.forEach((other, j) => {
      if (j === i) return; n++;
      const g = gradeStroke(draw(other, FINGER, r), m, { all, index: i, leniency: 1.3 });
      ok += +g.ok; named += +(g.matched === j && g.reason === (j > i ? 'order' : 'repeat'));
    });
    expect(ok / n).toBeLessThan(0.01); expect(named / n).toBeGreaterThan(0.97);
  });
  it('speed does not matter: three points or three hundred', () => {
    for (const { c, i, m, all } of every) {
      const dense: Pt[] = m.flatMap((p, k) => (k ? Array.from({ length: 30 }, (_, q) => [m[k - 1][0] + ((p[0] - m[k - 1][0]) * (q + 1)) / 30, m[k - 1][1] + ((p[1] - m[k - 1][1]) * (q + 1)) / 30] as Pt) : [p]));
      expect(gradeStroke(dense, m, { all, index: i }).ok, c + (i + 1)).toBe(true);
    }
    const m = strokeData('一')!.m[0]; expect(gradeStroke([m[0], m[m.length - 1]], m).ok).toBe(true);
  });
  it('gives the specific reason a teacher would', () => {
    const d = strokeData('三')!.m, [a, b, c] = d;
    expect(gradeStroke(c, a, { all: d, index: 0 })).toMatchObject({ reason: 'order', matched: 2 });
    expect(gradeStroke(a, b, { all: d, index: 1 })).toMatchObject({ reason: 'repeat', matched: 0 });
    expect(gradeStroke([[500, 500]], a).reason).toBe('short');
    expect(gradeStroke([], a).reason).toBe('short');
    expect(gradeStroke([[NaN, 1], [2, NaN]], a).reason).toBe('short');
    const one = strokeData('一')!.m;
    expect(gradeStroke(one[0].map((p) => [p[0], p[1] + 380] as Pt), one[0], { all: one, index: 0 }).reason).toBe('place');
  });
  it('finds hooks where there are hooks', () => {
    for (const [c, n, yes] of [['小', 1, true], ['水', 1, true], ['家', 3, true], ['心', 2, true], ['日', 2, false], ['木', 2, false], ['人', 1, false], ['中', 2, false], ['要', 3, false], ['宀', 3, true]] as const) expect(hookStart(strokeData(c)!.m[n - 1]) > 0, c + n).toBe(yes);
  });
});

describe('inner horizontals of a box may touch both sides', { timeout: 60_000 }, () => {
  const inner = every.flatMap((x) => { const f = frameOf(x.all, x.i); return f ? [{ ...x, f }] : []; });
  const names = inner.map((x) => x.c + (x.i + 1));
  it('knows which strokes sit in a box, and leaves every other stroke alone', () => {
    for (const x of ['日3', '日4', '目3', '目4', '目5', '月3', '月4', '明3', '明4', '明7', '明8', '国8', '回6', '白4', '是3', '有5', '相7', '雪10', '苗6', '猫9', '鱼5']) expect(names).toContain(x);
    // Strokes that cross, hang under a roof, are dots, or belong to the small box in 回.
    for (const x of ['一1', '二1', '二2', '三2', '大1', '天1', '天2', '女3', '子3', '木1', '马3', '鸟5', '家4', '爱7', '雨7', '国7', '回5', '口3', '中3', '上2', '手2']) expect(names).not.toContain(x);
  });
  it('parts standing free in a frame keep the normal length limit', () => {
    for (const x of ['国3', '国4', '国6', '国7', '回5']) expect(names).not.toContain(x);
    const all = strokeData('国')!.m;
    for (const i of [2, 3]) for (const leniency of [1, 1.1, 1.3]) {
      const m = all[i], y = m[0][1]; expect(gradeStroke(m, m, { all, index: i, leniency }).ok).toBe(true);
      expect(gradeStroke([[245, y], [525, y - 8], [808, y - 16]], m, { all, index: i, leniency }).ok, `国${i + 1}`).toBe(false);
    }
  });
  it('the middle stroke of 日 passes at any length from the model to the far side, and stops there', () => {
    const all = strokeData('日')!.m, m = all[2], to = (x: number): Pt[] => [[345, 490], [(345 + x) / 2, 482], [x, 474]];
    for (const leniency of [1, 1.1, 1.3]) {
      for (let p = 56; p <= 74; p++) expect(gradeStroke(to(p * 10.24), m, { all, index: 2, leniency }).ok, `${p}%`).toBe(true);
      for (const p of [80, 85, 90]) expect(gradeStroke(to(p * 10.24), m, { all, index: 2, leniency }).ok, `${p}%`).toBe(false);
    }
    const g = gradeStroke(to(820), m, { all, index: 2 }); expect(g).toMatchObject({ reason: 'long', crossed: true }); expect(strokeMessage(g, to(820), m, 2).key).toBe('wCrossed');
  });
  it('handwriting from side to side is refused less than 1.5 times in 100, and never when reversed', () => {
    const r = rng(12); let n = 0, guided = 0, memory = 0, far = 0;
    for (const { c, i, m, all, f } of inner) for (let k = 0; k < 8; k++) {
      n++; const go = (p: Pt[], leniency: number) => gradeStroke(p, m, { all, index: i, leniency }).ok;
      guided += +!go(draw(sideToSide(m, f), FINGER, r), 1); memory += +!go(draw(sideToSide(m, f), FINGER, r), 1.3); far += +!go(draw(sideToSide(m, f, 0, 1), FINGER, r), 1);
      expect(go(draw(reversed(sideToSide(m, f)), FINGER, r), 1.3), c + (i + 1)).toBe(false);
    }
    expect(rate(guided, n)).toBeLessThan(0.015); expect(rate(memory, n)).toBeLessThan(0.01); expect(rate(far, n)).toBeLessThan(0.01);
  });
  it('a stroke well through the side is refused', () => {
    const r = rng(13); let n = 0, ok = 0;
    for (const { i, m, all, f } of inner) for (const leniency of [1, 1.3]) for (let k = 0; k < 4; k++) { n++; ok += +gradeStroke(draw(sideToSide(m, f, 250), FINGER, r), m, { all, index: i, leniency }).ok; }
    expect(rate(ok, n)).toBeLessThan(0.01);
  });
  it('length is as strict as before where there is no box', () => {
    for (const [c, n] of [['二', 1], ['三', 1], ['三', 2], ['天', 1], ['上', 2], ['日', 1]] as const) {
      const all = strokeData(c)!.m, m = all[n - 1], a = m[0], long = m.map((p) => [a[0] + (p[0] - a[0]) * 1.7, a[1] + (p[1] - a[1]) * 1.7] as Pt);
      expect(gradeStroke(long, m, { all, index: n - 1, leniency: 1.3 }).ok, c + n).toBe(false);
    }
  });
});

describe('a stroke that turns has to turn', { timeout: 60_000 }, () => {
  const turning = every.filter((x) => turnsOf(x.m).length);
  const PAD = 1.1, LENIENT = [1, PAD, 1.15, 1.3];
  it('knows which strokes turn: corners and big bends, not sweeps, dots or closing hooks', () => {
    const t = (c: string, n: number) => turnsOf(strokeData(c)!.m[n - 1]).length;
    for (const [c, n] of [['日', 2], ['月', 2], ['口', 2], ['山', 2], ['女', 1], ['子', 1], ['心', 2], ['回', 2], ['国', 2]] as const) expect(t(c, n), c + n).toBe(1);
    expect(t('马', 2)).toBe(2);
    for (const [c, n] of [['人', 1], ['人', 2], ['大', 2], ['月', 1], ['小', 1], ['水', 1], ['一', 1], ['火', 1]] as const) expect(t(c, n), c + n).toBe(0);
  });
  it('a straight slash is never the corner stroke of 日, 月, 口 or 山, with or without help', () => {
    for (const [c, n] of [['日', 2], ['月', 2], ['口', 2], ['山', 2], ['明', 2], ['目', 2], ['国', 2]] as const) for (const leniency of LENIENT) for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const { m } = strokeData(c)!, q = m[n - 1], a = q[0], h = hookStart(q), b = q[h > 0 && k < 0.5 ? h : q.length - 1];
      const g = gradeStroke([[a[0] + 30 * k, a[1]], [b[0], b[1] - 40 * k]], q, { all: m, index: n - 1, leniency });
      expect(g.ok, `${c}${n} at ${leniency}`).toBe(false); if (k === 0) expect(g.reason).toBe('corner');
    }
  });
  it('the two slashes from the first playtest are refused, and the reason is the corner', () => {
    const at = (c: string, n: number, sq: number, x0: number, y0: number, l: number[]) => gradeStroke([0, 1, 2, 3, 4, 5, 6].map((i): Pt => [((l[0] + ((l[2] - l[0]) * i) / 6 - x0) / sq) * 1024, ((l[1] + ((l[3] - l[1]) * i) / 6 - y0) / sq) * 1024]), strokeData(c)!.m[n - 1], { all: strokeData(c)!.m, index: n - 1, leniency: 1.3 });
    expect(at('日', 2, 340, 25, 390, [142, 470, 245, 640]).ok).toBe(false); expect(at('月', 2, 340, 25, 390, [180, 430, 260, 640]).ok).toBe(false);
  });
  it('over every turning stroke: slashes pass less than 1 time in 200, even wobbly ones less than 1 in 50', () => {
    for (const leniency of LENIENT) { const r = rng(21); let n = 0, clean = 0, wobbly = 0, cut = 0;
      for (const { m, i, all } of turning) for (let k = 0; k < 6; k++) { n++; const o = { all, index: i, leniency };
        if (gradeStroke(draw(slash(m), FINGER, r), m, o).ok) clean++; if (gradeStroke(draw(slash(m, true), WOBBLY, r), m, o).ok) wobbly++; if (gradeStroke(draw(shortCut(m), FINGER, r), m, o).ok) cut++; }
      expect(clean / n).toBeLessThan(0.005); expect(wobbly / n).toBeLessThan(0.02); expect(cut / n).toBeLessThan(0.03); }
  });
  it('real corners pass, sharp or round', () => {
    const r = rng(22); let n = 0, sharp = 0, round = 0;
    for (const { m, i, all } of turning) for (let k = 0; k < 8; k++) { n++; if (!gradeStroke(draw(m, FINGER, r), m, { all, index: i, leniency: PAD }).ok) sharp++; if (!gradeStroke(draw(rounded(m), FINGER, r), m, { all, index: i, leniency: PAD }).ok) round++; }
    expect(sharp / n).toBeLessThan(0.01); expect(round / n).toBeLessThan(0.02);
  });
  it('the left peak of 山 drawn first is a matter of order, not of place', () => {
    const { m } = strokeData('山')!, peak = resample(m[1], 41).slice(0, Math.round(turnsOf(m[1])[0].at * 40));
    expect(gradeStroke(peak, m[0], { all: m, index: 0, leniency: 1.3 })).toMatchObject({ ok: false, reason: 'order', matched: 1 });
  });
});
