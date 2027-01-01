import { describe, expect, it } from 'vitest';
import { apply, createGame, findGroups, legalMoves } from '@/puzzle/engine';
import { bestMove } from '@/puzzle/players';
import { invariants, plain, replay, rnd } from './checks';
import { levels, recipes } from './fixtures';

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
