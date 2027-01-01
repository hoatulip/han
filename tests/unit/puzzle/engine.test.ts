import { describe, expect, it } from 'vitest';
import { addMoves, aimed, apply, cast, castProblem, classify, createGame, finale, findGroups, LANTERN, legalCasts, legalMoves, levelProblems, preview, starsFor, unfold, type Board, type Effect, type PuzzleEvent, type PuzzleState, type Tile } from '@/puzzle/engine';
import { bestMove } from '@/puzzle/players';
import { boardOf, levels, recipes } from './fixtures';

const ofType = <T extends PuzzleEvent['type']>(ev: PuzzleEvent[], type: T) => ev.filter((e): e is Extract<PuzzleEvent, { type: T }> => e.type === type);
const rnd = (seed: number) => () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;

/** Replays the events on a copy of the board: what the screen draws must end up equal to the state. */
function replay(before: PuzzleState, events: PuzzleEvent[]): (Tile | null)[] {
  let b = [...before.board];
  const at = (k: number) => b.findIndex((t) => t?.k === k);
  for (const e of events) {
    if (e.type === 'swap' && e.ok) [b[e.a], b[e.b]] = [b[e.b], b[e.a]];
    else if (e.type === 'clear') for (const t of e.tiles) { expect(b[t.cell]?.k).toBe(t.k); b[t.cell] = null; }
    else if (e.type === 'turn') for (const t of e.tiles) { expect(b[t.cell]?.k).toBe(t.tile.k); b[t.cell] = t.tile; }
    else if (e.type === 'make') { expect(b[e.cell]).toBeNull(); b[e.cell] = e.tile; }
    else if (e.type === 'fall') { const from = e.moves.map((m) => [m, b[at(m.k)]] as const); for (const [m] of from) b[m.from] = null; for (const [m, t] of from) b[m.to] = t; }
    else if (e.type === 'spawn') for (const t of e.tiles) { expect(b[t.to]).toBeNull(); b[t.to] = t.tile; }
    else if (e.type === 'reshuffle') b = [...e.board];
  }
  return b;
}
const plain = (b: (Tile | null)[]) => b.map((t) => (t ? `${t.k}${t.id}` : '-'));

function invariants(s: PuzzleState) {
  expect(s.board.every(Boolean)).toBe(true);
  expect(new Set(s.board.map((t) => t!.k)).size).toBe(s.board.length);
  expect(s.board.every((t) => t!.id === LANTERN ? t!.sp === 'lantern' : s.tiles.includes(t!.id))).toBe(true);
  expect(findGroups(s)).toEqual([]);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  if (s.status === 'playing') { expect(legalMoves(s).length).toBeGreaterThan(0); expect(s.movesLeft).toBeGreaterThan(0); }
}

describe('dealing', () => {
  it('never starts with a line made, and always with a legal move', () => {
    for (const l of levels) for (let seed = 0; seed < 400; seed++) invariants(createGame(l, recipes, { seed }));
  });
  it('is the same for the same seed and different for another', () => {
    const [a, b, c] = [1, 1, 2].map((seed) => createGame(levels[2], recipes, { seed }));
    expect(a).toEqual(b);
    expect(a.board).not.toEqual(c.board);
  });
  it('refuses a level that cannot be finished', () => {
    const bad = { ...levels[0], goals: [{ kind: 'collect' as const, id: '木', count: 3 }], fusions: ['明', '好'] };
    expect(levelProblems(bad, recipes)).toHaveLength(3);
    expect(() => createGame(bad, recipes)).toThrow(/木/);
    for (const l of levels) expect(levelProblems(l, recipes)).toEqual([]);
  });
});

describe('moves', () => {
  const quiet = ['日山月水', '山水山木', '水木水山', '木山木日'];
  it('bounces a useless swap and charges nothing', () => {
    const s = boardOf(quiet), r = apply(s, { a: 0, b: 1 });
    expect(r.state).toBe(s);
    expect(r.events).toEqual([{ type: 'swap', a: 0, b: 1, ka: 1000, kb: 1001, ok: false, kind: 'none' }]);
    expect(classify(s, 0, 2)).toBe('none'); // not next to each other
  });
  it('clears a line of three and counts it', () => {
    const s = boardOf(['日日山日', '山水日水', '水木水山', '木山木日'], {}, { goals: [{ kind: 'collect', id: '日', count: 9 }], fusions: [] });
    const r = apply(s, { a: 2, b: 6 });
    expect(ofType(r.events, 'match')[0].groups[0]).toMatchObject({ id: '日', h: 4 });
    expect(r.state.goals[0].have).toBeGreaterThanOrEqual(4);
    expect(r.state.movesLeft).toBe(s.movesLeft - 1);
    expect(ofType(r.events, 'make')[0].tile).toMatchObject({ id: '日', sp: 'row' });
    expect(ofType(r.events, 'make')[0].cell).toBe(2); // where the finger put it
  });
  it('five in a line leaves a lantern, and an L leaves a bloom', () => {
    const five = boardOf(['日日山日日', '山水日水山', '水木水山木', '木山木水日'], {}, { fusions: [] });
    expect(ofType(apply(five, { a: 2, b: 7 }).events, 'make')[0].tile).toMatchObject({ id: LANTERN, sp: 'lantern' });
    const bend = boardOf(['山水日木', '水木日山', '日日木日', '木山水木'], {}, { fusions: [] });
    expect(ofType(apply(bend, { a: 11, b: 10 }).events, 'make')[0].tile).toMatchObject({ id: '日', sp: 'bloom' });
  });
});

describe('fusion', () => {
  it('works in either order and in any direction', () => {
    const s = boardOf(['木日山木', '水月水山', '山水木水', '水山水木']);
    for (const m of [{ a: 1, b: 5 }, { a: 5, b: 1 }]) {
      const r = apply(s, m);
      expect(ofType(r.events, 'fuse')[0]).toMatchObject({ id: '明', at: m.b, from: m.a, withMatch: false });
      expect(r.state.fused).toEqual({ 明: 1 });
    }
  });
  it('a swap that makes both a character and a line gives both', () => {
    const s = boardOf(['日日月山', '水山日水', '山水木木', '水山水山'], {}, { goals: [{ kind: 'fuse', id: '明', count: 5 }, { kind: 'collect', id: '日', count: 50 }] });
    const r = apply(s, { a: 2, b: 6 });
    expect(classify(s, 2, 6)).toBe('fuse');
    expect(ofType(r.events, 'fuse')[0]).toMatchObject({ id: '明', withMatch: true });
    expect(ofType(r.events, 'match')[0].groups[0].id).toBe('日');
    const first = ofType(r.events, 'clear')[0].tiles.map((t) => t.cell);
    expect(first).toEqual(expect.arrayContaining([0, 1, 2, 6]));
  });
  it('two trees side by side join when swapped; three trees in a line still match', () => {
    const s = boardOf(['木木山木', '水山木水', '山水山水', '水山水山']);
    expect(classify(s, 0, 1)).toBe('fuse');
    expect(ofType(apply(s, { a: 0, b: 1 }).events, 'fuse')[0].id).toBe('林');
    expect(classify(s, 2, 6)).toBe('match');
    const r = apply(s, { a: 2, b: 6 });
    expect(ofType(r.events, 'fuse')).toHaveLength(0);
    expect(ofType(r.events, 'match')[0].groups[0]).toMatchObject({ id: '木', h: 4 });
  });
  it('identical tiles with no such character cannot be swapped', () => {
    const s = boardOf(['山山木日', '水日水山', '木水山水', '水山水木']);
    expect(classify(s, 0, 1)).toBe('none');
  });
  it('the calling character makes the big burst, another the small one', () => {
    const s = boardOf(['山日水木山', '水月木木水', '木山水山木', '山水山水山', '水木山木水'], {}, { goals: [{ kind: 'fuse', id: '明', count: 9 }, { kind: 'fuse', id: '林', count: 9 }], fusions: ['明', '林'] });
    expect(s.recipes[s.call].id).toBe('明');
    const big = apply(s, { a: 1, b: 6 }), small = apply({ ...s, call: 1 }, { a: 1, b: 6 });
    expect(ofType(big.events, 'clear')[0].tiles).toHaveLength(9);
    expect(ofType(small.events, 'clear')[0].tiles).toHaveLength(5);
    expect(big.state.recipes[big.state.call].id).toBe('林'); // the call moves on
    expect(ofType(small.events, 'call')).toHaveLength(0);
  });
  it('sets off a stroke carried by one of its parts', () => {
    const s = boardOf(['山日水木山', '水月木山水', '木山水山木', '山水山水山', '水木山木水'], { 1: 'col' });
    const r = apply(s, { a: 1, b: 6 });
    expect(ofType(r.events, 'special')[0]).toMatchObject({ sp: 'col', at: 6 });
    expect(ofType(r.events, 'clear')[0].tiles.map((t) => t.cell)).toEqual(expect.arrayContaining([1, 6, 11, 16, 21]));
  });
});

describe('specials', () => {
  const rows = ['山日水木山', '水木月山水', '木山水山木', '山水山水山', '水木山木水'];
  it('two strokes make a cross', () => {
    const r = apply(boardOf(rows, { 11: 'row', 12: 'row' }), { a: 11, b: 12 });
    expect(ofType(r.events, 'clear')[0].tiles).toHaveLength(9);
  });
  it('a lantern clears every copy of its neighbour', () => {
    const s = boardOf(rows, { 12: 'lantern' });
    s.board[12] = { k: 9999, id: LANTERN, sp: 'lantern' };
    const r = apply(s, { a: 12, b: 11 });
    expect(r.state.movesLeft).toBe(s.movesLeft - 1);
    expect(ofType(r.events, 'clear')[0].tiles.filter((t) => t.id === '山')).toHaveLength(s.board.filter((t) => t?.id === '山').length);
  });
  it('two lanterns clear the board', () => {
    const s = boardOf(rows);
    s.board[12] = { k: 9998, id: LANTERN, sp: 'lantern' }; s.board[11] = { k: 9999, id: LANTERN, sp: 'lantern' };
    expect(ofType(apply(s, { a: 12, b: 11 }).events, 'clear')[0].tiles).toHaveLength(25);
  });
});

const rows = ['山日水木山', '水木月山水', '木山水山木', '山水山水山', '水木山木水'];
describe('effects', () => {
  const s = boardOf(rows), cells = (e: Effect, at = 12) => ofType(unfold(s, '火', [e], at).events, 'power')[0].cells.length;
  it('reach what they say', () => {
    expect(([{ kind: 'plus' }, { kind: 'area', r: 1 }, { kind: 'row' }, { kind: 'col', width: 1 }, { kind: 'cross' }, { kind: 'tiles', ids: ['日', '月'] }, { kind: 'tiles', ids: ['山'], max: 3 },
      { kind: 'scatter', n: 6 }, { kind: 'sky', rows: 2 }, { kind: 'ground', rows: 1 }, { kind: 'turn', to: ['日'], n: 4 }, { kind: 'mix' }] as Effect[]).map((e) => cells(e)))
      .toEqual([5, 9, 5, 15, 9, 2, 3, 6, 10, 5, 4, 0]);
  });
  it('leave a sound board that the events redraw', () => {
    for (const e of [{ kind: 'mix' }, { kind: 'scatter', n: 9 }, { kind: 'turn', to: ['日', '月'], n: 8 }, { kind: 'sky', rows: 3 }] as Effect[]) for (let seed = 0; seed < 50; seed++) {
      const g = { ...s, rng: seed }, r = unfold(g, '火', [e], seed % 25);
      expect(r.state.movesLeft).toBe(g.movesLeft);
      invariants(r.state);
      expect(plain(replay(g, r.events))).toEqual(plain(r.state.board));
    }
  });
});

describe('casting', () => {
  const ready = (helpers: string[], over: Partial<PuzzleState> = {}, r = rows, lv: Partial<Board> = {}) => {
    const s = boardOf(r, {}, { world: 'w5', ...lv });
    return { ...s, ink: 20, helpers: helpers.map((id) => ({ id, awake: true })), ...over };
  };
  const C = (id: string, at: number | null, big = false, written: 'memory' | 'skipped' = 'skipped') => ({ id, at, big, written });
  // The table in docs/PUZZLE.md on a 5 by 5 board. Cells are row * 5 + column.
  it.each([
    ['水 from the middle', '水', 7, false, [7, 12, 17, 21, 22, 23]], ['水 in a corner', '水', 20, false, [20, 21]], ['水 at the right edge', '水', 4, false, [4, 9, 14, 19, 23, 24]],
    ['大水', '水', 12, true, [11, 12, 13, 16, 17, 18, 21, 22, 23]], ['大水 at the edge', '水', 15, true, [15, 16, 20, 21]],
    ['火', '火', 12, false, [10, 11, 12, 13, 14]], ['大火', '火', 12, true, [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]], ['大火 on the top row', '火', 2, true, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
    ['山', '山', 2, false, [2, 6, 7, 8, 10, 11, 12, 13, 14]], ['山 low down starts higher', '山', 22, false, [12, 16, 17, 18, 20, 21, 22, 23, 24]], ['山 in a corner', '山', 0, false, [0, 5, 6, 10, 11, 12]],
    ['大山', '山', 2, true, [2, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]],
    ['明', '明', null, false, [1, 7]], ['去', '去', 3, false, [3, 6, 10, 14, 21, 23]], ['雪', '雪', null, false, [15, 16, 17, 18, 19, 20, 21, 22, 23, 24]],
  ] as [string, string, number | null, boolean, number[]][])('%s', (_, id, at, big, want) => {
    const s = ready([id, '大']), r = cast(s, C(id, at, big));
    expect([...ofType(r.events, 'cast')[0].cells].sort((a, b) => a - b)).toEqual(want);
    if (at !== null) expect([...aimed(s, id, at, big)].sort((a, b) => a - b)).toEqual(want);
    expect(r.state.movesLeft).toBe(s.movesLeft);
    expect(r.state.ink).toBe(big ? 0 : 10);
    expect(plain(replay(s, r.events))).toEqual(plain(r.state.board));
    invariants(r.state);
  });
  it('rain lands in every column, and it differs by seed', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const r = cast({ ...ready(['雨', '大']), rng: seed }, C('雨', null, seed % 2 === 1)), c = ofType(r.events, 'cast')[0].cells;
      expect(new Set(c.map((x) => x % 5)).size).toBe(5);
      seen.add(c.join());
    }
    expect(seen.size).toBeGreaterThan(20);
  });
  it('吃 takes food and 喝 takes drinks', () => {
    const s = ready(['吃', '喝'], {}, ['鱼茶水木鱼', '水木鱼山水', '木山水山木', '山水山水山', '水木山茶水']);
    expect(ofType(cast(s, C('吃', 0)).events, 'cast')[0].cells).toEqual([0, 4, 7]);
    expect(ofType(cast(s, C('喝', 1)).events, 'cast')[0].cells).toEqual([1, 23]);
    expect(castProblem(s, C('吃', 1))).toBe('target');
    expect(castProblem(s, C('喝', 0))).toBe('target');
  });
  it('refuses for a reason, and a refusal costs nothing', () => {
    const s = ready(['火', '明'], { ink: 9 });
    expect(castProblem(s, C('火', 3))).toBe('ink');
    expect(castProblem({ ...s, ink: 20 }, C('火', 3, true))).toBe('big');
    expect(castProblem({ ...s, ink: 20 }, C('水', 3))).toBe('asleep');
    expect(castProblem({ ...s, ink: 20 }, C('火', null))).toBe('target');
    expect(castProblem({ ...s, ink: 20, status: 'won' }, C('火', 3))).toBe('over');
    expect(cast(s, C('火', 3))).toEqual({ state: s, events: [] });
  });
  it('earns ink from groups and fusions, and wakes a helper with a full brush', () => {
    const lv = { world: 'w2' as const, goals: [{ kind: 'score' as const, count: 1e9 }] }, s = { ...boardOf(['木日山木', '水月水山', '山水木水', '水山水木'], {}, lv), helpers: [{ id: '明', awake: false }], ink: 0 };
    const r = apply(s, { a: 1, b: 5 }), groups = ofType(r.events, 'match').reduce((n, e) => n + e.groups.length, 0);
    expect(r.state.helpers).toEqual([{ id: '明', awake: true }]);
    expect(s.helpers[0].awake).toBe(false);
    expect(r.state.ink).toBe(Math.min(20, 5 + 10 + groups));
  });
  it('gives ink back for writing from memory, and never holds more than the gear', () => {
    const s = ready(['火'], { ink: 10 });
    expect(cast(s, C('火', 3, false, 'memory')).state.ink).toBe(5);
    expect(createGame({ ...levels[0], world: 'w4', helpers: ['水'] } as Board, recipes).ink).toBe(5);
  });
  it('waits for the last brushful before it calls a game lost', () => {
    const lv = { ...levels[1], moves: 1, goals: [{ kind: 'collect' as const, id: '水', count: 99 }], helpers: ['水'], fusions: [] } as Board;
    let s = { ...createGame(lv, recipes), ink: 10 };
    s = apply(s, legalMoves(s)[0]).state;
    expect(s).toMatchObject({ status: 'playing', movesLeft: 0 });
    expect(ofType(apply(s, legalMoves(s)[0]).events, 'swap')[0].ok).toBe(false);
    expect(cast(s, C('水', 2)).state.status).toBe('lost');
  });
  it('keeps every invariant over thousands of casts, and games always end', () => {
    const lv = { ...levels[2], world: 'w5', tiles: [...'日月木山水鱼'], fusions: ['明', '林'], goals: [{ kind: 'score', count: 1e9 }], moves: 15 } as Board;
    let casts = 0;
    for (const helpers of [['明', '水', '大'], ['火', '山', '大'], ['吃', '喝', '去'], ['雨', '雪', '大']]) for (let seed = 1; seed <= 250; seed++) {
      const r = rnd(seed * 77);
      let s = createGame({ ...lv, helpers }, recipes, { seed });
      while (s.status === 'playing') {
        const options = legalCasts(s, seed % 2 ? 'memory' : 'skipped'), swaps = legalMoves(s), magic = options.length > 0 && (r() < 0.5 || s.movesLeft === 0);
        const done = magic ? cast(s, options[Math.floor(r() * options.length)]) : apply(s, swaps[Math.floor(r() * swaps.length)]);
        casts += magic ? 1 : 0;
        if (plain(replay(s, done.events)).join() !== plain(done.state.board).join()) throw new Error(`events differ: ${helpers.join('')} seed ${seed}`);
        if (findGroups(done.state).length || done.state.board.some((t) => !t) || done.state.ink < 0 || done.state.ink > done.state.gear[0]) throw new Error('bad state');
        s = done.state;
      }
      expect(s.status).toBe('lost');
    }
    expect(casts).toBeGreaterThan(2000);
  }, 60000);
});

describe('dead boards', () => {
  it('reshuffles the same way every time', () => {
    // One useful swap, which leaves a board where a refill may or may not help: run many seeds until reshuffles appear.
    const lv = { ...levels[4], tiles: [...'日月木山水口'], size: { cols: 4, rows: 4 }, goals: [{ kind: 'score' as const, count: 1e9 }], moves: 400 };
    let seen = 0;
    for (let seed = 0; seed < 12; seed++) {
      let a = createGame(lv, recipes, { seed }), b = createGame(lv, recipes, { seed });
      while (a.status === 'playing') {
        const m = legalMoves(a)[0], ra = apply(a, m), rb = apply(b, m);
        expect(ra).toEqual(rb);
        seen += ofType(ra.events, 'reshuffle').length;
        invariants(ra.state);
        a = ra.state; b = rb.state;
      }
    }
    expect(seen).toBeGreaterThan(10);
  });
});

describe('thousands of random games', () => {
  it('keeps every invariant, and the events redraw the board exactly', () => {
    let moves = 0;
    for (const l of levels) for (let seed = 1; seed <= 400; seed++) {
      const r = rnd(seed * 31 + l.moves);
      let s = createGame(l, recipes, { seed });
      for (let step = 0; s.status === 'playing'; step++) {
        const list = legalMoves(s), m = list[Math.floor(r() * list.length)], frozen = step === 0 ? JSON.stringify(s) : '';
        const way = r() < 0.5 ? m : { a: m.b, b: m.a }, done = apply(s, way);
        if (step === 0) expect(JSON.stringify(s)).toBe(frozen); // the old state is untouched
        moves++;
        if (plain(replay(s, done.events)).join() !== plain(done.state.board).join()) throw new Error(`events differ: ${l.id} seed ${seed}`);
        if (done.state.movesLeft !== s.movesLeft - 1 || done.state.score <= s.score) throw new Error('moves or score wrong');
        if (findGroups(done.state).length || done.state.board.some((t) => !t) || (done.state.status === 'playing' && !legalMoves(done.state).length)) throw new Error(`bad board: ${l.id} seed ${seed}`);
        done.state.goals.forEach((g, i) => { if (g.have < s.goals[i].have || g.have > g.count) throw new Error('goal went wrong'); });
        s = done.state;
      }
      invariants(s);
      if ((s.status === 'won') !== s.goals.every((g) => g.have >= g.count)) throw new Error('wrong ending');
    }
    expect(moves).toBeGreaterThan(15000);
  }, 60000);
  it('every fixture level can be won', () => {
    for (const l of levels) {
      const won = Array.from({ length: 10 }, (_, seed) => {
        let s = createGame(l, recipes, { seed });
        while (s.status === 'playing') s = apply(s, bestMove(s)!).state;
        return s.status;
      });
      expect(won).toContain('won');
    }
  });
});

describe('around the edges of a game', () => {
  const play = (l = levels[0], seed = 3) => { let s = createGame(l, recipes, { seed }); while (s.status === 'playing') s = apply(s, bestMove(s)!).state; return s; };
  it('preview changes nothing and does not know the future', () => {
    const s = createGame(levels[2], recipes), m = bestMove(s)!, before = JSON.stringify(s), p = preview(s, m);
    expect(JSON.stringify(s)).toBe(before);
    expect(ofType(p.events, 'spawn')).toHaveLength(0);
  });
  it('the finale spends spare moves and only adds to the score', () => {
    const s = play(), f = finale(s);
    expect(s.status).toBe('won');
    expect(f.state.score).toBeGreaterThan(s.score);
    expect(f.state.movesLeft).toBe(0);
    expect(f.state.goals).toEqual(s.goals);
    expect(plain(replay(s, f.events))).toEqual(plain(f.state.board));
  });
  it('a finished game takes no more moves, and extra moves reopen a lost one', () => {
    const lost = play({ ...levels[0], moves: 1 });
    expect(lost.status).toBe('lost');
    expect(apply(lost, legalMoves(lost)[0]).state).toBe(lost);
    expect(starsFor(lost)).toBe(0);
    const more = addMoves(lost, 5).state;
    expect(more).toMatchObject({ status: 'playing', movesLeft: 5 });
    expect(apply(more, bestMove(more)!).state.movesLeft).toBe(4);
  });
});

describe('the Blank on the cells', () => {
  const rows = ['日月山水', '山水日月', '火火山火', '水日月山'];
  const veiled = (mist: number[], count: number, helpers: string[] = []) => boardOf(rows, {}, { mist, helpers, goals: [{ kind: 'mist', count }] });
  const at = (cells: Record<number, number>) => Array.from({ length: 16 }, (_, c) => cells[c] ?? 0);

  it('stays on its cell while tiles fall, and thins one layer for each tile cleared there', () => {
    const s = veiled(at({ 8: 1, 9: 2, 0: 1 }), 3), done = apply(s, { a: 10, b: 11 }), first = ofType(done.events, 'mist')[0]!;
    expect(first.cells.sort((x, y) => x.cell - y.cell)).toEqual([{ cell: 8, left: 0 }, { cell: 9, left: 1 }]);
    expect(s.mist[8]).toBe(1);                              // the state before is untouched
    expect(done.state.mist.length).toBe(16);
  });
  it('fire lifts it whole, water one layer, and only bare cells count for the goal', () => {
    const go = (id: string) => { const s = { ...veiled(at({ 4: 2, 5: 2 }), 2, [id]), ink: 10 }; return cast(s, { id, at: 4, big: false, written: 'skipped' }, false).state; };
    expect(go('火').mist.slice(4, 6)).toEqual([0, 0]); expect(go('火').status).toBe('won');
    expect(go('水').mist.slice(4, 6)).toEqual([1, 2]); expect(go('水').goals[0]!.have).toBe(0);
  });
  it('is checked before the game starts', () => {
    const l: Board = { ...levels[0]!, mist: [1, 0], goals: [{ kind: 'mist', count: 3 }] };
    expect(levelProblems(l, recipes).join()).toMatch(/does not fit.*3 cells of the Blank, there are 1/);
  });
  it('the goal always equals the cells laid bare, over hundreds of games', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const mist = Array.from({ length: 42 }, (_, c) => (c % 5 === seed % 5 ? 1 + (c % 2) : 0)), r = rnd(seed), total = mist.filter(Boolean).length;
      let s = createGame({ ...levels[1]!, helpers: ['水', '火', '明'], mist, goals: [{ kind: 'mist', count: total }] }, recipes, { seed });
      for (let i = 0; i < 60 && s.status === 'playing'; i++) {
        const c = legalCasts(s), m = legalMoves(s);
        s = (c.length && (r() < 0.4 || s.movesLeft <= 0) ? cast(s, c[Math.floor(r() * c.length)]!) : apply(s, m[Math.floor(r() * m.length)]!)).state;
        expect(s.goals[0]!.have).toBe(total - s.mist.filter(Boolean).length);
      }
      expect(s.status === 'won').toBe(!s.mist.some(Boolean));
    }
  });
});
