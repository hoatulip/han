import { describe, expect, it } from 'vitest';
import { aimed, apply, cast, castProblem, createGame, legalCasts, legalMoves, levelProblems, type Board, type PuzzleState } from '@/puzzle/engine';
import { invariants, ofType, plain, replay, rnd } from './checks';
import { powersFor, withParty } from '@/puzzle/powers';
import { boardOf, recipes, levels } from './fixtures';

const rows = ['山日水木山', '水木月山水', '木山水山木', '山水山水山', '水木山木水'];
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

describe('a party of one\'s own', () => {
  const l = { ...levels[0]!, world: 'w3', tiles: [...'日月山水鱼'], helpers: ['明', '水', '大'] } as Board;
  it('offers only powers that do something here', () => {
    expect(powersFor(l)).toEqual(['水', '火', '山', '明', '吃', '喝', '去', '雨', '雪', '大']);
    expect(powersFor({ ...l, world: 'w1', tiles: [...'木山小'] })).toEqual(['水', '火', '山', '去', '雨', '雪']);
  });
  it('keeps the sleeping charm, drops what cannot be used, and falls back to the level', () => {
    expect(withParty(l, ['火', '大', '山']).helpers).toEqual(['明', '火', '大']);
    expect(withParty(l, ['大']).helpers).toEqual(l.helpers);
    expect(withParty(l)).toBe(l);
    for (const p of [['火', '山'], ['吃', '喝'], ['雪', '大']]) expect(levelProblems(withParty(l, p), recipes)).toEqual([]);
  });
});
