// Finds moves and goal counts that give each level its place in the difficulty wave (docs/GDD.md).
//   npx tsx tools/sim-tune.mjs [--data dir] [--only w1-p1,w1-p2] [--games 200] [--write]   (--write puts moves and counts into worlds.json)
// For one set of goals, play without a move limit and note how many moves each player needs. The win rate at any limit is then a count.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadContent, PLAYERS, trial } from './sim-lib.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
export const WAVE = {
  'w1-p1': [95, 99], 'w1-p2': [85, 98], 'w1-p3': [70, 95], 'w2-p1': [85, 97], 'w2-p2': [65, 93], 'w2-p3': [55, 90], 'w3-p1': [80, 96], 'w3-p2': [70, 93], 'w3-p3': [50, 88],
  'w4-p1': [80, 96], 'w4-p2': [60, 90], 'w4-p3': [50, 87], 'w5-p1': [75, 95], 'w5-p2': [55, 88], 'w5-p3': [45, 85], 'w6-p1': [70, 94], 'w6-p2': [50, 86], 'w6-p3': [65, 95],
};
const dir = arg('data', new URL('../src/content/data/', import.meta.url).pathname), games = Number(arg('games', 200)), only = arg('only')?.split(',');
const { recipes, levels } = loadContent(dir), out = {};
// A comfortable length: two to four minutes. Toys are shorter, peaks longer.
const room = (id) => (id === 'w1-p1' ? [12, 20] : id.endsWith('p1') ? [14, 24] : [15, 28]);
for (const level of levels.filter((l) => WAVE[l.id] && (!only || only.includes(l.id)))) {
  const [nov, kno] = WAVE[level.id], [lo, hi] = room(level.id);
  let best = null;
  const plain = level.goals.every((g) => g.kind === 'fuse'), seen = new Set();
  for (const f of [0.7, 1, 1.5, 2, 2.6, 3.2]) for (const c of plain ? [1] : [1, 1.6, 2.3, 3.2]) {
    const most = (g) => (g.kind === 'mist' ? level.mist.filter(Boolean).length : g.kind === 'fuse' ? 8 : 40);
    const goals = level.goals.map((g) => ({ ...g, count: g.kind === 'mist' ? g.count : Math.min(most(g), Math.max(1, Math.round(g.count * (g.kind === 'fuse' ? f : c)))) }));
    const key = JSON.stringify(goals); if (seen.has(key)) continue; seen.add(key);
    const need = (p) => trial({ ...level, goals }, recipes, PLAYERS[p], games, { endless: 90 }).runs.map((x) => (x.won ? x.used : 999));
    const N = need('novice'), K = need('knows'), rate = (a, m) => (100 * a.filter((x) => x <= m).length) / a.length;
    for (let moves = lo; moves <= hi; moves++) {
      const n = rate(N, moves), k = rate(K, moves), off = Math.max(Math.abs(n - nov), Math.abs(k - kno)) + 0.25 * (Math.abs(n - nov) + Math.abs(k - kno));
      if (!best || off < best.off) best = { off, moves, goals, novice: Math.round(n), knows: Math.round(k) };
    }
  }
  out[level.id] = { moves: best.moves, goals: best.goals, novice: best.novice, knows: best.knows, target: WAVE[level.id] };
  console.log(`${level.id} moves ${best.moves} ${best.goals.map((g) => `${g.kind}${g.id ?? ''}x${g.count}`).join(' ')}  novice ${best.novice}/${nov} knows ${best.knows}/${kno}${Math.max(Math.abs(best.novice - nov), Math.abs(best.knows - kno)) > 7 ? '  OFF' : ''}`);
}
if (arg('out')) writeFileSync(arg('out'), `${JSON.stringify(out, null, 1)}\n`);
if (process.argv.includes('--write')) {
  const file = `${dir}/worlds.json`, worlds = JSON.parse(readFileSync(file, 'utf8'));
  for (const w of worlds) for (const l of w.levels) if (out[l.id]) { l.moves = out[l.id].moves; l.goals.forEach((g, i) => { g.count = out[l.id].goals[i].count; }); }
  writeFileSync(file, `${JSON.stringify(worlds, null, 1)}\n`);
}
