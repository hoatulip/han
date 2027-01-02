import { describe, expect, it } from 'vitest';
import { addMoves, apply, classify, createGame, finale, LANTERN, legalMoves, levelProblems, preview, starsFor, unfold, type Effect } from '@/puzzle/engine';
import { bestMove } from '@/puzzle/players';
import { invariants, ofType, plain, replay } from './checks';
import { boardOf, levels, recipes } from './fixtures';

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
    // The short first board, 12 moves: a newcomer who wins in 6 or 7 gets three stars, in 8 to 10 two.
    expect([5, 6, 7, 8, 10, 11, 12].map((used) => starsFor({ ...lost, status: 'won', movesUsed: used, movesLeft: 12 - used }))).toEqual([3, 3, 3, 2, 2, 1, 1]);
    const more = addMoves(lost, 5).state;
    expect(more).toMatchObject({ status: 'playing', movesLeft: 5 });
    expect(apply(more, bestMove(more)!).state.movesLeft).toBe(4);
  });
});
