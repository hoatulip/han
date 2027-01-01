// npx tsx src/learn/tools/grade-report.ts : false reject and false accept rates of the stroke grader over every character.
import raw from '../strokes/data.json';
import { gradeStroke, pathLength, resample, type Pt } from '../strokes/grader';
import { draw, FINGER, junk, reversed, rng, withoutHook, WOBBLY } from './synth';
const data = raw as unknown as Record<string, { m: Pt[][] }>;
const verbose = process.argv.includes('-v');
export function report(repeats = 20, seed = 1) {
  const r = rng(seed), tally: Record<string, { n: number; bad: number; why: Record<string, number>; where: Record<string, number> }> = {};
  const count = (k: string, bad: boolean, why: string, where: string) => {
    const t = (tally[k] ??= { n: 0, bad: 0, why: {}, where: {} }); t.n++;
    t.why[why] = (t.why[why] ?? 0) + 1;
    if (bad) { t.bad++; t.where[where] = (t.where[where] ?? 0) + 1; }
  };
  for (const [c, d] of Object.entries(data)) d.m.forEach((m, i) => {
    const o = { all: d.m, index: i };
    const g = (p: readonly Pt[], leniency = 1) => gradeStroke(p, m, { ...o, leniency });
    for (let k = 0; k < repeats; k++) {
      let x = g(draw(m, FINGER, r)); count('good: finger, guided', !x.ok, x.reason, c + (i + 1));
      x = g(draw(m, FINGER, r), 1.3); count('good: finger, memory', !x.ok, x.reason, c + (i + 1));
      x = g(draw(m, WOBBLY, r)); count('good: very wobbly, guided', !x.ok, x.reason, c + (i + 1));
      x = g(draw(m, WOBBLY, r), 1.3); count('good: very wobbly, memory', !x.ok, x.reason, c + (i + 1));
      const small = m.map((q) => [512 + (q[0] - 512) * 0.78, 480 + (q[1] - 480) * 0.78] as const), moved = m.map((q) => [q[0] + 55, q[1] - 45] as const);
      x = g(draw(small, FINGER, r), 1.3); count('good: written small, memory', !x.ok, x.reason, c + (i + 1));
      x = g(draw(moved, FINGER, r), 1.3); count('good: written off centre, memory', !x.ok, x.reason, c + (i + 1));
      const nh = withoutHook(m); if (nh) { x = g(draw(nh, FINGER, r)); count('good: hook left out', !x.ok, x.reason + (x.missedHook ? '+hook' : ''), c + (i + 1)); }
      for (const l of [1, 1.3]) { x = g(draw(reversed(m), FINGER, r), l); count('bad: reversed' + (l > 1 ? ', memory' : ''), x.ok, x.reason, c + (i + 1)); }
      for (const [name, f] of Object.entries(junk)) { x = g(f(m, r), 1.3); count('bad: ' + name, x.ok, x.reason, c + (i + 1)); }
    }
    // Every other stroke of the same character, drawn where the expected one belongs in the order.
    for (const l of [1, 1.3]) d.m.forEach((other, j) => { if (j !== i) for (let k = 0; k < 3; k++) {
      const x = g(draw(other, FINGER, r), l); const t = j > i ? 'later stroke' : 'earlier stroke';
      count(`bad: ${t}${l > 1 ? ', memory' : ''}`, x.ok, x.reason, `${c}${i + 1}<${j + 1}`);
    } });
    if (i < d.m.length - 1 && pathLength(d.m[i + 1]) > 200) { const x = g([...resample(m, 20), ...resample(d.m[i + 1], 20)], 1); count('bad: two joined', x.ok, x.reason, c + (i + 1)); }
  });
  return tally;
}
if (process.argv[1]?.endsWith('grade-report.ts')) for (const [k, t] of Object.entries(report())) {
  const top = (o: Record<string, number>, n: number) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([a, b]) => `${a}:${b}`).join(' ');
  console.log(k.padEnd(28), `${((100 * t.bad) / t.n).toFixed(2)}% wrong of ${t.n}`.padEnd(26), top(t.why, 6)); if (verbose && t.bad) console.log('   ', top(t.where, 14));
}
