// Simulated players for the fusion board. No player sees which tiles will fall: they judge moves with `preview`.
import { readFileSync } from 'node:fs';
import { register } from 'tsx/esm/api';
register();
const engine = await import('../src/puzzle/engine.ts');
const { moveValue } = await import('../src/puzzle/players.ts');
export const { createGame, apply, cast, legalCasts, preview, legalMoves, levelProblems, starsFor } = engine;

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
export function loadContent(dir = new URL('../src/content/data/', import.meta.url).pathname) {
  const glyphs = read(`${dir}/glyphs.json`), worlds = read(`${dir}/worlds.json`);
  const recipes = glyphs.filter((g) => g.parts.length === 2).map((g) => ({ id: g.id, parts: g.parts }));
  return { recipes, levels: worlds.flatMap((w) => w.levels).filter((l) => l.kind === 'puzzle') };
}
export function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A person does not see a whole board at once. Each turn the eyes rest on one patch of it.
 *  look: side of that patch in tiles (0: any legal move, blindly; 99: everything). fuse: chance of recognising that a pair makes a character.
 *  judge: how far off an estimate of a move can be. cast: chance, each turn, of thinking of the charms. aims: places tried before casting. */
export const PLAYERS = {
  random: { look: 0, fuse: 1, judge: 0, cast: 0, aims: 0 },
  ignores: { look: 4, fuse: 0, judge: 0.3, cast: 0, aims: 0 },        // a fair match-three player who never uses a character
  novice: { look: 3, fuse: 0.4, judge: 0.3, cast: 0.3, aims: 2 },     // sees less and misses 6 characters in 10
  learner: { look: 4, fuse: 0.65, judge: 0.3, cast: 0.6, aims: 3 },   // did the lessons, forgets a character in three
  knows: { look: 4, fuse: 1, judge: 0.3, cast: 1, aims: 6 },          // the same eyes as `ignores`, but knows the characters
  expert: { look: 99, fuse: 1, judge: 0, cast: 1, aims: 999 },        // sees everything, like the hint button
};
const shuffled = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const inPatch = (s, side, r) => {
  const y = Math.floor(r() * Math.max(1, s.rows - side + 1)), x = Math.floor(r() * Math.max(1, s.cols - side + 1));
  return (c) => { const R = Math.floor(c / s.cols), C = c % s.cols; return R >= y && R < y + side && C >= x && C < x + side; };
};
export function choose(s, p, r) {
  const moves = legalMoves(s), any = () => moves[Math.floor(r() * moves.length)];
  if (!p.look) { const m = any(); return { a: m.a, b: m.b, value: 0 }; }
  let noticed = [];
  // Nothing there: look elsewhere a few times, then take the hint. The hint shows a fusion only when that is all there is.
  for (let i = 0; i < 4 && !noticed.length; i++) { const here = inPatch(s, p.look, r); noticed = moves.filter((m) => here(m.a) && here(m.b) && (m.kind !== 'fuse' || r() < p.fuse)); }
  if (!noticed.length) { const plain = moves.filter((m) => m.kind !== 'fuse' || p.fuse); noticed = [plain.length ? plain[Math.floor(r() * plain.length)] : any()]; }
  let best = null, top = -1;
  for (const m of noticed) for (const way of m.kind === 'match' ? [m] : [m, { a: m.b, b: m.a }]) {
    const v = moveValue(s, preview(s, way)) * (1 + p.judge * (2 * r() - 1)) + r() * 0.01;
    if (v > top) { top = v; best = way; }
  }
  return { a: best.a, b: best.b, value: top };
}
/** The best of the few places a player tries out with the charms. */
function aim(s, p, r) {
  const all = legalCasts(s), some = all.length > p.aims ? shuffled(all, r).slice(0, p.aims || 1) : all;
  let best = null;
  for (const c of some) { const value = moveValue(s, cast(s, c, false)) * (1 + p.judge * (2 * r() - 1)); if (!best || value > best.value) best = { cast: c, value }; }
  return best;
}
/** Plays one game. With `endless`, moves do not run out, so the result says how many moves this player needs. */
export function playGame(level, recipes, p, seed, { endless = 0 } = {}) {
  const r = rng(seed * 7919 + 13);
  let s = createGame(endless ? { ...level, moves: endless } : level, recipes, { seed });
  const out = { casts: 0, progress: 0, byKnowing: 0, cascades: 0, longest: 1, reshuffles: 0, fusions: 0, options: 0, fuseOptions: 0 };
  while (s.status === 'playing') {
    const legal = legalMoves(s);
    out.options += legal.length; out.fuseOptions += legal.filter((m) => m.kind === 'fuse').length;
    // A cast is worth it when it beats the best swap this player sees by a fifth. Nobody lets the last brushful go to waste.
    const move = s.movesLeft > 0 ? choose(s, p, r) : null, magic = !move || r() < p.cast ? aim(s, p, r) : null;
    const casting = magic && (!move || magic.value > 1.2 * (move.value ?? 0));
    const done = casting ? cast(s, magic.cast) : apply(s, move);
    if (casting) out.casts++;
    const before = s.goals;
    s = done.state;
    const knowing = casting || done.events.some((e) => e.type === 'fuse');
    s.goals.forEach((g, i) => { const d = (g.have - before[i].have) / g.count; out.progress += d; if (knowing) out.byKnowing += d; });
    for (const e of done.events) {
      if (e.type === 'match' && e.chain > 1) { out.cascades++; out.longest = Math.max(out.longest, e.chain); }
      if (e.type === 'reshuffle') out.reshuffles++;
      if (e.type === 'fuse') out.fusions++;
    }
  }
  return { ...out, won: s.status === 'won', used: s.movesUsed, left: s.movesLeft, stars: starsFor(s), goals: s.goals };
}
export function trial(level, recipes, p, games, opts = {}) {
  const runs = Array.from({ length: games }, (_, i) => playGame(level, recipes, p, level.seed + 1 + ((opts.from ?? 0) + i) * 101, opts));
  const mean = (f) => runs.reduce((n, x) => n + f(x), 0) / runs.length, moves = mean((x) => x.used);
  const won = runs.filter((x) => x.won);
  return {
    runs, win: won.length / games, left: won.length ? won.reduce((n, x) => n + x.left, 0) / won.length : 0,
    cascades: mean((x) => x.cascades) / moves, longest: Math.max(...runs.map((x) => x.longest)),
    dead: runs.reduce((n, x) => n + x.reshuffles, 0), fusions: mean((x) => x.fusions), casts: mean((x) => x.casts), knowing: mean((x) => (x.progress ? x.byKnowing / x.progress : 0)), options: mean((x) => x.options) / moves,
    fuseOptions: mean((x) => x.fuseOptions) / moves, three: runs.filter((x) => x.stars === 3).length / games,
  };
}
