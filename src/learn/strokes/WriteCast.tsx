// Writing is the main verb of the game: the learner writes a character in the air and its meaning answers.
// Used by lessons, brush levels, bosses and, through src/learn, by any other lane.
import type { JSX } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon } from '@/art';
import { sfx } from '@/audio';
import type { ReviewEvent } from '@/contract/types';
import { t } from '@/i18n';
import { calm, probe } from '../probe';
import { CastFx } from './CastFx';
import { strokeData } from './data';
import { ELEMENT_INK, elementOf } from './elements';
import { describeStroke, gradeStroke, pathLength, resample, type Dir, type Pt } from './grader';
import { arrow, inkPath, lerpLine, linePath } from './ink';
import { strokeMessage } from './message';

export type WriteMode = 'trace' | 'help' | 'memory';
export interface WriteCastResult { char: string; mode: WriteMode; ok: boolean; hinted: boolean; misses: number; ms: number; skipped: boolean }
export interface WriteCastProps {
  char: string;
  mode: WriteMode;
  onDone: (r: WriteCastResult) => void;
  /** Only this stroke is missing; the rest is already written. */
  only?: number;
  /** Plays the brush once before the learner starts. Defaults to on for 'trace'. */
  demo?: boolean;
  /** Shows a way out for people who cannot draw right now. Default true. */
  canSkip?: boolean;
}
export interface WriteOutcome { how: 'memory' | 'helped' | 'skipped'; review?: ReviewEvent }
export interface WritePadProps {
  char: string;
  /** trace: faint character, numbers and arrows. outline: faint character only. none: nothing until two misses. */
  help: 'trace' | 'outline' | 'none';
  /** air: no sheet and no frame, glowing ink over whatever is behind. */
  look?: 'paper' | 'air';
  /** Side of the writing square in px. Works at 240 and up. */
  size?: number;
  /** Called within 100 ms of the last accepted stroke. There is no praise screen: the world's answer is the praise. */
  onDone: (o: WriteOutcome) => void;
  /** Shows a close button. Nothing was written, nothing is recorded. */
  onCancel?: () => void;
  /** The words on the button that casts without writing. Default "Cast without writing". */
  skipLabel?: string;
}
interface WriterProps extends Omit<WriteCastProps, 'mode'> {
  mode: WriteMode | 'outline';
  look?: 'paper' | 'air'; size?: number; skipLabel?: string; onCancel?: () => void;
  /** Keeps the learner's own ink, wobble included, and reports at once. */
  raw?: boolean;
}

let uid = 0;
const dirText = (d: Dir) => t(`learn.dir${d[0].toUpperCase()}${d.slice(1)}`);
export const dirsText = (d: readonly Dir[]) => (d.length < 2 ? dirText(d[0] ?? 'down') : t('learn.then', { a: dirText(d[0]), b: dirText(d[1]) }));
const KEY_DIRS: Record<string, Dir[]> = { ArrowRight: ['right', 'downRight', 'upRight'], ArrowDown: ['down', 'downRight', 'downLeft'], ArrowLeft: ['downLeft'], ArrowUp: ['upRight'] };

/** Writes one character with the full ceremony: the true strokes settle in and the character flares in its element. */
export const WriteCast = (p: WriteCastProps): JSX.Element => <Writer {...p} />;

/** The writing pad with no page around it: for the board, and for finishing moves. */
export function WritePad(p: WritePadProps): JSX.Element {
  const mode = p.help === 'none' ? 'memory' : p.help;
  return <Writer key={p.char + p.help} char={p.char} mode={mode} demo={false} raw look={p.look ?? 'paper'} size={p.size ?? 280} onCancel={p.onCancel} skipLabel={p.skipLabel ?? t('learn.castPlain')} onDone={(r) => p.onDone(r.skipped ? { how: 'skipped' } : {
    how: r.hinted ? 'helped' : 'memory',
    review: { itemId: p.char, itemType: 'glyph', skill: 'write', correct: r.ok, ms: r.ms, hinted: r.hinted },
  })} />;
}

function Writer(p: WriterProps): JSX.Element | null {
  const d = strokeData(p.char);
  const order = useMemo(() => (p.only !== undefined ? [p.only] : d ? d.s.map((_, i) => i) : []), [p.char, p.only]);
  const id = useMemo(() => `w${uid++}`, []);
  const [at, setAt] = useState(0);
  const [guide, setGuide] = useState(0);
  const [demo, setDemo] = useState(p.demo ?? p.mode === 'trace');
  const [text, setText] = useState<{ s: string; bad?: boolean }>({ s: '' });
  const [marks, setMarks] = useState<{ k: number; from: Pt[]; to?: readonly Pt[] }[]>([]);
  const [cast, setCast] = useState(false), [own, setOwn] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const live = useRef({ at: 0, misses: 0, here: 0, hinted: false, ghosts: 0, done: false, t0: performance.now(), pen: 0 });
  const box = useRef<HTMLDivElement>(null), ink = useRef<SVGPathElement>(null);
  const line = useRef<{ id: number; pts: Pt[]; type: string } | null>(null);
  const timer = useRef(0);
  const mine = useRef<typeof probe.writer>(null);
  useEffect(() => () => { clearTimeout(timer.current); if (probe.writer === mine.current) probe.writer = null; }, []);

  const cur = order[at], median = d && cur !== undefined ? d.m[cur] : undefined;
  useLayoutEffect(() => { mine.current = probe.writer = d && median && !cast ? { char: p.char, mode: p.mode, stroke: cur, total: d.s.length, median } : null; });
  if (!d) return null;

  const tell = (s: string, bad = false) => setText({ s, bad });
  const finish = (skipped = false) => {
    const L = live.current; if (L.done) return; L.done = true;
    const limit = Math.max(2, Math.ceil(order.length / 2));
    const r: WriteCastResult = { char: p.char, mode: p.mode === 'outline' ? 'help' : p.mode, skipped, hinted: L.hinted || p.mode !== 'memory', misses: L.misses, ms: Math.round(performance.now() - L.t0), ok: !skipped && (p.mode === 'trace' || (L.ghosts === 0 && L.misses <= limit)) };
    if (skipped) { p.onDone(r); return; }
    if (p.raw) { setCast(true); timer.current = window.setTimeout(() => p.onDone(r), 60); return; }
    setCast(true); sfx('charDone'); tell(t('learn.wDone', { c: p.char }));
    timer.current = window.setTimeout(() => p.onDone(r), calm() ? 350 : 950);
  };
  const accept = (pts: Pt[], msg: string) => {
    const L = live.current, done = L.at;
    sfx('strokeOk', done);
    if (p.raw) setOwn((o) => [...o, inkPath(pts, 34)]); else setMarks((m) => [...m.slice(-3), { k: uid++, from: pts, to: d.m[order[done]] }]);
    L.at++; L.here = 0; setAt(L.at); setGuide(0);
    if (L.at >= order.length) finish(); else tell(msg);
  };
  const reject = (pts: Pt[], msg: string, show: boolean) => {
    const L = live.current; L.misses++; L.here++;
    sfx('strokeMiss'); setMarks((m) => [...m.slice(-3), { k: uid++, from: pts }]);
    // Wrong order or direction: say which and show it. Otherwise a hint after two misses and the stroke itself after three.
    const g = L.here >= 3 ? 2 : L.here >= 2 || show ? 1 : 0;
    if (g > guide) { setGuide(g); if (p.mode !== 'trace') L.hinted = true; if (g === 2) L.ghosts++; }
    tell(msg, true);
  };
  const judge = (pts: Pt[]) => {
    const i = order[live.current.at], m = d.m[i];
    if (pathLength(pts) < 28) { tell(t('learn.wTap')); return; }
    const lenient = p.mode === 'trace' || p.mode === 'outline' ? 1.1 : p.mode === 'help' ? 1.15 : 1.3;
    const g = gradeStroke(pts, m, { all: d.m, index: i, leniency: lenient });
    const M = strokeMessage(g, pts, m, i);
    // In 茶 the printed foot is often drawn without a flick, so leaving it out is not worth a remark.
    const key = M.key === 'wHook' && p.char === '茶' ? 'wNice' : M.key;
    const msg = t(`learn.${key}`, { d: M.dirs ? dirsText(M.dirs) : '', m: M.m ?? 0, n: M.n ?? 0 });
    if (g.ok) accept(pts, msg); else reject(pts, msg, g.reason === 'direction' || g.reason === 'order' || g.reason === 'repeat');
  };

  const point = (e: PointerEvent): Pt => { const r = box.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1024, ((e.clientY - r.top) / r.height) * 1024]; };
  const paint = () => ink.current?.setAttribute('d', line.current ? inkPath(line.current.pts, 32, false) : '');
  const down = (e: PointerEvent) => {
    const L = live.current;
    if (L.done || line.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    // A resting palm is wide, and while a pen is in use fingers do not write.
    if (e.pointerType === 'pen') L.pen = performance.now();
    if (e.pointerType === 'touch' && (Math.max(e.width, e.height) > 80 || performance.now() - L.pen < 4000 && L.pen > 0)) return;
    if (demo) setDemo(false);
    e.preventDefault(); box.current!.focus({ preventScroll: true });
    try { box.current!.setPointerCapture(e.pointerId); } catch { /* synthetic events have no capture */ }
    line.current = { id: e.pointerId, pts: [point(e)], type: e.pointerType }; paint();
  };
  const move = (e: PointerEvent) => {
    const l = line.current; if (!l || e.pointerId !== l.id) return;
    const all = e.getCoalescedEvents?.() ?? []; for (const x of all.length ? all : [e]) { const q = point(x), b = l.pts[l.pts.length - 1]; if (Math.hypot(q[0] - b[0], q[1] - b[1]) > 2) l.pts.push(q); }
    paint();
  };
  const up = (e: PointerEvent) => { const l = line.current; if (!l || e.pointerId !== l.id) return; l.pts.push(point(e)); line.current = null; paint(); judge(l.pts); };
  // The system took the finger away (a call, a gesture). That is not the learner's mistake.
  const cancel = (e: PointerEvent) => { if (line.current?.id === e.pointerId) { line.current = null; paint(); } };
  const key = (e: KeyboardEvent) => {
    const want = KEY_DIRS[e.key]; if (!want || live.current.done) return;
    e.preventDefault(); e.stopPropagation(); setDemo(false);
    const i = order[live.current.at], dirs = describeStroke(d.m[i]).dirs;
    if (p.mode !== 'trace') live.current.hinted = true;
    if (want.includes(dirs[0])) accept([...d.m[i]], t('learn.wNice')); else reject([], t('learn.wShape', { d: dirsText(dirs) }), true);
  };
  const hint = () => { const g = Math.min(2, guide + 1); setGuide(g); if (p.mode !== 'trace') { live.current.hinted = true; if (g === 2 && guide < 2) live.current.ghosts++; } tell(median ? t('learn.wFollow') : ''); };

  const label = t('learn.strokeOf', { i: Math.min(at + 1, order.length), n: order.length });
  const el = elementOf(p.char), [core, edge] = ELEMENT_INK[el];
  const showGhost = p.mode === 'trace' || p.mode === 'outline', written = (i: number) => (p.only !== undefined ? i !== p.only || at > 0 : i < at);
  const level = cast || demo ? 0 : p.mode === 'trace' ? Math.max(1, guide) : guide;
  const startDot = !cast && !demo && median && (level > 0 || (p.mode === 'help' && p.only === undefined));
  const ar = median && level > 0 ? arrow(median) : null, s0 = median?.[0];
  const intro = p.only !== undefined ? ' ' : demo ? t('learn.wWatch') : p.mode === 'trace' ? t('learn.wFollow') : '';

  return <div class={`lr-write ${p.look === 'air' ? 'is-air' : ''}`} data-mode={p.mode} style={{ '--el': core, '--el-d': edge, ...(p.size ? { '--sq': `${p.size}px` } : {}) } as any}>
    <div class={`lr-square ${cast ? (p.raw ? 'is-done' : 'is-cast') : ''}`} ref={box} tabIndex={0} role="application" data-writer={p.char} data-stroke={cast ? 'done' : cur}
      aria-label={t('learn.writeArea', { c: p.char, s: label })}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onKeyDown={key} onContextMenu={(e) => e.preventDefault()}
      onFocus={(e) => setFocused((e.currentTarget as HTMLElement).matches(':focus-visible'))} onBlur={() => setFocused(false)}>
      <svg viewBox="0 0 1024 1024" aria-hidden="true">
        <g class="lr-grid"><path d="M512 24V1000M24 512H1000" /><path d="M40 40L984 984M984 40L40 984" /><rect x="14" y="14" width="996" height="996" rx="26" /></g>
        {showGhost && !cast && <g class="lr-ghost">{d.s.map((s, i) => <path key={i} d={s} />)}</g>}
        {level === 2 && median && <path class="lr-show" d={d.s[cur]} />}
        {p.raw ? <g class="lr-own">{own.map((x, i) => <path key={i} d={x} />)}</g> : <g class="lr-ink">{d.s.map((s, i) => written(i) && !(demo && p.only === undefined) && <path key={i} d={s} class={p.only !== undefined && i !== p.only ? '' : 'is-new'} />)}</g>}
        {demo && <Demo char={p.char} clip={id} only={p.only} onEnd={() => { setDemo(false); live.current.t0 = performance.now(); }} />}
        {ar && <g class="lr-arrow"><path d={ar.line} /><path d={ar.head} /></g>}
        {startDot && s0 && <g class="lr-dot" transform={`translate(${Math.min(970, Math.max(54, s0[0]))} ${Math.min(970, Math.max(54, s0[1]))})`}><circle r="44" /><text y="20">{cur + 1}</text></g>}
        {marks.map((m) => <Mark key={m.k} from={m.from} to={m.to} onEnd={() => setMarks((x) => x.filter((y) => y.k !== m.k))} />)}
        <path ref={ink} class="lr-live" />
      </svg>
      {cast && !p.raw && !calm() && <CastFx element={el} />}
    </div>
    <p class={`lr-say ${text.bad ? 'is-bad' : ''}`} aria-live="polite">{(focused && !text.s ? t('learn.keys') : text.s) || intro || label}</p>
    <div class="lr-tools">
      {p.mode === 'trace'
        ? <button class="hl-btn is-small" disabled={demo || cast} onClick={() => { setDemo(true); tell(''); }}><Icon name="play" size={20} /><span>{t('learn.watch')}</span></button>
        : <button class="hl-btn is-small" data-hint disabled={cast || guide >= 2} onClick={hint}><Icon name="hint" size={20} /><span>{t('learn.hint')}</span></button>}
      {p.canSkip !== false && <button class="hl-btn is-small is-quiet" disabled={cast} data-skip onClick={() => finish(true)}>{p.skipLabel ?? t('learn.skipWrite')}</button>}
      {p.onCancel && <button class="hl-btn is-small is-quiet" data-cancel disabled={cast} onClick={p.onCancel}>{t('learn.back')}</button>}
    </div>
  </div>;
}

/** The learner's ink turning into the true stroke, or sinking away after a miss. */
function Mark({ from, to, onEnd }: { from: Pt[]; to?: readonly Pt[]; onEnd: () => void }) {
  const ref = useRef<SVGPathElement>(null), end = to ? to[to.length - 1] : null;
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    if (!from.length) { onEnd(); return; }
    let raf = 0; const t0 = performance.now(), long = to ? 210 : 420, still = calm();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / long), e = 1 - (1 - k) ** 3;
      el.setAttribute('d', inkPath(to && !still ? lerpLine(from, to, e) : from, to ? 32 + 8 * e : 32));
      el.style.opacity = String(to ? 1 - Math.max(0, (k - 0.6) / 0.4) : 1 - k);
      if (k < 1) raf = requestAnimationFrame(step); else window.setTimeout(onEnd, to ? 420 : 0);
    };
    step(); return () => cancelAnimationFrame(raf);
  }, []);
  return <g><path ref={ref} class={to ? 'lr-mark' : 'lr-mark is-miss'} />
    {end && !calm() && <g class="lr-spark" transform={`translate(${end[0]} ${end[1]})`}>{[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -16L5 0L0 16L-5 0Z" /></g>)}</g>}</g>;
}

/** The brush writes the character once, in order, with the stroke number at each start. */
function Demo({ char, clip, only, onEnd }: { char: string; clip: string; only?: number; onEnd: () => void }) {
  const d = strokeData(char)!, list = only !== undefined ? [only] : d.s.map((_, i) => i);
  const [now, setNow] = useState(0), path = useRef<SVGPathElement>(null), brush = useRef<SVGGElement>(null);
  const done = useRef(onEnd); done.current = onEnd;
  const still = useMemo(calm, []);
  useEffect(() => {
    if (now >= list.length) { const q = window.setTimeout(() => done.current(), still ? 700 : 420); return () => clearTimeout(q); }
    const m = d.m[list[now]], len = pathLength(m), q = resample(m, 48), long = still ? 480 : Math.max(280, Math.min(760, len / 1.25));
    let raf = 0, wait = 0; const t0 = performance.now() + (still ? 0 : 130);
    const step = () => {
      const k = Math.max(0, Math.min(1, (performance.now() - t0) / long)), e = still ? 1 : k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      if (path.current) { path.current.style.strokeDashoffset = String((len + 10) * (1 - e)); path.current.style.opacity = e > 0 ? '1' : '0'; }
      const a = q[Math.round(e * 47)]; brush.current?.setAttribute('transform', `translate(${a[0]} ${a[1]})`);
      if (k < 1) raf = requestAnimationFrame(step); else wait = window.setTimeout(() => setNow(now + 1), still ? 200 : 110);
    };
    step(); return () => { cancelAnimationFrame(raf); clearTimeout(wait); };
  }, [now]);
  const i = list[now], m = i !== undefined ? d.m[i] : undefined;
  return <g class="lr-demo">
    {list.slice(0, now).map((k) => <path key={k} d={d.s[k]} />)}
    {m && <><clipPath id={`${clip}c`}><path d={d.s[i]} /></clipPath>
      <g clip-path={`url(#${clip}c)`}><path ref={path} d={linePath([[m[0][0] * 1.3 - m[1][0] * 0.3, m[0][1] * 1.3 - m[1][1] * 0.3], ...m])} style={{ strokeDasharray: String(pathLength(m) + 10), strokeDashoffset: String(pathLength(m) + 10), opacity: 0 }} class="lr-reveal" /></g>
      <g class="lr-dot" transform={`translate(${Math.min(970, Math.max(54, m[0][0]))} ${Math.min(970, Math.max(54, m[0][1]))})`}><circle r="44" /><text y="20">{i + 1}</text></g></>}
    {!still && m && <g ref={brush} class="lr-brush"><path d="M0 0C-4 -40 14 -66 40 -84L66 -58C50 -32 30 -8 0 0Z" /><path class="lr-handle" d="M44 -88L168 -236L190 -214L70 -62Z" /></g>}
  </g>;
}
