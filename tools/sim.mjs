// Simulated players on every board. --from starts at another game, to check a result on games it was not tuned on.
// npm run sim [-- --games 300 --level w1-p1 --from 9000 --data <folder with glyphs.json and worlds.json> --json out.json]
import { writeFileSync } from 'node:fs';
import { loadContent, levelProblems, PLAYERS, trial } from './sim-lib.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const games = Number(arg('games', 200)), only = arg('level'), { recipes, levels } = loadContent(arg('data'));
const list = levels.filter((l) => !only || l.id === only), pct = (x) => `${Math.round(x * 100)}%`.padStart(5);
const names = ['random', 'ignores', 'novice', 'learner', 'knows', 'expert'];
console.log(`${games} games per level and player\n${'level'.padEnd(8)}moves ${names.map((n) => n.padStart(8)).join('')}   advantage  no-fuse-goal adv  uses best  casts  by knowing  cascades/move  reshuffles  legal (fuse)  3 stars`);
const mid = (runs) => runs.map((x) => x.used).sort((a, b) => a - b)[runs.length >> 1];
const report = [];
let bad = 0;
for (const level of list) {
  const problems = levelProblems(level, recipes);
  if (problems.length) { console.log(`${level.id.padEnd(8)}PROBLEM: ${problems.join('; ')}`); bad++; continue; }
  const r = Object.fromEntries(names.map((n) => [n, trial(level, recipes, PLAYERS[n], games, { from: Number(arg('from', 0)) })]));
  // Fusion goals cannot be met without fusing, so also compare with those goals taken away.
  const rest = level.goals.filter((g) => g.kind !== 'fuse');
  const open = rest.length ? { ...level, goals: rest } : { ...level, goals: [{ kind: 'score', count: level.moves * 70 }] };
  // The same budget would be generous without the fusion goal, so each is judged at the moves `knows` needs 80% of the time.
  const need = trial(open, recipes, PLAYERS.knows, games, { endless: 200 }).runs.map((x) => x.used).sort((a, b) => a - b)[Math.floor(games * 0.8)];
  const fair = { ...open, moves: need }, openAdv = trial(fair, recipes, PLAYERS.knows, games).win - trial(fair, recipes, PLAYERS.ignores, games).win;
  const k = r.knows, adv = k.win - r.ignores.win;
  console.log(`${level.id.padEnd(8)}${String(level.moves).padStart(5)} ${names.map((n) => pct(r[n].win).padStart(8)).join('')}   ${pct(adv).padStart(9)}  ${pct(openAdv).padStart(16)}  ${pct(mid(k.runs) / level.moves)}${pct(mid(r.expert.runs) / level.moves)}  ${k.casts.toFixed(1).padStart(5)}  ${pct(k.knowing).padStart(10)}  ${k.cascades.toFixed(2).padStart(13)}  ${String(names.reduce((n, x) => n + r[x].dead, 0)).padStart(10)}  ${k.options.toFixed(0).padStart(5)} (${k.fuseOptions.toFixed(1)})  ${pct(k.three)}`);
  report.push({ id: level.id, moves: level.moves, win: Object.fromEntries(names.map((n) => [n, r[n].win])), advantage: adv, openAdvantage: openAdv, left: k.left, uses: mid(k.runs) / level.moves, bestUses: mid(r.expert.runs) / level.moves, threeStars: k.three, casts: k.casts, byKnowing: k.knowing, cascades: k.cascades, longest: k.longest });
}
if (arg('json')) writeFileSync(arg('json'), JSON.stringify(report, null, 1));
process.exitCode = bad ? 1 : 0;
