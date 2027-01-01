// Simulated players for the fusion board. No player sees which tiles will fall: they judge moves with `preview`.
import { readFileSync } from 'node:fs';
import { register } from 'tsx/esm/api';
register();
const engine = await import('../src/puzzle/engine.ts');
const { moveValue, bestCast } = await import('../src/puzzle/players.ts');
export const { createGame, apply, cast, preview, legalMoves, levelProblems, starsFor } = engine;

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
/** see: chance of noticing each available move. fuse: chance of recognising that a pair makes a character. cast: chance, each turn, of thinking of the charms. */
export const PLAYERS = {
  random: { see: 0, fuse: 1, cast: 0 },               // any legal move, blindly
  ignores: { see: 0.5, fuse: 0, cast: 0 },            // a fair match-three player who never uses a character
  novice: { see: 0.25, fuse: 0.4, cast: 0.3 },          // misses most moves and many characters
  knows: { see: 0.5, fuse: 1, cast: 1 },              // the same eyes as `ignores`, but knows the characters
  expert: { see: 1, fuse: 1, cast: 1 },               // sees everything
};
const shuffled = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function choose(s, p, r) {
  let moves = legalMoves(s);
  if (p.see === 0) { const m = moves[Math.floor(r() * moves.length)]; return m && { a: m.a, b: m.b }; }
  const noticed = moves.filter((m) => r() < p.see && (m.kind !== 'fuse' || r() < p.fuse));
  // Nobody stares for ever: the player finds something, and the hint shows a fusion when that is all there is.
  if (!noticed.length) noticed.push(...shuffled(moves.filter((m) => m.kind !== 'fuse' || p.fuse), r).slice(0, 1));
  if (!noticed.length) noticed.push(moves[Math.floor(r() * moves.length)]);
  let best = noticed[0], top = -1;
  for (const m of noticed) for (const way of m.kind === 'match' ? [m] : [m, { a: m.b, b: m.a }]) {
    const v = moveValue(s, preview(s, way)) + r() * 0.01;
    if (v > top) { top = v; best = way; }
  }
  return { a: best.a, b: best.b, value: top };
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
    const move = s.movesLeft > 0 ? choose(s, p, r) : null, magic = p.cast && (!move || r() < p.cast) ? bestCast(s) : s.movesLeft > 0 ? null : bestCast(s);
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
  const runs = Array.from({ length: games }, (_, i) => playGame(level, recipes, p, level.seed + 1 + i * 101, opts));
  const mean = (f) => runs.reduce((n, x) => n + f(x), 0) / runs.length, moves = mean((x) => x.used);
  const won = runs.filter((x) => x.won);
  return {
    runs, win: won.length / games, left: won.length ? won.reduce((n, x) => n + x.left, 0) / won.length : 0,
    cascades: mean((x) => x.cascades) / moves, longest: Math.max(...runs.map((x) => x.longest)),
    dead: runs.reduce((n, x) => n + x.reshuffles, 0), fusions: mean((x) => x.fusions), casts: mean((x) => x.casts), knowing: mean((x) => (x.progress ? x.byKnowing / x.progress : 0)), options: mean((x) => x.options) / moves,
    fuseOptions: mean((x) => x.fuseOptions) / moves, three: runs.filter((x) => x.stars === 3).length / games,
  };
}
