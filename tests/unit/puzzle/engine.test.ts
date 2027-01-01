import { describe, expect, it } from 'vitest';
import { addMoves, apply, cast, classify, createGame, finale, findGroups, LANTERN, legalMoves, levelProblems, preview, starsFor, type Effect, type PuzzleEvent, type PuzzleState, type Tile } from '@/puzzle/engine';
import { bestMove } from '@/puzzle/players';
import { withPower } from '@/puzzle/powers';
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

describe('powers', () => {
  const rows = ['山日水木山', '水木月山水', '木山水山木', '山水山水山', '水木山木水'], s = boardOf(rows);
  const cells = (e: Effect, at = 12) => ofType(cast(s, '火', [e], at).events, 'power')[0].cells.length;
  it('reach what they say', () => {
    expect(([{ kind: 'plus' }, { kind: 'area', r: 1 }, { kind: 'row' }, { kind: 'col', width: 1 }, { kind: 'cross' }, { kind: 'tiles', ids: ['日', '月'] }, { kind: 'tiles', ids: ['山'], max: 3 },
      { kind: 'scatter', n: 6 }, { kind: 'sky', rows: 2 }, { kind: 'ground', rows: 1 }, { kind: 'turn', to: ['日'], n: 4 }, { kind: 'mix' }] as Effect[]).map((e) => cells(e)))
      .toEqual([5, 9, 5, 15, 9, 2, 3, 6, 10, 5, 4, 0]);
  });
  it('cost no move, and leave a sound board that the events redraw', () => {
    for (const e of [{ kind: 'mix' }, { kind: 'scatter', n: 9 }, { kind: 'turn', to: ['日', '月'], n: 8 }, { kind: 'sky', rows: 3 }, { kind: 'moves', n: 2 }] as Effect[]) for (let seed = 0; seed < 50; seed++) {
      const g = { ...s, rng: seed }, r = cast(g, '火', [e], seed % 25);
      expect(r.state.movesLeft).toBe(g.movesLeft + (e.kind === 'moves' ? 2 : 0));
      invariants(r.state);
      expect(plain(replay(g, r.events))).toEqual(plain(r.state.board));
      expect(cast(g, '火', [e], seed % 25)).toEqual(r);
    }
  });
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
    const strong = recipes.map(withPower);
    for (const l of levels) for (let seed = 1; seed <= 400; seed++) {
      const r = rnd(seed * 31 + l.moves);
      let s = createGame(l, seed % 2 ? strong : recipes, { seed });
      for (let step = 0; s.status === 'playing'; step++) {
        const list = legalMoves(s), m = list[Math.floor(r() * list.length)], frozen = step === 0 ? JSON.stringify(s) : '';
        const way = r() < 0.5 ? m : { a: m.b, b: m.a }, done = apply(s, way);
        if (step === 0) expect(JSON.stringify(s)).toBe(frozen); // the old state is untouched
        moves++;
        if (plain(replay(s, done.events)).join() !== plain(done.state.board).join()) throw new Error(`events differ: ${l.id} seed ${seed}`);
        const gift = ofType(done.events, 'gift').reduce((n, e) => n + e.moves, 0);
        if (done.state.movesLeft !== s.movesLeft - 1 + gift || done.state.score <= s.score) throw new Error('moves or score wrong');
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
