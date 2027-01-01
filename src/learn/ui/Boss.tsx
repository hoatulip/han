// A guardian's fight: tell, answer, opening. Everything about who, what and when comes from BossSpec in the content.
import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Guardian } from '@/art';
import { say, sfx, unlockAudio } from '@/audio';
import type { BossLevel, BossTask, ScreenProps, StoryLine, WorldId } from '@/contract/types';
import { bossSpec, getGlyph, getSentence, getWorld } from '@/content';
import { locale, t, tl } from '@/i18n';
import { learn } from '@/i18n/strings/learn';
import { Dialogue } from '@/shell/Dialogue';
import { castNames, Portrait, Scene } from '@/shell/parts';
import story from '@/content/data/story.json';
import { Hanzi } from '../Hanzi';
import { calm } from '../probe';
import { buildBoss, historyBefore, plain, result, type Run } from '../session';
import { WritePad, type WriteOutcome } from '../strokes/WriteCast';
import { CastFx } from '../strokes/CastFx';
import { elementOf } from '../strokes/elements';
import { Session } from './Session';
import { promptOf, type Outcome } from './steps';

const HOW: Record<BossTask, string> = { 'hear-glyph': 'howHear', 'hear-word': 'howHearWord', 'hear-sentence': 'howHearSentence', build: 'howBuild', 'build-by-ear': 'howByEar', gap: 'howGap', peek: 'howPeek', 'peek-pair': 'howPair', missing: 'howMissing', reunion: 'howReunion' };
/** "Grandpa Moss, the napping mountain" is his title; in a fight he is Grandpa Moss. */
const short = (world: WorldId): string => tl(getWorld(world).guardian).split(',')[0];
const nameOf = (who: string, world: WorldId): string => {
  if (who === 'guardian') return short(world);
  const other = /^guardian-(w\d)$/.exec(who)?.[1] as WorldId | undefined;
  if (other) return short(other);
  const said = castNames[who] ?? story.cast.find((x) => x.id === who)?.name;
  return said ? tl(said) : who;
};
const faceOf = (who: string, world: WorldId) => (who === 'guardian' ? `guardian-${world}` : who);
/** Story lines in the shared paper box. */
function Talk({ lines, world, onDone }: { lines: StoryLine[]; world: WorldId; onDone: () => void }) {
  const list = useMemo(() => lines.map((l) => { const s = l.zh ? getSentence(l.zh) : null; return { who: nameOf(l.who, world), text: tl(l.text), zh: s ? s.tokens.join('') + s.end : undefined, portrait: <Portrait who={faceOf(l.who, world)} mood={l.mood} size={104} /> }; }), [lines]);
  useEffect(() => { const first = lines.find((l) => l.zh); if (first?.zh) void say(first.zh); }, []);
  return <Dialogue lines={list} onDone={onDone} />;
}

export function BossScreen({ level, onDone, onExit, seed }: ScreenProps<BossLevel> & { seed: number }): JSX.Element {
  const spec = bossSpec(level.world), world = level.world, who = nameOf(spec.who, world);
  const steps = useMemo(() => buildBoss(level, historyBefore(level, locale.peek()), seed, spec), [level]);
  const beats = steps.length, [seen, setSeen] = useState(-1), final = useRef<WriteOutcome | null>(null);
  const right = (run: Run) => Math.min(beats - 1, run.answers.filter((a) => a.correct && !a.step.pin).length);
  const hp = (run: Run, extra = 0) => Math.max(0, 1 - (right(run) + extra) / beats);

  return <Session kind="boss" bar={(run, step, done) => <Life name={step.by ? short(step.by) : who} hp={hp(run, done?.correct ? 1 : 0)} />} steps={steps} world={world} onExit={onExit} faded={(run) => 0.75 * hp(run)} onFinish={(run) => onDone(result(level, run))}
    head={(run, step, done) => <Foe key={`foe-${step.id}`} world={world} by={step.by} hp={hp(run, done?.correct ? 1 : 0)} prompt={promptOf(step)} done={done} small={step.kind === 'missing' || step.kind === 'write'} />}
    between={(step) => {
      const ph = step.phase ?? 0; if (step.retry || ph <= seen) return null;
      const go = () => { unlockAudio(); setSeen(ph); };
      if (ph === 0) return <Tell world={world} title={tl(spec.pattern.name)} tell={tl(spec.pattern.tell)} how={t(`learn.${HOW[spec.pattern.task]}`)} onNext={go} />;
      if (ph === 1) return <div class="lr-turn"><Big world={world} hp={0.55} /><Talk world={world} lines={[spec.twist.line, { who: spec.twist.line.who, text: L10N(HOW[spec.twist.task]) }]} onDone={go} /></div>;
      return <div class="lr-turn"><Big world={world} hp={0.15} /><Talk world={world} lines={spec.finale.lines} onDone={go} /></div>;
    }}
    full={(step, onAnswer) => (step.pin ? <Finale key={step.id} glyph={spec.finale.glyph} frame={spec.finale.frame} world={world} moon={world === 'w6'} onDone={(o) => { final.current = o; const ok = o.how !== 'skipped';
      onAnswer({ correct: ok, hinted: o.how !== 'memory', skipped: !ok, reviews: o.review ? [o.review] : [] }); }} /> : null)} />;
}
/** One of our own strings in the shape story lines use. */
const L10N = (key: string): StoryLine['text'] => learn[key];

const Big = ({ world, hp }: { world: WorldId; hp: number }) => <span class="lr-turnart"><Guardian world={world} hp={hp} size={250} /></span>;
function Tell(p: { world: WorldId; title: string; tell: string; how: string; onNext: () => void }) {
  const b = useRef<HTMLButtonElement>(null); useEffect(() => { b.current?.focus({ preventScroll: true }); sfx('tell'); }, []);
  return <div class="lr-turn" role="dialog" aria-modal="true" aria-labelledby="lr-tell"><span class="lr-turnart is-telling"><Guardian world={p.world} hp={1} size={250} /></span>
    <div class="lr-turncard hl-rise"><h2 class="hl-h2" id="lr-tell">{p.title}</h2><p class="hl-body">{p.tell}</p><p class="lr-how">{p.how}</p><button ref={b} class="hl-btn is-primary is-wide" data-primary data-turn onClick={p.onNext}>{t('learn.bossReady')}</button></div></div>;
}

/** Who it is and how much of the colour is back. */
const Life = ({ name, hp }: { name: string; hp: number }) => <div class="lr-life"><span class="lr-bossname">{name}</span>
  <div class="hl-progress is-sun" role="progressbar" aria-label={t('learn.bossColour')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((1 - hp) * 100)}><i style={{ width: `${Math.max(4, (1 - hp) * 100)}%` }} /></div></div>;

/** The guardian above the question. Mounted fresh for each beat, so it moves once before each attack. */
function Foe(p: { world: WorldId; by?: WorldId; hp: number; prompt: string; done: Outcome | null; small: boolean }) {
  useEffect(() => { sfx('tell'); }, []);
  const good = p.done?.correct;
  return <div class={`lr-boss ${p.small ? 'is-small' : ''} ${p.done ? (good ? 'is-hit' : 'is-miss') : 'is-tell'}`}>
    <span class="lr-bossart"><Guardian world={p.by ?? p.world} hp={p.by ? 0 : p.hp} mood={good ? 'wow' : 'idle'} size={p.small ? 76 : 116} />{good && !calm() && <i class="lr-strike" aria-hidden="true" />}</span>
    <div class="lr-bosstext"><h1 tabIndex={-1} data-prompt>{p.prompt}</h1></div>
    {p.done && !good && <i class="lr-splash" aria-hidden="true" />}
  </div>;
}

/** The finishing move: the whole screen is sky and the washed-away character is written into it. */
function Finale({ glyph, frame, world, moon, onDone }: { glyph: string; frame?: string; world: WorldId; moon: boolean; onDone: (o: WriteOutcome) => void }) {
  const [size, setSize] = useState(300), [won, setWon] = useState<WriteOutcome | null>(null), box = useRef<HTMLDivElement>(null), s = frame ? getSentence(frame) : null, g = getGlyph(glyph);
  useEffect(() => { const fit = () => setSize(Math.round(Math.max(240, Math.min(innerWidth - 32, innerHeight - (frame ? 290 : 230), 560)))); fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit); }, []);
  const end = (o: WriteOutcome) => { setWon(o); sfx('win'); void say(frame && o.how !== 'skipped' ? frame : glyph); setTimeout(() => onDone(o), calm() ? 900 : moon ? 3200 : 1900); };
  const toks = s?.tokens.map(plain) ?? [], at = toks.findIndex((x) => x.includes(glyph));
  return <div class={`lr-finale ${won ? 'is-won' : ''}`} data-world={world} ref={box}>
    <Scene world={world} faded={won ? 0 : 0.35} /><span class="lr-finalefoe" aria-hidden="true"><Guardian world={world} hp={won ? 0 : 0.12} mood={won ? 'happy' : 'idle'} size={Math.min(300, size)} /></span>
    {moon && won && <span class="lr-moonrise"><Hanzi char="月" size={Math.round(size * 0.55)} /></span>}
    <div class="lr-finalehead"><h1 tabIndex={-1} data-prompt>{t('learn.bossWrite')}</h1>
      {s ? <p class="lr-frame" aria-label={tl(s.meaning)}>{toks.map((x, i) => i === at ? [...x].map((c, k) => (c === glyph && !won ? <span key={k} class="lr-gap">?</span> : <Hanzi key={k} char={c} size={40} decorative />)) : <Hanzi key={i} char={x} size={40} decorative />)}<Hanzi char={s.end} size={40} decorative /></p> : <p class="lr-frame is-mean">{tl(g.meaning)}</p>}</div>
    {won ? <div class="lr-answered" style={{ width: `${size}px`, height: `${size}px` }}>{!(moon) && <Hanzi char={glyph} size={size} />}{!calm() && <CastFx element={moon ? 'light' : elementOf(glyph)} n={26} />}</div>
      : <WritePad char={glyph} help="none" look="air" size={size} skipLabel={t('learn.skipWrite')} onDone={end} />}
  </div>;
}
