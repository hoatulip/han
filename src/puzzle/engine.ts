// The fusion board. Pure and seeded: no DOM, clock, storage or Math.random. State is plain JSON.
// Same level, same seed, same moves, same game. Rules are explained in docs/PUZZLE.md.
import type { PuzzleGoal, PuzzleLevel, WorldId } from '@/contract/types';
import { BIG, BRUSHFUL, GEAR, powers } from './powers';

/** row and col: a brush stroke that sweeps a line. bloom: clears 3 by 3. lantern: clears every copy of one character. */
export type Special = 'row' | 'col' | 'bloom' | 'lantern';
/** `k` is unique for the life of the game, so the screen can follow one tile. Lanterns have id LANTERN and never match. */
export interface Tile { k: number; id: string; sp?: Special }
export type Cell = number; // row * cols + col
/**
 * What a character does to the board. Generic on purpose: which character does what is data (powers.ts).
 * The ones that pick tiles by chance use the seeded generator.
 */
export type Effect =
  | { kind: 'plus' } | { kind: 'area'; r: number }          // around the spot
  | { kind: 'row' | 'col' | 'cross'; width?: number }       // whole lines through the spot, width 1 adds a line each side
  | { kind: 'tiles'; ids: string[]; max?: number }          // copies of these characters, nearest first
  | { kind: 'scatter'; n: number }                          // n tiles anywhere
  | { kind: 'sky' | 'ground'; rows: number }                // whole rows from the top or the bottom
  | { kind: 'flow'; width?: number }                        // from the spot to the floor, then a tile to each side
  | { kind: 'peak'; rows?: number }                         // one tile, three below it, five below that
  | { kind: 'copies' }                                      // every copy of the character at the spot
  | { kind: 'rain'; drops: number }                         // in each column, two tiles wherever a drop lands
  | { kind: 'turn'; to: string[]; n: number }               // the nearest n other tiles become these characters
  | { kind: 'mix' };                                        // everything changes places
const SMALL_BURST: Effect = { kind: 'plus' }, BIG_BURST: Effect = { kind: 'area', r: 1 };
export interface Recipe { id: string; parts: [string, string] }
/** A character that hangs from the brush and can be cast. One that is made on this board sleeps until it is first made. */
export interface Helper { id: string; awake: boolean }
export type Board = PuzzleLevel;
export interface GoalState extends PuzzleGoal { have: number }
export interface PuzzleState {
  levelId: string; cols: number; rows: number;
  tiles: string[]; recipes: Recipe[];
  board: (Tile | null)[];
  rng: number; nextK: number;
  movesLeft: number; movesUsed: number; score: number;
  goals: GoalState[];
  call: number;                    // index of the recipe that is calling: fusing it makes the big burst
  fused: Record<string, number>;
  collected: Record<string, number>;
  ink: number; gear: [held: number, start: number, back: number];
  helpers: Helper[];
  /** The Blank lying on the cells: 0 clear, 1 thin, 2 thick. Empty when the level has none. */
  mist: number[];
  status: 'playing' | 'won' | 'lost';
}
export interface Cast { id: string; at: Cell | null; big: boolean; written: 'memory' | 'helped' | 'skipped' }
export type CastProblem = 'over' | 'asleep' | 'big' | 'ink' | 'target';
export interface Move { a: Cell; b: Cell }
export type MoveKind = 'fuse' | 'match' | 'special' | 'none';

export interface Group { id: string; cells: Cell[]; h: number; v: number }
export type PuzzleEvent =
  | { type: 'swap'; a: Cell; b: Cell; ka: number; kb: number; ok: boolean; kind: MoveKind }
  | { type: 'fuse'; id: string; parts: [string, string]; at: Cell; from: Cell; called: boolean; withMatch: boolean }
  | { type: 'match'; groups: Group[]; chain: number }
  | { type: 'special'; sp: Special; at: Cell; cells: Cell[]; id: string }
  | { type: 'combo'; kinds: [Special, Special]; at: Cell; cells: Cell[] }
  | { type: 'clear'; tiles: { cell: Cell; k: number; id: string }[]; chain: number; points: number }
  | { type: 'power'; id: string; at: Cell; effect: Effect; cells: Cell[]; strong: boolean }
  | { type: 'cast'; id: string; big: boolean; at: Cell | null; cells: Cell[] }
  | { type: 'mist'; cells: { cell: Cell; left: number }[] }
  | { type: 'wake'; id: string }
  | { type: 'ink'; have: number; gained: number }
  | { type: 'turn'; tiles: { cell: Cell; tile: Tile }[] }
  | { type: 'make'; cell: Cell; tile: Tile }
  | { type: 'fall'; moves: { k: number; from: Cell; to: Cell }[] }
  | { type: 'spawn'; tiles: { tile: Tile; to: Cell; drop: number }[] }
  | { type: 'reshuffle'; board: (Tile | null)[] }
  | { type: 'goal'; index: number; have: number; count: number; done: boolean }
  | { type: 'call'; index: number }
  | { type: 'finale'; cells: Cell[] }
  | { type: 'end'; status: 'won' | 'lost'; movesLeft: number };
export interface Applied { state: PuzzleState; events: PuzzleEvent[] }

export const LANTERN = '*';

// ---------- random numbers: mulberry32, one 32-bit word of state ----------
function rand(s: PuzzleState): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T,>(s: PuzzleState, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)];

// ---------- geometry ----------
export const rowOf = (s: { cols: number }, c: Cell) => Math.floor(c / s.cols);
export const colOf = (s: { cols: number }, c: Cell) => c % s.cols;
export function adjacent(s: { cols: number }, a: Cell, b: Cell): boolean {
  return Math.abs(rowOf(s, a) - rowOf(s, b)) + Math.abs(colOf(s, a) - colOf(s, b)) === 1;
}
function square(s: PuzzleState, at: Cell, r: number): Cell[] {
  const out: Cell[] = [], R = rowOf(s, at), C = colOf(s, at);
  for (let y = Math.max(0, R - r); y <= Math.min(s.rows - 1, R + r); y++)
    for (let x = Math.max(0, C - r); x <= Math.min(s.cols - 1, C + r); x++) out.push(y * s.cols + x);
  return out;
}
const plus = (s: PuzzleState, at: Cell) => square(s, at, 1).filter((c) => c === at || adjacent(s, c, at));
const line = (s: PuzzleState, at: Cell, sp: 'row' | 'col', width = 0): Cell[] =>
  s.board.map((_, c) => c).filter((c) => Math.abs(sp === 'row' ? rowOf(s, c) - rowOf(s, at) : colOf(s, c) - colOf(s, at)) <= width);
const allOf = (s: PuzzleState, id: string): Cell[] => s.board.flatMap((t, c) => (t && t.id === id ? [c] : []));

const gap = (s: PuzzleState, a: Cell, b: Cell) => Math.hypot(rowOf(s, a) - rowOf(s, b), colOf(s, a) - colOf(s, b));
const nearest = (s: PuzzleState, at: Cell, cells: Cell[], n: number) => cells.sort((x, y) => gap(s, at, x) - gap(s, at, y) || x - y).slice(0, n);

/** The cells an effect reaches from a spot. For `turn` these are the tiles that will change. */
function reach(s: PuzzleState, e: Effect, at: Cell): Cell[] {
  const full = s.board.flatMap((t, c) => (t ? [c] : []));
  switch (e.kind) {
    case 'plus': return plus(s, at);
    case 'area': return square(s, at, e.r);
    case 'row': case 'col': return line(s, at, e.kind, e.width);
    case 'cross': return [...new Set([...line(s, at, 'row', e.width), ...line(s, at, 'col', e.width)])];
    case 'tiles': return nearest(s, at, full.filter((c) => e.ids.includes(s.board[c]!.id)), e.max ?? 99);
    case 'sky': return full.filter((c) => rowOf(s, c) < e.rows);
    case 'ground': return full.filter((c) => rowOf(s, c) >= s.rows - e.rows);
    case 'copies': return allOf(s, s.board[at]?.id ?? '');
    case 'flow': {
      const w = e.width ?? 0, R = rowOf(s, at), C = colOf(s, at);
      return full.filter((c) => { const d = Math.abs(colOf(s, c) - C); return (d <= w && rowOf(s, c) >= R) || (!w && d === 1 && rowOf(s, c) === s.rows - 1); });
    }
    case 'peak': {
      const C = colOf(s, at), top = Math.min(rowOf(s, at), s.rows - (e.rows ?? 4));
      return full.filter((c) => { const i = rowOf(s, c) - top; return i >= 0 && i < (e.rows ?? s.rows) && Math.abs(colOf(s, c) - C) <= i; });
    }
    case 'rain': {
      const out = new Set<Cell>();
      for (let c = 0; c < s.cols; c++) {
        const rows = Array.from({ length: s.rows }, (_, r) => r);
        for (let d = 0; d < e.drops; d++) { const r = rows.splice(Math.floor(rand(s) * rows.length), 1)[0]; out.add(r * s.cols + c); if (r + 1 < s.rows) out.add((r + 1) * s.cols + c); }
      }
      return [...out].filter((c) => s.board[c]);
    }
    case 'turn': return nearest(s, at, full.filter((c) => c !== at && !s.board[c]!.sp && !e.to.includes(s.board[c]!.id)), e.n);
    case 'scatter': { const out: Cell[] = []; for (let i = 0; i < e.n && full.length; i++) out.push(full.splice(Math.floor(rand(s) * full.length), 1)[0]); return out; }
    default: return [];
  }
}

// ---------- reading the board ----------
/** Every set of three or more in a line, with crossing lines of one character joined into one group. */
export function findGroups(s: Pick<PuzzleState, 'board' | 'cols' | 'rows'>): Group[] {
  const { board, cols, rows } = s;
  const runs: { id: string; cells: Cell[]; dir: 'h' | 'v' }[] = [];
  const scan = (outer: number, inner: number, at: (o: number, i: number) => Cell, dir: 'h' | 'v') => {
    for (let o = 0; o < outer; o++) {
      let start = 0;
      for (let i = 1; i <= inner; i++) {
        const prev = board[at(o, start)], now = i < inner ? board[at(o, i)] : null;
        if (prev && now && prev.id === now.id && prev.id !== LANTERN) continue;
        if (prev && prev.id !== LANTERN && i - start >= 3) {
          const cells: Cell[] = [];
          for (let j = start; j < i; j++) cells.push(at(o, j));
          runs.push({ id: prev.id, cells, dir });
        }
        start = i;
      }
    }
  };
  scan(rows, cols, (r, c) => r * cols + c, 'h');
  scan(cols, rows, (c, r) => r * cols + c, 'v');
  const groups: Group[] = [];
  for (const run of runs) {
    const g: Group = { id: run.id, cells: [...run.cells], h: run.dir === 'h' ? run.cells.length : 0, v: run.dir === 'v' ? run.cells.length : 0 };
    for (let i = groups.length - 1; i >= 0; i--) {
      const o = groups[i];
      if (o.id !== g.id || !o.cells.some((c) => g.cells.includes(c))) continue;
      g.cells = [...new Set([...o.cells, ...g.cells])];
      g.h = Math.max(g.h, o.h); g.v = Math.max(g.v, o.v);
      groups.splice(i, 1);
    }
    groups.push(g);
  }
  return groups;
}

export function recipeFor(s: Pick<PuzzleState, 'recipes'>, a: string, b: string): Recipe | undefined {
  return s.recipes.find((r) => (r.parts[0] === a && r.parts[1] === b) || (r.parts[0] === b && r.parts[1] === a));
}

/** Cheap local test used for move lists: does `id` standing at `c` complete a line, when `skip` has moved away? */
function makesLine(s: PuzzleState, c: Cell, id: string, skip: Cell): boolean {
  if (id === LANTERN) return false;
  const R = rowOf(s, c), C = colOf(s, c);
  const same = (r: number, k: number) => {
    if (r < 0 || k < 0 || r >= s.rows || k >= s.cols) return false;
    const at = r * s.cols + k;
    return at !== skip && s.board[at]?.id === id;
  };
  const count = (dr: number, dc: number) => { let n = 0; while (same(R + dr * (n + 1), C + dc * (n + 1))) n++; return n; };
  return count(0, 1) + count(0, -1) >= 2 || count(1, 0) + count(-1, 0) >= 2;
}

/** What swapping these two would do. Joining a character always comes first, because it also takes any line it makes. */
export function classify(s: PuzzleState, a: Cell, b: Cell): MoveKind {
  const x = s.board[a], y = s.board[b];
  if (!x || !y || a === b || !adjacent(s, a, b)) return 'none';
  if (recipeFor(s, x.id, y.id)) return 'fuse';
  if (x.sp === 'lantern' || y.sp === 'lantern' || (x.sp && y.sp)) return 'special';
  if (x.id !== y.id && (makesLine(s, b, x.id, a) || makesLine(s, a, y.id, b))) return 'match';
  return 'none';
}
export function legalMoves(s: PuzzleState): (Move & { kind: Exclude<MoveKind, 'none'> })[] {
  const out: (Move & { kind: Exclude<MoveKind, 'none'> })[] = [];
  for (let c = 0; c < s.board.length; c++) {
    for (const b of [colOf(s, c) < s.cols - 1 ? c + 1 : -1, c + s.cols < s.board.length ? c + s.cols : -1]) {
      if (b < 0) continue;
      const kind = classify(s, c, b);
      if (kind !== 'none') out.push({ a: c, b, kind });
    }
  }
  return out;
}

// ---------- setting up ----------
/** Problems that would make a level unfair or impossible. Empty means good. */
export function levelProblems(level: Board, recipes: Recipe[]): string[] {
  const p: string[] = [], tiles = new Set(level.tiles);
  if (tiles.size !== level.tiles.length) p.push('a tile is listed twice');
  if (tiles.size < 3) p.push('needs at least 3 different tiles');
  if (level.size.cols < 4 || level.size.rows < 4) p.push('board is under 4 by 4');
  if (level.moves < 1) p.push('needs at least one move');
  if (!level.goals.length) p.push('has no goal');
  for (const f of level.fusions) {
    const r = recipes.find((x) => x.id === f);
    if (!r) p.push(`${f} has no two-part recipe`);
    else for (const part of r.parts) if (!tiles.has(part)) p.push(`${f} needs ${part}, which never falls`);
  }
  for (const g of level.goals) {
    if (g.count < 1) p.push('a goal asks for nothing');
    if (g.kind === 'collect' && g.id && !tiles.has(g.id)) p.push(`goal collects ${g.id}, which never falls`);
    if (g.kind === 'fuse' && g.id && !level.fusions.includes(g.id)) p.push(`goal fuses ${g.id}, which is not in fusions`);
    if (g.kind === 'fuse' && !level.fusions.length) p.push('goal asks for a fusion but there are none');
  }
  const veiled = (level.mist ?? []).filter(Boolean).length;
  if (level.mist && level.mist.length !== level.size.cols * level.size.rows) p.push('mist does not fit the board');
  if (level.mist?.some((x) => x !== 0 && x !== 1 && x !== 2)) p.push('mist is 0, 1 or 2');
  for (const g of level.goals) if (g.kind === 'mist' && g.count > veiled) p.push(`goal clears ${g.count} cells of the Blank, there are ${veiled}`);
  for (const h of level.helpers ?? []) {
    if (h === BIG) { if (!level.helpers!.some((x) => powers[x]?.big)) p.push('大 has nothing to make big'); continue; }
    const w = powers[h];
    if (!w) p.push(`${h} has no power`);
    else if (w.targets && !w.targets.some((x) => tiles.has(x))) p.push(`${h} has nothing to act on`);
    else if (w.does.kind === 'tiles' && !w.does.ids.some((x) => tiles.has(x))) p.push(`${h} has nothing to light`);
  }
  if ((level.helpers?.length ?? 0) > 3) p.push('more than three helpers');
  return p;
}

const fresh = (s: PuzzleState, id: string, sp?: Special): Tile => (sp ? { k: s.nextK++, id, sp } : { k: s.nextK++, id });

/** Fills the board with no line already made and at least one legal move. */
function deal(s: PuzzleState): void {
  for (let attempt = 0; attempt < 200; attempt++) {
    for (let c = 0; c < s.cols * s.rows; c++) {
      const C = colOf(s, c), at = (d: number) => s.board[c - d]?.id;
      const ok = s.tiles.filter((id) =>
        !(C >= 2 && at(1) === id && at(2) === id) && !(c >= 2 * s.cols && at(s.cols) === id && at(2 * s.cols) === id));
      s.board[c] = fresh(s, pick(s, ok));
    }
    if (legalMoves(s).length) return;
  }
  throw new Error(`No playable board for ${s.levelId}`);
}

/** Same tiles, new places: no line made, at least one legal move. Deals new tiles if that cannot be done. */
function reshuffle(s: PuzzleState): void {
  const tiles = s.board.filter((t): t is Tile => !!t);
  for (let attempt = 0; attempt < 60; attempt++) {
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(rand(s) * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    s.board = [...tiles];
    if (!findGroups(s).length && legalMoves(s).length) return;
  }
  deal(s);
}

export function createGame(level: Board, recipes: Recipe[], opts: { seed?: number } = {}): PuzzleState {
  const own = recipes.filter((r) => level.fusions.includes(r.id)).sort((x, y) => level.fusions.indexOf(x.id) - level.fusions.indexOf(y.id));
  const problems = levelProblems(level, own);
  if (problems.length) throw new Error(`Level ${level.id}: ${problems.join('; ')}`);
  const s: PuzzleState = {
    levelId: level.id, cols: level.size.cols, rows: level.size.rows, tiles: [...level.tiles],
    recipes: own.map((r) => ({ id: r.id, parts: [...r.parts] as [string, string] })),
    board: Array(level.size.cols * level.size.rows).fill(null),
    rng: (opts.seed ?? level.seed) | 0, nextK: 1, movesLeft: level.moves, movesUsed: 0, score: 0,
    goals: level.goals.map((g) => ({ ...g, have: 0 })), call: 0, fused: {}, collected: {},
    gear: [...(GEAR[level.world as WorldId] ?? GEAR.w1)], ink: 0,
    helpers: (level.helpers ?? []).map((id) => ({ id, awake: !level.fusions.includes(id) })), mist: [...(level.mist ?? [])],
    status: 'playing',
  };
  s.ink = s.helpers.length ? Math.min(s.gear[1], s.gear[0]) : 0;
  deal(s);
  s.call = nextCall(s, -1);
  return s;
}

// ---------- playing ----------
const goalsMet = (s: PuzzleState) => s.goals.every((g) => g.have >= g.count);
/** The next character to call: one that a goal still wants if there is one, otherwise simply the next in turn. */
function nextCall(s: PuzzleState, from: number): number {
  const n = s.recipes.length;
  if (!n) return 0;
  const order = s.recipes.map((_, i) => (from + 1 + i + n) % n);
  const wanted = (i: number) => s.goals.some((g) => g.kind === 'fuse' && g.have < g.count && (!g.id || g.id === s.recipes[i].id));
  return order.find(wanted) ?? order[0];
}

/** Adds cells set off by any special among the cleared ones, and reports each special once, in order. */
function setOff(s: PuzzleState, cells: Set<Cell>, spent: Set<number>, ev: PuzzleEvent[]): void {
  const queue = [...cells];
  while (queue.length) {
    const c = queue.shift()!, t = s.board[c];
    if (!t?.sp || spent.has(t.k)) continue;
    spent.add(t.k);
    let hit: Cell[], id = t.id;
    if (t.sp === 'lantern') { id = commonest(s); hit = [c, ...allOf(s, id)]; }
    else hit = t.sp === 'bloom' ? square(s, c, 1) : line(s, c, t.sp);
    ev.push({ type: 'special', sp: t.sp, at: c, cells: hit, id });
    for (const h of hit) if (s.board[h] && !cells.has(h)) { cells.add(h); queue.push(h); }
  }
}
function commonest(s: PuzzleState): string {
  let best = s.tiles[0], n = -1;
  for (const id of s.tiles) { const k = allOf(s, id).length; if (k > n) { best = id; n = k; } }
  return best;
}

function bump(s: PuzzleState, ev: PuzzleEvent[], amount: (g: GoalState) => number): void {
  s.goals.forEach((g, index) => {
    const add = amount(g);
    if (!add || g.have >= g.count) return;
    g.have = Math.min(g.count, g.have + add);
    ev.push({ type: 'goal', index, have: g.have, count: g.count, done: g.have >= g.count });
  });
}

function addScore(s: PuzzleState, points: number): void { s.score += points; }

/** Removes cells, sets off specials, places what the groups earned, and counts everything toward the goals. */
function clear(s: PuzzleState, start: Iterable<Cell>, groups: Group[], prefer: Cell[], chain: number, spent: Set<number>, ev: PuzzleEvent[], light = 1): void {
  const cells = new Set<Cell>([...start].filter((c) => s.board[c]));
  setOff(s, cells, spent, ev);
  const gone = [...cells].map((cell) => ({ cell, k: s.board[cell]!.k, id: s.board[cell]!.id }));
  const points = gone.length * 10 * chain;
  addScore(s, points);
  ev.push({ type: 'clear', tiles: gone, chain, points });
  for (const c of cells) s.board[c] = null;
  const veiled = [...cells].filter((c) => s.mist[c]);
  for (const c of veiled) s.mist[c] = Math.max(0, s.mist[c]! - light);
  if (veiled.length) ev.push({ type: 'mist', cells: veiled.map((cell) => ({ cell, left: s.mist[cell]! })) });
  const count: Record<string, number> = {};
  for (const t of gone) if (t.id !== LANTERN) { count[t.id] = (count[t.id] ?? 0) + 1; s.collected[t.id] = (s.collected[t.id] ?? 0) + 1; }
  for (const g of groups) {
    const sp: Special | null = Math.max(g.h, g.v) >= 5 ? 'lantern' : g.h && g.v ? 'bloom' : g.h === 4 ? 'row' : g.v === 4 ? 'col' : null;
    if (!sp) continue;
    const at = prefer.find((c) => g.cells.includes(c)) ?? g.cells[Math.floor(g.cells.length / 2)];
    if (s.board[at]) continue;
    const tile = fresh(s, sp === 'lantern' ? LANTERN : g.id, sp);
    s.board[at] = tile;
    ev.push({ type: 'make', cell: at, tile });
  }
  bump(s, ev, (g) => (g.kind === 'collect' ? (g.id ? count[g.id] ?? 0 : gone.length) : g.kind === 'mist' ? veiled.filter((c) => !s.mist[c]).length : 0));
}

function drop(s: PuzzleState, refill: boolean, ev: PuzzleEvent[]): void {
  const moves: { k: number; from: Cell; to: Cell }[] = [], spawned: { tile: Tile; to: Cell; drop: number }[] = [];
  for (let x = 0; x < s.cols; x++) {
    let floor = s.rows - 1;
    for (let y = s.rows - 1; y >= 0; y--) {
      const from = y * s.cols + x, t = s.board[from];
      if (!t) continue;
      const to = floor-- * s.cols + x;
      if (to !== from) { s.board[to] = t; s.board[from] = null; moves.push({ k: t.k, from, to }); }
    }
    if (!refill) continue;
    const gap = floor + 1;
    for (let y = floor; y >= 0; y--) {
      const tile = fresh(s, pick(s, s.tiles)), to = y * s.cols + x;
      s.board[to] = tile;
      spawned.push({ tile, to, drop: gap });
    }
  }
  if (moves.length) ev.push({ type: 'fall', moves });
  if (spawned.length) ev.push({ type: 'spawn', tiles: spawned });
}

function settle(s: PuzzleState, refill: boolean, ev: PuzzleEvent[], spent: Set<number>): void {
  drop(s, refill, ev);
  for (let chain = 2; chain < 60; chain++) {
    const groups = findGroups(s);
    if (!groups.length) return;
    ev.push({ type: 'match', groups, chain });
    clear(s, groups.flatMap((g) => g.cells), groups, [], chain, spent, ev);
    drop(s, refill, ev);
  }
  // Sixty cascades in one move is not reachable in practice. Stop cleanly with a fresh deal rather than run on.
  if (refill && findGroups(s).length) { deal(s); ev.push({ type: 'reshuffle', board: [...s.board] }); }
}

const copy = (s: PuzzleState): PuzzleState => ({
  ...s, board: [...s.board], goals: s.goals.map((g) => ({ ...g })), fused: { ...s.fused }, collected: { ...s.collected },
  helpers: s.helpers.map((h) => ({ ...h })), mist: [...s.mist],
});

/** Lets a character act out its meaning at a spot: what it clears goes at once, what it changes stays and may fall into lines. */
function unleash(s: PuzzleState, id: string, effects: Effect[], strong: boolean, at: Cell, base: Cell[], groups: Group[], prefer: Cell[], spent: Set<number>, ev: PuzzleEvent[]): void {
  const hit = [...base], turned: { cell: Cell; tile: Tile }[] = [];
  let mix = false;
  for (const e of effects) {
    const cells = reach(s, e, at);
    ev.push({ type: 'power', id, at, effect: e, cells, strong });
    if (e.kind === 'turn') cells.forEach((cell, i) => turned.push({ cell, tile: { k: s.board[cell]!.k, id: e.to[i % e.to.length] } }));
    else if (e.kind === 'mix') mix = true;
    else hit.push(...cells);
  }
  if (groups.length) ev.push({ type: 'match', groups, chain: 1 });
  clear(s, [...hit, ...groups.flatMap((g) => g.cells)], groups, prefer, 1, spent, ev);
  const left = turned.filter((t) => s.board[t.cell]?.k === t.tile.k);
  for (const t of left) s.board[t.cell] = t.tile;
  if (left.length) ev.push({ type: 'turn', tiles: left });
  if (mix) {
    const cells = s.board.flatMap((t, c) => (t ? [c] : [])), tiles = cells.map((c) => s.board[c]);
    for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
    cells.forEach((c, i) => { s.board[c] = tiles[i]; });
    ev.push({ type: 'reshuffle', board: [...s.board] });
  }
}
function wrapUp(s: PuzzleState, refill: boolean, ev: PuzzleEvent[]): Applied {
  bump(s, ev, (g) => (g.kind === 'score' ? s.score - g.have : 0));
  if (goalsMet(s)) s.status = 'won';
  else if (s.movesLeft <= 0 && !canCast(s)) s.status = 'lost';
  if (s.status !== 'playing') ev.push({ type: 'end', status: s.status, movesLeft: s.movesLeft });
  else if (refill && !legalMoves(s).length) { reshuffle(s); ev.push({ type: 'reshuffle', board: [...s.board] }); }
  return { state: s, events: ev };
}
/** Ink comes from what the learner brings about by swapping: 1 a group, 3 a fusion, 5 when it was calling, a brushful when a helper wakes. */
function earn(s: PuzzleState, ev: PuzzleEvent[]): void {
  if (!s.helpers.length) return;
  let n = 0;
  for (const e of ev) if (e.type === 'match') n += e.groups.length; else if (e.type === 'fuse') n += e.called ? 5 : 3; else if (e.type === 'wake') n += BRUSHFUL;
  const was = s.ink;
  s.ink = Math.min(s.gear[0], s.ink + n);
  if (s.ink > was) ev.push({ type: 'ink', have: s.ink, gained: s.ink - was });
}
/** A preview must not foretell chance, so it draws from another stream. */
const blind = (s: PuzzleState, refill: boolean) => { if (!refill) s.rng = (s.rng ^ 0x5bd1e995) | 0; };

function play(prev: PuzzleState, move: Move, refill: boolean): Applied {
  const { a, b } = move, kind = prev.status === 'playing' && prev.movesLeft > 0 ? classify(prev, a, b) : 'none';
  const A = prev.board[a], B = prev.board[b];
  const swap: PuzzleEvent = { type: 'swap', a, b, ka: A?.k ?? 0, kb: B?.k ?? 0, ok: kind !== 'none', kind };
  if (kind === 'none' || !A || !B) return { state: prev, events: [swap] };
  const s = copy(prev), ev: PuzzleEvent[] = [swap], spent = new Set<number>();
  blind(s, refill);
  s.movesLeft--; s.movesUsed++;
  s.board[a] = B; s.board[b] = A;

  if (kind === 'fuse') {
    const r = recipeFor(s, A.id, B.id)!, groups = findGroups(s), called = s.recipes[s.call]?.id === r.id;
    ev.push({ type: 'fuse', id: r.id, parts: r.parts, at: b, from: a, called, withMatch: groups.length > 0 });
    s.fused[r.id] = (s.fused[r.id] ?? 0) + 1;
    addScore(s, called ? 150 : 80);
    bump(s, ev, (g) => (g.kind === 'fuse' && (!g.id || g.id === r.id) ? 1 : 0));
    const helper = s.helpers.find((h) => h.id === r.id);
    if (helper && !helper.awake) { helper.awake = true; ev.push({ type: 'wake', id: r.id }); }
    unleash(s, r.id, [called ? BIG_BURST : SMALL_BURST], called, b, [a, b], groups, [b, a], spent, ev);
    if (called) { const next = nextCall(s, s.call); if (next !== s.call) { s.call = next; ev.push({ type: 'call', index: next }); } }
  } else if (kind === 'special') {
    const sp = [A.sp, B.sp].filter(Boolean) as Special[];
    const other = A.sp === 'lantern' ? B : A;
    let hit: Cell[];
    if (sp.length === 2) {
      const has = (x: Special) => sp.includes(x);
      if (sp[0] === 'lantern' && sp[1] === 'lantern') hit = s.board.map((_, c) => c);
      else if (has('lantern')) {
        // The lantern lends the other tile's power to every copy of its character.
        const all = allOf(s, other.id);
        all.forEach((c, i) => { const t = s.board[c]!; if (!t.sp) s.board[c] = { ...t, sp: other.sp === 'bloom' ? 'bloom' : i % 2 ? 'row' : 'col' }; });
        hit = [a, b, ...all];
      } else if (sp[0] === 'bloom' && sp[1] === 'bloom') hit = square(s, b, 2);
      else if (has('bloom')) hit = [...line(s, b, 'row', 1), ...line(s, b, 'col', 1)];
      else hit = [...line(s, b, 'row'), ...line(s, b, 'col')];
      // These two are used up by the combo itself.
      spent.add(A.k); spent.add(B.k);
      ev.push({ type: 'combo', kinds: [sp[0], sp[1]], at: b, cells: hit });
    } else {
      const lantern = A.sp === 'lantern' ? A : B, at = lantern === A ? b : a;
      spent.add(lantern.k);
      hit = [at, ...allOf(s, other.id)];
      ev.push({ type: 'special', sp: 'lantern', at, cells: hit, id: other.id });
    }
    clear(s, [a, b, ...hit], [], [b, a], 1, spent, ev);
  } else {
    const groups = findGroups(s);
    ev.push({ type: 'match', groups, chain: 1 });
    clear(s, groups.flatMap((g) => g.cells), groups, [b, a], 1, spent, ev);
  }
  settle(s, refill, ev, spent);
  earn(s, ev);
  return wrapUp(s, refill, ev);
}

/** Plays one move. An illegal swap returns the same state and a single `swap` event with ok: false; it costs nothing. */
export const apply = (state: PuzzleState, move: Move): Applied => play(state, move, true);
/** What a move does before any new tile falls. Used for hints and simulated players, so neither can see the future. */
export const preview = (state: PuzzleState, move: Move): Applied => play(state, move, false);

/** Why this cast cannot be made, or null. A refused cast costs nothing. */
export function castProblem(s: PuzzleState, c: Cast): CastProblem | null {
  const p = powers[c.id], awake = (id: string) => s.helpers.some((h) => h.id === id && h.awake);
  if (s.status !== 'playing') return 'over';
  if (!p || !awake(c.id)) return 'asleep';
  if (c.big && (!p.big || !awake(BIG) || s.gear[0] < 2 * BRUSHFUL)) return 'big';
  if (s.ink < BRUSHFUL * (c.big ? 2 : 1)) return 'ink';
  const t = c.at === null ? null : s.board[c.at];
  if (p.aim !== 'none' && !t) return 'target';
  if (p.aim === 'kind' && (t!.id === LANTERN || (p.targets && !p.targets.includes(t!.id)))) return 'target';
  if (p.does.kind === 'tiles' && !p.does.ids.some((id) => allOf(s, id).length)) return 'target';
  return null;
}
/** Every cast worth considering: one per spot, or one per kind of tile. */
export function legalCasts(s: PuzzleState, written: Cast['written'] = 'skipped'): Cast[] {
  const out: Cast[] = [];
  for (const h of s.helpers) {
    const p = powers[h.id];
    if (!p || !h.awake || s.ink < BRUSHFUL) continue;
    const spots: (Cell | null)[] = p.aim === 'none' ? [null] : p.aim === 'cell' ? s.board.map((_, c) => c) : s.tiles.flatMap((id) => allOf(s, id).slice(0, 1));
    for (const at of spots) for (const big of [false, true]) { const c = { id: h.id, at, big, written }; if (!castProblem(s, c)) out.push(c); }
  }
  return out;
}
const canCast = (s: PuzzleState) => legalCasts({ ...s, status: 'playing' }).length > 0;
/** The tiles a cast will reach, to show while aiming. Rain answers with nothing: nobody can aim it. */
export function aimed(s: PuzzleState, id: string, at: Cell, big: boolean): Cell[] {
  const p = powers[id], e = (big && p?.big) || p?.does;
  return !e || e.kind === 'rain' ? [] : reach(s, e, at);
}
/** Casts a character. It costs ink, never a move, and its own clears give no ink back. Writing it from memory returns a little. */
export function cast(state: PuzzleState, c: Cast, refill = true): Applied {
  if (castProblem(state, c)) return { state, events: [] };
  const s = copy(state), ev: PuzzleEvent[] = [], spent = new Set<number>(), p = powers[c.id], e = (c.big && p.big) || p.does;
  blind(s, refill);
  s.ink -= BRUSHFUL * (c.big ? 2 : 1);
  ev.push({ type: 'ink', have: s.ink, gained: 0 });
  const middle = Math.floor(s.rows / 2) * s.cols + Math.floor(s.cols / 2), cells = reach(s, e, c.at ?? middle);
  ev.push({ type: 'cast', id: c.id, big: c.big, at: c.at, cells });
  clear(s, cells, [], [], 1, spent, ev, p.bright ? 2 : 1);
  settle(s, refill, ev, spent);
  if (c.written === 'memory') { const was = s.ink; s.ink = Math.min(s.gear[0], was + s.gear[2]); ev.push({ type: 'ink', have: s.ink, gained: s.ink - was }); }
  return wrapUp(s, refill, ev);
}
/** Runs any effect at a spot, for free. Guardians and tests use it. */
export function unfold(state: PuzzleState, id: string, effects: Effect[], at: Cell): Applied {
  const s = copy(state), ev: PuzzleEvent[] = [], spent = new Set<number>();
  unleash(s, id, effects, true, at, [], [], [], spent, ev);
  settle(s, true, ev, spent);
  return wrapUp(s, true, ev);
}

/** Free extra moves after repeated losses. */
export function addMoves(state: PuzzleState, n: number): Applied {
  const s = copy(state), ev: PuzzleEvent[] = [];
  s.movesLeft += n;
  if (s.status === 'lost') s.status = 'playing';
  if (!legalMoves(s).length) { reshuffle(s); ev.push({ type: 'reshuffle', board: [...s.board] }); }
  return { state: s, events: ev };
}

/** The last flourish after a win: spare moves become brush strokes that all go off. Changes only the score. */
export function finale(state: PuzzleState): Applied {
  const s = copy(state), ev: PuzzleEvent[] = [];
  const n = Math.min(s.movesLeft, 8);
  if (s.status !== 'won' || n <= 0) return { state, events: ev };
  const open = s.board.flatMap((t, c) => (t && !t.sp ? [c] : [])), cells: Cell[] = [];
  for (let i = 0; i < n && open.length; i++) cells.push(open.splice(Math.floor(rand(s) * open.length), 1)[0]);
  cells.forEach((c, i) => { s.board[c] = { ...s.board[c]!, sp: i % 2 ? 'row' : 'col' }; });
  s.movesLeft = 0;
  ev.push({ type: 'finale', cells });
  const spent = new Set<number>();
  clear(s, cells, [], [], 2, spent, ev);
  settle(s, true, ev, spent);
  return { state: s, events: ev.filter((e) => e.type !== 'goal') };
}

/** Stars come from moves to spare. Three ask for about a third, which someone who knows the characters gets on roughly two games in three. */
export function starsFor(s: PuzzleState, movesLeft = s.movesLeft): 0 | 1 | 2 | 3 {
  if (s.status !== 'won') return 0;
  const share = movesLeft / Math.max(1, movesLeft + s.movesUsed);
  return share >= 0.35 ? 3 : share >= 0.12 ? 2 : 1;
}
