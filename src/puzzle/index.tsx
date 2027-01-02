// Fusion board. The rules are in engine.ts; this file turns touches into moves and events into pictures.
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import type { LevelResult, PuzzleLevel, ReviewEvent, ScreenProps } from '@/contract/types';
import { Companion, Icon, type Mood } from '@/art';
import { castSfx, fuseSfx, say, sfx, unlockAudio } from '@/audio';
import { allLevels, getGlyph, words } from '@/content';
import { t } from '@/i18n';
import { LandLight, Scene } from '@/shell/parts';
import { addMoves, adjacent, aimed, apply, cast, castProblem, createGame, finale, LANTERN, starsFor, type Applied, type Board, type Cast, type Cell, type Move, type PuzzleState } from './engine';
import { CastPad, Charm, CharmCard, InkDrops } from './casting';
import { Fx } from './fx';
import { GoalChip, LeaveSheet, Line, LostSheet, MadeCard, RecipeCard, RecipeMini, short, soundOf, soundPart, WonFlourish, type Celebration } from './panels';
import { guideStep, lineFor, stepOf, type Line as Saying } from './guide';
import { bestCast, bestMove, type Legal } from './players';
import { BIG, BRUSHFUL, powers, withParty } from './powers';
import { clueOf, isDiscovery, made, retryRecall, reveal, reviewsOf, startRecall, uncover, type Recall } from './recall';
import { Stage } from './stage';
import { paintOf } from './tile';
import './puzzle.css';

export interface PuzzleHook { readonly state: PuzzleState; readonly busy: boolean; readonly over: boolean; bestMove(): Legal | null; bestCast(): Cast | null; center(c: Cell): [number, number] }
declare global { interface Window { __hanPuzzle?: PuzzleHook } }

const EXTRA = 5, IDLE_MS = 8000;
/** Losses in a row per level, kept while the app is open, so leaving and coming back does not take the help away. */
const losing = new Map<string, number>();
/** That all charms drink from one brush is said once, the first time two are ready. */
let sharedTold = false;
const calm = () => {
  const set = document.documentElement.dataset.motion;
  return set ? set === 'less' : typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
};
const pause = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
type Tip = Saying;
type Guide = 'fuse' | 'cast' | 'match' | null;

export { powersFor } from './powers';
export function PuzzleScreen({ level: given, onDone, onExit, onLost, party: chosen }: ScreenProps<PuzzleLevel>): JSX.Element {
  const level = useRef(withParty(given, chosen)).current;
  const attempt = useRef(0), land = useContext(LandLight);  // how pale the land around the board still is
  const recipes = () => level.fusions.map((id) => ({ id, parts: getGlyph(id).parts as [string, string] }));
  const deal = () => createGame(level, recipes(), { seed: level.seed + attempt.current * 7907 });
  const game = useRef<PuzzleState>(null as never);
  if (!game.current) game.current = deal();
  const recall = useRef<Recall>(null as never);
  if (!recall.current) recall.current = startRecall(game.current, allLevels);

  const [shown, setShown] = useState(game.current);       // lags behind the real state while a move plays out
  const [, redraw] = useState(0);
  const setRecall = (r: Recall) => { recall.current = r; redraw((n) => n + 1); };
  const [focus, setFocus] = useState<string | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [party, setParty] = useState<Celebration | null>(null);
  const [callout, setCallout] = useState<{ zh: string; k: string; n: number } | null>(null);
  const [over, setOver] = useState<null | 'lost' | { stars: number }>(null);
  const [cursor, setCursor] = useState<Cell | null>(null);
  const [heard, setHeard] = useState('');
  const [mood, setMood] = useState<{ m: Mood; n: number }>({ m: 'idle', n: 0 });
  const [guided, setGuided] = useState<Tip | null>(null);  // the line that belongs to what the hand is pointing at
  const [leaving, setLeaving] = useState(false);
  const [roomy, setRoomy] = useState(false);              // the board leaves a band free for what the otter says
  const [big, setBig] = useState(false);                  // 大 is waiting for the character it will make big
  const [aim, setAim] = useState<{ id: string; at: Cell } | null>(null);
  const [pad, setPad] = useState<{ id: string; at: Cell | null; big: boolean } | null>(null);
  const [lore, setLore] = useState<string | null>(null);
  const aiming = useRef<{ id: string; at: Cell; big: boolean } | null>(null), noted = useRef<ReviewEvent[]>([]);
  const bumps = useRef<Record<number, number>>({});
  const firstPuzzle = allLevels.find((l) => l.kind === 'puzzle')?.id === level.id;
  const guide = useRef<Guide>(firstPuzzle && !losing.has(level.id) ? 'fuse' : null);

  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage>(null as never), fx = useRef<Fx>(null as never);
  const busy = useRef(false), ended = useRef(false), alive = useRef(true), queue = useRef<{ ka: number; kb: number }[]>([]);
  const idle = useRef(0), tipTimer = useRef(0), moodTimer = useRef(0), settledAt = useRef(0), thinking = useRef(0);
  const seenTips = useRef(new Set<string>()), firstMade = useRef(new Set<string>());
  const picked = useRef<Cell | null>(null), skipWin = useRef<() => void>(() => {});

  const flash = (x: Tip, ms = 4200) => { setTip(x); clearTimeout(tipTimer.current); tipTimer.current = window.setTimeout(() => setTip(null), ms); };
  const once = (k: string) => { if (!seenTips.current.has(k)) { seenTips.current.add(k); flash({ k }, 5600); } };
  const feel = (m: Mood, ms = 1300) => { setMood((x) => ({ m, n: x.n + 1 })); clearTimeout(moodTimer.current); moodTimer.current = window.setTimeout(() => setMood((x) => ({ m: 'idle', n: x.n })), ms); };

  // ---------- pointing things out ----------
  const fusedBy = (m: Move) => {
    const s = game.current, a = s.board[m.a]?.id, b = s.board[m.b]?.id;
    return s.recipes.find((r) => (r.parts[0] === a && r.parts[1] === b) || (r.parts[1] === a && r.parts[0] === b))?.id;
  };
  const canShow = (m: Legal) => m.kind !== 'fuse' || clueOf(recall.current, fusedBy(m) ?? '') === 'full';
  const point = () => {
    clearTimeout(idle.current);
    const s = game.current;
    stage.current.hand(null); stage.current.nudge(null);
    if (ended.current || s.status !== 'playing') return;
    if (guide.current && guide.current !== 'cast') {
      const step = guideStep(s, guide.current);
      if (step) { stage.current.nudge(step.move); stage.current.hand(step.move); setGuided(lineFor(s, step, short)); return; }
    }
    setGuided(null);
    // Waiting only ever gives away what the recipe already shows, so the learner keeps the chance to remember.
    idle.current = window.setTimeout(() => {
      if (busy.current || aiming.current || game.current.movesLeft <= 0) return;
      setTip(null); stage.current.nudge(bestMove(game.current, canShow));
    }, IDLE_MS);
  };
  const onHint = () => {
    if (busy.current || ended.current || aiming.current) return;
    if (guided) { sfx('tap'); point(); return; }             // the hand is already showing one move: never two at once
    const s = game.current, call = s.recipes[s.call]?.id;
    const m = bestMove(s, (x) => x.kind === 'fuse' && fusedBy(x) === call) ?? bestMove(s);
    if (!m) return;
    clearTimeout(idle.current); sfx('tap');
    const id = m.kind === 'fuse' ? fusedBy(m) : undefined;
    if (id) { if (clueOf(recall.current, id) !== 'full') setRecall(reveal(recall.current, id)); setFocus(id); }
    const step = stepOf(s, m);
    if (step) flash(lineFor(s, step, short, true), 6000); else setTip(null);
    stage.current.nudge(m);
  };

  // ---------- playing a move ----------
  const play = async (m: Move) => {
    busy.current = true;
    clearTimeout(idle.current);
    stage.current.hand(null); stage.current.nudge(null); stage.current.pick(null); picked.current = null; setGuided(null);
    const done = apply(game.current, m), swap = done.events[0]!;
    if (swap.type !== 'swap' || !swap.ok) {
      await stage.current.bounce(m.a, m.b);
      if (!alive.current) return;
      flash({ k: 'puzzle.nothing' }, 3000);
      busy.current = false;
      if (guide.current) idle.current = window.setTimeout(() => { if (!busy.current) point(); }, 3000);
      return false;
    }
    thinking.current = performance.now() - settledAt.current;
    game.current = done.state;
    setShown((s) => ({ ...s, movesLeft: s.movesLeft - 1 }));
    const fuse = done.events.some((e) => e.type === 'fuse'), line = done.events.some((e) => e.type === 'match' && e.chain === 1);
    await stage.current.play(done.events, done.state);
    if (!alive.current) return;
    setShown(done.state);
    if (guide.current === 'fuse' && fuse) { guide.current = done.state.helpers.some((h) => h.awake) && done.state.ink >= BRUSHFUL ? 'cast' : 'match'; setTip(null); }
    else if (guide.current === 'match' && line) { guide.current = null; flash({ k: 'puzzle.guideFree' }); }
    await settled(done);
  };
  const settled = async (done: Applied) => {
    settledAt.current = performance.now();
    busy.current = false;
    if (done.state.status !== 'playing') await finish();
    else if (done.state.movesLeft <= 0) flash({ k: 'puzzle.lastBrush' }, 9000);
    else if (!sharedTold && done.state.ink >= BRUSHFUL && done.state.helpers.filter((h) => h.awake && h.id !== BIG).length > 1) { sharedTold = true; flash({ k: 'puzzle.oneBrush' }, 7000); }
  };

  // ---------- casting ----------
  const taughtBefore = (id: string) => getGlyph(id).world !== null && getGlyph(id).world! < level.world;
  const stopAim = () => { aiming.current = null; setAim(null); stage.current.aim(null); };
  const aimAt = (id: string, at: Cell, large: boolean) => { aiming.current = { id, at, big: large }; setAim({ id, at }); stage.current.aim(aimed(game.current, id, at, large), at, id); };
  const tapCharm = (id: string) => {
    if (ended.current) return;
    unlockAudio(); sfx('tap');
    if (busy.current) { wanted.current = id; return; }
    const s = game.current, h = s.helpers.find((x) => x.id === id)!, p = powers[id], was = aiming.current?.id;
    clearTimeout(idle.current); stage.current.nudge(null); pick(null);
    if (was) stopAim();
    if (!h.awake) { flash({ k: 'puzzle.wakeIt', zh: { c: id } }); return; }
    void say(id);
    if (id === BIG) {
      if (s.ink < 2 * BRUSHFUL) flash({ k: 'puzzle.bigNeeds', zh: { c: BIG } });
      else { setBig(!big); if (!big) flash({ k: 'puzzle.bigNow', zh: { c: BIG } }, 6000); }
      return;
    }
    if (was === id) return;                                 // a second tap puts it back
    const large = big && !!p?.big, c: Cast = { id, at: null, big: large, written: 'skipped' }, what = { k: `puzzle.${large ? 'big' : 'power'}${id}`, zh: { c: large ? BIG + id : id } };
    if (s.ink < BRUSHFUL) { flash(what); return; }
    if (p?.aim === 'none') { if (castProblem(s, c)) flash(what); else setPad({ id, at: null, big: large }); return; }
    const best = bestCast(s, (x) => x.id === id && x.big === large)?.cast.at;
    if (best == null) { flash(what); return; }
    flash(what, 60000);
    aimAt(id, best, large);
  };
  const release = () => {
    const a = aiming.current;
    if (!a) return;
    const problem = castProblem(game.current, { ...a, written: 'skipped' });
    if (problem === 'target') {
      // 吃 on tea and 喝 on fish are real mistakes about a verb and its object. Anything else is just a slip of the finger.
      const other = game.current.board[a.at]!.id, mixed = ['吃', '喝'].some((v) => v !== a.id && powers[v]!.targets!.includes(other)) && !!powers[a.id]!.targets;
      if (mixed) noted.current.push({ itemId: a.id, itemType: 'glyph', skill: 'read', correct: false, hinted: false, ms: 0 });
      sfx('badSwap'); flash(mixed ? { k: a.id === '吃' ? 'puzzle.isDrink' : 'puzzle.isFood', zh: { a: other } } : { k: `puzzle.power${a.id}`, zh: { c: a.id } }, 5000);
      return;
    }
    setTip(null); setPad({ id: a.id, at: a.at, big: a.big });
  };
  const castIt = async (written: Cast['written'], reviews: ReviewEvent[]) => {
    const p = pad!;
    setPad(null); stopAim(); setBig(false);
    const done = cast(game.current, { ...p, written });
    if (done.state === game.current) { point(); return; }
    noted.current.push(...reviews);
    if (powers[p.id]!.targets) noted.current.push({ itemId: p.id, itemType: 'glyph', skill: 'read', correct: true, hinted: false, ms: 0 });
    busy.current = true; game.current = done.state; setTip(null);
    await stage.current.play(done.events, done.state);
    if (!alive.current) return;
    setShown(done.state);
    if (guide.current === 'cast') guide.current = 'match';
    await settled(done);
    void pump();
  };
  const inkSeen = useRef(0), painted = useRef<HTMLDivElement>(null);
  const wanted = useRef<string | null>(null);
  const pump = async () => {
    if (busy.current) return;
    let bounced = false;
    while (queue.current.length && !ended.current) {
      const q = queue.current.shift()!, b = game.current.board, a = b.findIndex((x) => x?.k === q.ka), c = b.findIndex((x) => x?.k === q.kb);
      stage.current.hurry = queue.current.length > 0;
      if (a >= 0 && c >= 0 && adjacent(game.current, a, c)) bounced = (await play({ a, b: c })) === false;
      if (!alive.current) return;
    }
    stage.current.hurry = false;
    const id = wanted.current;
    wanted.current = null;
    // After a useless swap the line says why for a moment, and only then does the hand come back.
    if (!ended.current) { if (!bounced || !guide.current) point(); if (id) tapCharm(id); }
  };
  /** Takes a move in terms of the tiles the player sees, so a move made during a cascade still means what it meant. */
  const ask = (a: Cell, b: Cell) => {
    const A = stage.current.spriteAt(a), B = stage.current.spriteAt(b);
    if (!A || !B || ended.current || (game.current.movesLeft <= 0 && !busy.current)) return;
    if (queue.current.length < 2) queue.current.push({ ka: A.tile.k, kb: B.tile.k });
    if (busy.current) stage.current.hurry = true;
    void pump();
  };

  // ---------- endings ----------
  const result = (passed: boolean, stars: 0 | 1 | 2 | 3, s: PuzzleState): LevelResult => ({
    levelId: level.id, passed, stars, score: s.score, reviews: [...reviewsOf(recall.current, s), ...noted.current],
    learned: Object.keys(recall.current.tally).filter((id) => isDiscovery(allLevels, level.id, id)),
  });
  const finish = async () => {
    ended.current = true; queue.current = [];
    clearTimeout(idle.current);
    const s = game.current;
    if (s.status === 'lost') {
      losing.set(level.id, (losing.get(level.id) ?? 0) + 1);
      onLost?.();
      await pause(350);
      if (!alive.current) return;
      sfx('lose'); setOver('lost');
      return;
    }
    losing.delete(level.id);
    const stars = starsFor(s), last = finale(s);
    feel('wow', 9000);
    await pause(200);
    if (!alive.current) return;
    stage.current.hurry = true;
    if (last.events.length) { setShown((x) => ({ ...x, movesLeft: 0 })); await stage.current.play(last.events, last.state); }
    if (!alive.current) return;
    sfx('win'); setOver({ stars });
    for (let i = 0; i < 5; i++) fx.current.burst(innerWidth * (0.15 + 0.175 * i), innerHeight * 0.3, ['#ffd35c', '#f5a8b4', '#86cbe0', '#6fa84f'], 14, 1.5);
    await Promise.race([pause(2300), new Promise<void>((ok) => { skipWin.current = ok; })]);
    if (alive.current) onDone(result(true, stars, last.state));
  };
  const reopen = () => { ended.current = false; setOver(null); setShown(game.current); settledAt.current = performance.now(); point(); };
  const restart = () => {
    attempt.current++;
    game.current = deal();
    setRecall(retryRecall(recall.current, losing.get(level.id) ?? 0));
    firstMade.current.clear(); setFocus(null); setBig(false); stopAim();
    stage.current.deal(game.current);
    reopen();
  };
  const carryOn = () => {
    const r = addMoves(game.current, EXTRA);
    game.current = r.state;
    if (r.events.length) stage.current.deal(r.state);
    reopen();
  };

  // ---------- life ----------
  useLayoutEffect(() => {
    alive.current = true;
    const f = (fx.current = new Fx(canvas.current!, calm));
    // The character stands alone on a dark board for a moment, then the lights come up on what it does.
    const flare = (mine: Celebration['done'], go: () => void, quick = false) => {
      const st = stage.current, long = quick ? 330 : 560;
      st.hush(true);
      setTimeout(() => { if (alive.current) st.hush(false); go(); }, long);
      setTimeout(() => setParty((p) => (p?.done === mine ? null : p)), 700);
    };
    const s: Stage = (stage.current = new Stage(host.current!, painted.current!, level.size.cols, level.size.rows, f, calm, {
      fuse: async (e) => {
        const id = e.id, discovery = isDiscovery(allLevels, level.id, id) && !recall.current.tally[id], first = !firstMade.current.has(id), voice = soundPart(id);
        firstMade.current.add(id);
        fuseSfx(id); feel('wow', 1800);
        if (first && voice) void say(voice).then(() => (alive.current ? say(id) : undefined)); else void say(id);
        const way = discovery ? 'discovery' : first ? 'told' : 'brief';
        await new Promise<void>((ok) => {
          let open = true;
          const done = () => { if (!open) return; open = false; ok(); if (way !== 'brief') setParty(null); };
          setParty({ id, parts: e.parts, way, done });
          if (way === 'told') setTimeout(done, s.hurry ? 1000 : 2000);
          // A character made again flashes up and fades by itself while its power is already at work.
          if (way === 'brief') flare(done, done, s.hurry);
        });
        if (!alive.current) return;
        setRecall(made(recall.current, id, thinking.current));
        setFocus(null);
        if (!level.helpers?.length) flash({ k: 'puzzle.madeLine', zh: { a: e.parts[0], b: e.parts[1], c: id }, vars: { cm: short(id) } });
      },
      goal: (e, from) => {
        const g = level.goals[e.index]!, chip = root.current?.querySelector(`[data-goal="${g.kind === 'fuse' ? `fuse-${g.id ?? 'any'}` : g.id ?? g.kind}"]`)?.getBoundingClientRect();
        const land = () => {
          if (!alive.current) return;
          bumps.current[e.index] = (bumps.current[e.index] ?? 0) + 1;
          setShown((x) => ({ ...x, goals: x.goals.map((y, i) => (i === e.index ? { ...y, have: Math.max(y.have, e.have) } : y)) }));
          if (e.done) sfx('correct');
        };
        const src = g.id ? from.filter((x) => x.id === g.id) : [];
        if (!chip || !src.length) { land(); return; }
        src.slice(0, 8).forEach((x, i) => f.fly(x.at, [chip.left + chip.width / 2, chip.top + chip.height / 2], paintOf(x.id), i * 0.035, i ? () => {} : land));
      },
      call: (index) => {
        setShown((x) => ({ ...x, call: index }));
        const id = game.current.recipes[index]!.id;
        if (clueOf(recall.current, id) === 'sound') setTimeout(() => { if (alive.current) void say(id); }, 1400);
      },
      chain: (n) => { feel('happy'); setCallout({ zh: n === 3 ? '好！' : n === 4 ? '很好！' : '太好了！', k: n === 3 ? 'praise3' : n === 4 ? 'praise4' : 'praise5', n: Date.now() }); },
      make: (sp) => { feel('wow'); once(sp === 'lantern' ? 'puzzle.tipLantern' : sp === 'bloom' ? 'puzzle.tipBloom' : 'puzzle.tipStroke'); },
      cast: async (e) => {
        feel('wow', 2000); castSfx(e.id, e.big);
        const word = e.big ? `大${e.id}` : e.id;
        if (e.big && !words.some((w) => w.id === word)) void say(BIG).then(() => say(e.id)); else void say(word);
        await new Promise<void>((ok) => { const done = () => {}; setParty({ id: e.id, big: e.big, parts: [], way: 'brief', done }); flare(done, ok); });
      },
      wake: (id) => { setShown((x) => ({ ...x, helpers: game.current.helpers })); flash({ k: 'puzzle.woke', zh: { c: id } }, 7000); },
      ink: (have) => { if (have > inkSeen.current) sfx('ink'); inkSeen.current = have; setShown((x) => ({ ...x, ink: have })); },
      reshuffle: () => flash({ k: 'puzzle.reshuffled' }),
    }));
    const fit = () => {
      const r = box.current!.getBoundingClientRect(), size = (h: number) => Math.floor(Math.min((r.width - 24) / level.size.cols, (h - 24) / level.size.rows, 84));
      // What the otter says gets a band of its own under the board when that costs next to nothing. Otherwise it lies on the recipe.
      const beside = innerHeight <= 560 && innerWidth > innerHeight, band = parseFloat(getComputedStyle(box.current!).getPropertyValue('--band')) || 60, full = size(r.height), less = size(r.height - band);
      const room = !beside && !!level.helpers?.length && less >= (full >= 60 ? full * 0.86 : Math.max(full - 3, 44)), cell = room ? less : full;
      if (cell < 8) return;
      setRoomy(room);
      host.current!.style.width = `${cell * level.size.cols}px`; host.current!.style.height = `${cell * level.size.rows}px`;
      host.current!.parentElement!.style.setProperty('--cell', `${cell}px`);
      s.resize(cell); f.resize();
      if (guide.current && !busy.current) point();
    };
    fit();
    s.deal(game.current);
    settledAt.current = performance.now();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(box.current!);
    window.__hanPuzzle = { get state() { return game.current; }, get busy() { return busy.current; }, get over() { return ended.current; }, bestMove: () => bestMove(game.current), bestCast: () => bestCast(game.current)?.cast ?? null, center: (c) => s.center(c) };
    const wake = setTimeout(point, calm() ? 200 : 900);
    return () => { alive.current = false; for (const x of [wake, idle.current, tipTimer.current, moodTimer.current]) clearTimeout(x); ro?.disconnect(); s.destroy(); f.stop(); delete window.__hanPuzzle; };
  }, []);
  useEffect(() => { if (callout) { const x = setTimeout(() => setCallout(null), 1200); return () => clearTimeout(x); } }, [callout]);

  // ---------- touch, mouse and keys ----------
  const grab = useRef<{ cell: Cell; x: number; y: number; id: number } | null>(null);
  const beside = (c: Cell, dx: number, dy: number): Cell | null => {
    const s = game.current, x = c % s.cols, y = Math.floor(c / s.cols), h = Math.abs(dx) > Math.abs(dy), nx = x + (h ? Math.sign(dx) : 0), ny = y + (h ? 0 : Math.sign(dy));
    return nx < 0 || ny < 0 || nx >= s.cols || ny >= s.rows ? null : ny * s.cols + nx;
  };
  const pick = (c: Cell | null) => { picked.current = c; stage.current.pick(c); };
  const down = (e: PointerEvent) => {
    if (grab.current || ended.current) return;
    unlockAudio();
    const c = stage.current.at(e.clientX, e.clientY);
    if (c === null) return;
    if (!busy.current && !guide.current) setTip((x) => (x && !aiming.current ? null : x));
    try { host.current!.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    grab.current = { cell: c, x: e.clientX, y: e.clientY, id: e.pointerId };
    setCursor(null);
    clearTimeout(idle.current);
    if (aiming.current) { aimAt(aiming.current.id, c, aiming.current.big); return; }
    if (!busy.current) stage.current.spriteAt(c)?.el.classList.add('is-held');
  };
  const letGo = () => { const g = grab.current; grab.current = null; stage.current.rest(); for (const x of host.current!.querySelectorAll('.is-held')) x.classList.remove('is-held'); return g; };
  const move = (e: PointerEvent) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    if (aiming.current) { const c = stage.current.at(e.clientX, e.clientY); if (c !== null && c !== aiming.current.at) aimAt(aiming.current.id, c, aiming.current.big); return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y, h = Math.abs(dx) > Math.abs(dy), to = beside(g.cell, dx, dy);
    if (Math.max(Math.abs(dx), Math.abs(dy)) > stage.current.cell * 0.42) { letGo(); pick(null); if (to !== null) ask(g.cell, to); return; }
    if (!busy.current) stage.current.lean(g.cell, h ? dx : 0, h ? 0 : dy, to);
  };
  const up = (e: PointerEvent) => {
    if (!grab.current || grab.current.id !== e.pointerId) return;
    const { cell } = letGo()!, was = picked.current;
    if (aiming.current) { release(); return; }
    if (was !== null && adjacent(game.current, was, cell)) { pick(null); ask(was, cell); }
    else { sfx('tap'); pick(was === cell ? null : cell); if (!busy.current) point(); }
  };
  const describe = (c: Cell) => {
    const s = game.current, x = s.board[c]!, lamp = x.id === LANTERN;
    const extra = x.sp === 'bloom' ? t('puzzle.withBloom') : x.sp && !lamp ? t('puzzle.withStroke') : '';
    return t('puzzle.cellLabel', { g: lamp ? t('puzzle.lantern') : x.id, m: lamp ? '' : [short(x.id), extra, s.mist[c] ? t('puzzle.onBlank') : ''].filter(Boolean).join(', '), r: Math.floor(c / s.cols) + 1, c: (c % s.cols) + 1 }).replace(', ,', ',');
  };
  const key = (e: KeyboardEvent) => {
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    const at = cursor ?? aiming.current?.at ?? 0;
    if (aiming.current && (dir || e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
      e.preventDefault();
      if (dir) { const to = beside(aiming.current.at, dir[0], dir[1]); if (to !== null) { aimAt(aiming.current.id, to, aiming.current.big); setHeard(describe(to)); } }
      else if (e.key === 'Escape') { stopAim(); setTip(null); } else release();
      return;
    }
    if (dir) {
      e.preventDefault();
      const to = beside(at, dir[0], dir[1]);
      if (to === null) return;
      setCursor(to);
      if (picked.current === at && cursor !== null) { pick(null); ask(at, to); } else setHeard(describe(to));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); unlockAudio(); setCursor(at);
      pick(picked.current === at ? null : at);
      if (picked.current !== null) setHeard(t('puzzle.picked', { g: game.current.board[at]!.id }));
    } else if (e.key === 'Escape') pick(null);
  };

  // ---------- picture ----------
  const s = shown, r = recall.current, main = s.recipes.find((x) => x.id === focus) ?? s.recipes[s.call];
  const rest = s.recipes.filter((x) => x !== main), few = s.movesLeft <= 5;
  const standing = (): Tip => {
    if (guide.current === 'cast') return { k: 'puzzle.guideCast', zh: { c: s.helpers.find((h) => h.awake)?.id ?? '' } };
    if (!main) return { k: 'puzzle.matchTip' };
    const [a, b] = main.parts, clue = clueOf(r, main.id);
    if (clue === 'full') return a === b ? { k: 'puzzle.callTwin', zh: { a } } : { k: 'puzzle.callFull', zh: { a, b } };
    if (clue === 'half') return { k: 'puzzle.callHalf', zh: { a, c: main.id } };
    if (clue === 'whole') return { k: 'puzzle.callWhole', zh: { c: main.id } };
    return clue === 'meaning' ? { k: 'puzzle.callMeaning', vars: { cm: short(main.id) } } : { k: 'puzzle.callSound', vars: { p: soundOf(main.id) } };
  };
  const magic = s.helpers.length > 0;
  // While the hand points at a move, the line is about that move and nothing else.
  const said = guided ?? tip ?? (guide.current === 'cast' ? standing() : null);
  const exit = () => onExit([...reviewsOf(recall.current, game.current, true), ...noted.current]);
  // A board that has been played is worth a question. One that has not can simply be closed.
  const back = () => { if (game.current.movesLeft === level.moves && !Object.keys(recall.current.tally).length && !noted.current.length) exit(); else { sfx('tap'); stopAim(); setTip(null); setLeaving(true); } };
  const chips = s.goals.map((g, i) => ({ g, i })).filter(({ g }) => g.kind !== 'fuse' || !g.id);
  return (
    <div class="hp hl" data-world={level.world} ref={root} style={{ '--pale': Math.max(0, land - 0.6) } as never}>
      <Scene world={level.world} dim />
      <div class={`hp-col${magic ? ' with-charms' : ''}${roomy ? ' is-roomy' : ''}`} inert={over === 'lost' || leaving || !!pad || !!lore || party?.way === 'discovery'}>
        <header class="hp-top">
          <button class="hl-btn is-round" data-exit onClick={back} aria-label={t('puzzle.back')}><Icon name="back" size={24} /></button>
          <div class="hp-goals">{chips.map(({ g, i }) => <GoalChip key={i} g={g} bump={bumps.current[i] ?? 0} covered={!!g.id && !!r.wordOnly[g.id]} onPeek={() => { sfx('tap'); setRecall(uncover(recall.current, g.id!)); }} />)}</div>
          <div class={`hp-moves${few ? ' is-few' : ''}`} role="img" aria-label={t('puzzle.movesLeft', { n: s.movesLeft })}><b key={s.movesLeft}>{s.movesLeft}</b><small>{t('puzzle.moves')}</small></div>
        </header>
        {main && <section class="hp-strip">
          <RecipeCard s={s} r={r} recipe={main} tight={rest.length > 1} small={rest.length > 0 && innerWidth < 480} onPeek={() => { sfx('tap'); setRecall(reveal(recall.current, main.id)); }} />
          {rest.length > 0 && <div class="hp-minis">{rest.map((x) => <RecipeMini key={x.id} s={s} r={r} recipe={x} onOpen={() => { sfx('tap'); setFocus(x.id); if (clueOf(r, x.id) === 'sound') void say(x.id); }} />)}</div>}
        </section>}
        {!main && <i />}
        <div class="hp-box" ref={box}>
          <div class="hp-frame">
            <i class="hp-knot" aria-hidden="true" /><i class="hp-knot is-r" aria-hidden="true" />
            <div class="hp-board" ref={host} role="application" tabIndex={0} aria-label={t('puzzle.boardLabel', { r: level.size.rows, c: level.size.cols })}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={letGo} onKeyDown={key} onFocus={() => { if (host.current?.matches(':focus-visible')) setCursor((c) => c ?? 0); }} onBlur={() => setCursor(null)} />
            <div class="hp-paint" ref={painted} aria-hidden="true" />
            {cursor !== null && <i class="hp-cursor" aria-hidden="true" style={{ left: `calc(12px + ${cursor % level.size.cols} * var(--cell))`, top: `calc(12px + ${Math.floor(cursor / level.size.cols)} * var(--cell))` }} />}
            {callout && <div class="hp-callout" key={callout.n} aria-hidden="true"><b lang="zh-Hans">{callout.zh}</b><span>{t(`puzzle.${callout.k}`)}</span></div>}
          </div>
        </div>
        {magic && said && <p class="hp-say" role="status"><Line {...said} /></p>}
        <footer class={`hp-foot${magic ? ' has-charms' : ''}${guide.current === 'cast' ? ' is-guide' : ''}`}>
          <span class={`hp-pal is-${mood.m}`} key={mood.n}><Companion mood={mood.m} size={72} /></span>
          {!magic && <p class="hp-say" role="status"><Line {...(said ?? standing())} /></p>}
          {magic && <div class="hp-charms"><InkDrops s={s} />{s.helpers.map((h) => <Charm key={h.id} id={h.id} s={s} big={big} on={aim?.id === h.id || (h.id === BIG && big)} onTap={() => tapCharm(h.id)} onHold={() => { stopAim(); setTip(null); setLore(h.id); }} />)}</div>}
          {aim ? <button class="hl-btn is-round hp-hint" onClick={() => { stopAim(); setTip(null); point(); }} aria-label={t('puzzle.notNow')}><Icon name="close" size={24} /></button>
            : <button class="hl-btn is-sun is-round hp-hint" onClick={onHint} aria-label={t('puzzle.hint')}><Icon name="hint" size={26} /></button>}
        </footer>
      </div>
      <p class="hp-sr" aria-live="polite">{heard}</p>
      <canvas class="hp-fx" ref={canvas} aria-hidden="true" />
      {party && <MadeCard c={party} />}
      {lore && <CharmCard id={lore} onClose={() => { setLore(null); point(); }} />}
      {pad && <CastPad id={pad.id} big={pad.big} known={taughtBefore} onCast={castIt} onBack={() => { setPad(null); stopAim(); setTip(null); point(); }} />}
      {leaving && !over && <LeaveSheet onStay={() => { setLeaving(false); if (!busy.current) point(); }} onLeave={exit} />}
      {over === 'lost' && <LostSheet s={s} made={Object.keys(r.tally)} losses={losing.get(level.id) ?? 1} extra={EXTRA} onRetry={restart} onExtra={carryOn} onLeave={() => onDone(result(false, 0, game.current))} />}
      {over && over !== 'lost' && <WonFlourish stars={over.stars} onSkip={() => skipWin.current()} />}
    </div>);
}
