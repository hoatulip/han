// Finds moves and goal counts that give each level its place in the difficulty wave (docs/GDD.md).
//   npx tsx tools/sim-tune.mjs [--data dir] [--only w1-p1,w1-p2] [--games 100] [--out file]
//   npx tsx tools/sim-tune.mjs --write file [--data dir]      puts a saved result into worlds.json: moves, goals and mist only
// For one set of goals, play without a move limit and note how many moves each player needs. The win rate at any limit is then a count.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadContent, PLAYERS, trial } from './sim-lib.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
/** Novice win rate wanted on each board, in percent (D-026). Someone who knows the characters should use 55 to 70% of the moves. */
const WAVE = {
  'w1-p1': 95, 'w1-p2': 85, 'w1-p3': 70, 'w2-p1': 85, 'w2-p2': 65, 'w2-p3': 55, 'w3-p1': 80, 'w3-p2': 70, 'w3-p3': 50,
  'w4-p1': 80, 'w4-p2': 60, 'w4-p3': 50, 'w5-p1': 75, 'w5-p2': 55, 'w5-p3': 45, 'w6-p1': 70, 'w6-p2': 50, 'w6-p3': 65,
};
const BAND = [0.55, 0.7];
/** With nothing but fusions to make, someone who knows the characters needs one move for each and never has to think. A second wish makes the place matter. */
const ALSO = { 'w1-p3': '山', 'w2-p3': '女', 'w3-p3': '鱼', 'w5-p3': '学', 'w2-p1': '大', 'w2-p2': '子', 'w6-p1': '年', 'w6-p2': '风', 'w6-p3': '人' };
/** The Blank on third boards (CR-09): a hill, a house, a bowl, a paw, a gate. */
const SHAPES = {
  'w1-p3': ['......', '......', '..11..', '.1221.', '.2222.', '......', '......'],
  'w2-p3': ['.......', '...2...', '..222..', '.22122.', '..2.2..', '..2.2..', '.......', '.......'],
  'w3-p3': ['.......', '.......', '.2...2.', '.22122.', '..222..', '.......', '.......', '.......'],
  'w4-p3': ['.......', '..2.2..', '2.....2', '..222..', '..222..', '.......', '.......', '.......'],
  'w5-p3': ['.......', '.22222.', '.2.1.2.', '.2.1.2.', '.22222.', '.......', '.......', '.......'],
};
const dir = arg('data', new URL('../src/content/data/', import.meta.url).pathname), games = Number(arg('games', 100)), only = arg('only')?.split(',');
if (arg('write')) {
  const file = `${dir}/worlds.json`, worlds = JSON.parse(readFileSync(file, 'utf8')), tuned = JSON.parse(readFileSync(arg('write'), 'utf8'));
  for (const w of worlds) for (const l of w.levels) { const x = tuned[l.id]; if (x) { l.moves = x.moves; l.goals = x.goals; if (x.mist) l.mist = x.mist; } }
  writeFileSync(file, `${JSON.stringify(worlds, null, 1)}\n`);
  process.exit(0);
}
const { recipes, levels } = loadContent(dir), out = {};
if (process.argv.includes('--moves')) {
  // Goals stay. A hundred games are too few to trust a rate to 7 points, and play without a limit misses the last brushful, so this plays real games, 400 a try.
  // Check the result on other games: npm run sim -- --games 400 --from 9000
  for (const l of levels.filter((x) => WAVE[x.id] && (!only || only.includes(x.id)))) {
    const mid = trial(l, recipes, PLAYERS.knows, 200, { endless: 90 }).runs.map((x) => x.used).sort((a, b) => a - b)[100], tried = new Map();
    const novice = (m) => { if (!tried.has(m)) tried.set(m, 100 * trial({ ...l, moves: m }, recipes, PLAYERS.novice, 400).win); return tried.get(m); };
    let m = l.moves; const want = WAVE[l.id], dir = novice(m) > want ? -1 : 1;
    while (m + dir >= (l.id === 'w1-p1' ? 12 : 18) && m + dir <= 30 && Math.abs(novice(m + dir) - want) < Math.abs(novice(m) - want) && mid / (m + dir) >= 0.5) m += dir;
    const best = { m, n: novice(m) };
    console.log(`${l.id} ${l.moves} -> ${best.m}  novice ${Math.round(best.n)}/${WAVE[l.id]}  knows uses ${Math.round((100 * mid) / best.m)}%`);
    out[l.id] = { moves: best.m, goals: l.goals, ...(l.mist ? { mist: l.mist } : {}) };
  }
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(out, null, 1));
  process.exit(0);
}
for (const base of levels.filter((l) => WAVE[l.id] && (!only || only.includes(l.id)))) {
  const nov = WAVE[base.id], first = base.id === 'w1-p1', [lo, hi] = first ? [12, 12] : [18, 30];
  const mist = SHAPES[base.id]?.join('').split('').map((x) => Number(x) || 0), level = mist ? { ...base, mist } : base;
  if (mist && mist.length !== level.size.cols * level.size.rows) throw new Error(`${base.id}: the shape does not fit`);
  const wishes = level.goals.filter((g) => g.kind === 'fuse').map((g) => ({ ...g }));
  const also = level.goals.find((g) => g.kind === 'collect') ?? (ALSO[base.id] && { kind: 'collect', id: ALSO[base.id], count: 10 });
  let best = null; const seen = new Set();
  for (const n of first ? [4] : wishes.length > 2 ? [2, 3] : wishes.length > 1 ? [2, 3, 4, 5] : [3, 4, 6]) for (const c of also ? (mist ? [12, 20, 28, 36, 42] : [12, 18, 24, 30, 36, 44, 50, 60, 70]) : [0]) {
    const goals = [...wishes.map((g) => ({ ...g, count: n })), ...(also ? [{ ...also, count: c }] : []), ...(mist ? [{ kind: 'mist', count: mist.filter(Boolean).length }] : [])];
    const key = JSON.stringify(goals); if (seen.has(key)) continue; seen.add(key);
    const play = (p) => trial({ ...level, goals }, recipes, PLAYERS[p], games, { endless: 90 }), needs = (t) => t.runs.map((x) => (x.won ? x.used : 999)).sort((a, b) => a - b);
    const nt = play('novice'), kt = play('knows'), N = needs(nt), K = needs(kt), rate = (a, m) => (100 * a.filter((x) => x <= m).length) / a.length, mid = K[games >> 1];
    if (process.argv.includes('--show')) console.log(base.id, goals.map((g) => `${g.kind}${g.id ?? ''} ${g.count}`).join(', '), ' novice p45/80', N[Math.floor(games * 0.45)], N[Math.floor(games * 0.8)], ' knows p50/85/95', mid, K[Math.floor(games * 0.85)], K[Math.floor(games * 0.95)], ' casts', kt.casts.toFixed(1));
    for (let moves = lo; moves <= hi; moves++) {
      const n = rate(N, moves), k = rate(K, moves), u = mid / moves;
      const off = Math.abs(n - nov) + 2 * Math.max(0, Math.abs(n - nov) - 5) + Math.max(0, 90 - k) * 2 + 120 * Math.max(0, BAND[0] - u, u - BAND[1]) + 26 * Math.max(0, (first ? 1 : 2.2) - kt.casts) + 10 * Math.max(0, kt.casts - 4);
      if (!best || off < best.off) best = { off, moves, goals, novice: Math.round(n), knows: Math.round(k), used: Math.round(100 * u), casts: +kt.casts.toFixed(1) };
    }
  }
  const e = trial({ ...level, goals: best.goals }, recipes, PLAYERS.expert, 40, { endless: 90 }).runs.map((x) => x.used).sort((a, b) => a - b)[20];
  out[base.id] = { moves: best.moves, goals: best.goals, ...(mist ? { mist } : {}), sim: { novice: best.novice, knows: best.knows, knowsUses: best.used, casts: best.casts, bestMoveUses: Math.round((100 * e) / best.moves) } };
  console.log(`${base.id} moves ${best.moves}  ${best.goals.map((g) => `${g.kind}${g.id ?? ''} ${g.count}`).join(', ')}  | novice ${best.novice}/${nov}  knows ${best.knows}  uses ${best.used}%  casts ${best.casts}  best play ${Math.round((100 * e) / best.moves)}%`);
}
if (arg('out')) writeFileSync(arg('out'), `${JSON.stringify(out, null, 1)}\n`);
