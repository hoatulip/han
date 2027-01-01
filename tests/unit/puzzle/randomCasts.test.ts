import { describe, expect, it } from 'vitest';
import { apply, cast, createGame, findGroups, legalCasts, legalMoves, type Board } from '@/puzzle/engine';
import { invariants, ofType, plain, replay, rnd } from './checks';
import { recipes, levels } from './fixtures';

describe('thousands of random casts', () => {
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
