// Runs any list of steps: progress, answers, feedback, repeats, leaving. Lessons, brush, boss and recall are all this.
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Companion, Icon } from '@/art';
import { Portrait, Scene } from '@/shell/parts';
import { say, sfx, stopVoice, unlockAudio } from '@/audio';
import type { ReviewEvent, WorldId } from '@/contract/types';
import { getGlyph, getGrammar, getSentence, getWord, toneNote, type ToneRule } from '@/content';
import { t, tl } from '@/i18n';
import { probe } from '../probe';
import { adapt, answer, coats, currentStep, type ItemRef, glyphOf, isRetrieval, itemOf, LOOKALIKES, progress, skillOf, startRun, stepsLeft, type Run, type Step } from '../session';
import { momentOf } from '../moments';
import { faceOf, nameOf } from './cast';
import { PaleCard } from './PaleCard';
import { changesOf, Contour, FullItem, patternText, speak, ToneChange, toneName } from './bits';
import { promptOf, reviewsOf, solution, StepView, type Outcome } from './steps';
import '../learn.css';

export interface SessionProps {
  steps: Step[]; world: WorldId; onFinish: (run: Run) => void; /** Leaving early hands over what was answered so far. */ onExit: (soFar?: ReviewEvent[]) => void;
  openPinyin?: boolean;
  /** Replaces the companion and its words, for the boss. */
  head?: (run: Run, step: Step, done: Outcome | null) => ComponentChildren;
  /** Shown over everything, for the turning points of a boss fight. */
  between?: (step: Step) => JSX.Element | null;
  kind?: string;
  /** Place of this level in the course. After a miss, story lines heard before it may come back. */
  place?: number;
  /** Replaces the progress bar beside the close button. */
  bar?: (run: Run, step: Step, done: Outcome | null) => ComponentChildren;
  /** The characters being painted back, shown above the progress bar. */
  pale?: string[];
  /** Takes over the whole screen for a step, for a finishing move. */
  full?: (step: Step, onAnswer: (o: Outcome) => void) => JSX.Element | null;
  /** How much colour the land has lost, 0 to 1. */
  faded?: (run: Run) => number;
}

export function Session(p: SessionProps): JSX.Element | null {
  const [run, setRun] = useState(() => startRun(p.steps)), [done, setDone] = useState<Outcome | null>(null), [leaving, setLeaving] = useState(false);
  const raw = currentStep(run);
  // Fixed per step, so choices never change under the learner's finger.
  const fixed = useRef<{ id: string; step: Step } | null>(null);
  if (raw && fixed.current?.id !== raw.id) fixed.current = { id: raw.id, step: adapt(raw, run) };
  const step = raw ? fixed.current!.step : undefined;
  const t0 = useRef(0), root = useRef<HTMLDivElement>(null), over = useRef(false);

  useLayoutEffect(() => {
    t0.current = performance.now(); stopVoice();
    probe.current = step ? { type: step.kind, answer: solution(step), step, at: run.at, total: run.queue.length, phase: 'ask' } : null;
    const h = root.current?.querySelector<HTMLElement>('[data-prompt]'); h?.focus({ preventScroll: true });
    root.current?.querySelector('.lr-body')?.scrollTo?.(0, 0);
  }, [step?.id]);
  useEffect(() => () => { probe.current = null; stopVoice(); }, []);
  useEffect(() => { if (!step && !over.current) { over.current = true; p.onFinish(run); } }, [step]);

  const advance = (o: Outcome, ms: number) => { setDone(null); setRun((r) => answer({ ...r, queue: r.queue.map((q, i) => (i === r.at ? step! : q)) }, { correct: o.correct, hinted: o.hinted, skipped: o.skipped, ms, reviews: reviewsOf(step!, o, ms) })); };
  const ms = useRef(0);
  // Steps without a question. Tracing is writing with help, and its review has to say so.
  const onNext = () => advance({ correct: true, hinted: step?.kind === 'write' }, step?.kind === 'write' ? Math.round(performance.now() - t0.current) : 0);
  /** An answer whose feedback is still open counts too: it was given. */
  const leave = () => { if (over.current) return; over.current = true; p.onExit([...run.answers.flatMap((a) => a.reviews), ...(done && step ? reviewsOf(step, done, ms.current) : [])]); };
  const onAnswer = (o: Outcome) => {
    if (done || !step) return;
    unlockAudio(); ms.current = Math.round(performance.now() - t0.current);
    sfx(o.correct ? 'correct' : 'wrong'); setDone(o);
    if (probe.current) probe.current = { ...probe.current, phase: 'feedback', correct: o.correct };
    const it = itemOf(step); if (it && !o.skipped && step.kind !== 'write' && step.kind !== 'missing') setTimeout(() => speak(it.id), 380);
  };
  /** "I can't draw now" taken back: the same character again, nothing lost. */
  const [tries, setTries] = useState(0);
  const undo = () => { setDone(null); setTries(tries + 1); t0.current = performance.now(); if (probe.current) probe.current = { ...probe.current, phase: 'ask' }; };
  // A tap meant for the screen before must not press a button here: quick taps through the story, a double tap on Continue.
  // At the start of a session the screen waits until the tapping stops, three seconds at most. Keys are never held back.
  const born = useRef(performance.now()), guard = useRef(0);
  useLayoutEffect(() => { guard.current = performance.now() + (run.at ? 260 : 500); }, [step?.id, !!done, tries]);
  const shield = (e: MouseEvent) => {
    const now = performance.now(); if (e.detail === 0 || now > guard.current) return;
    e.preventDefault(); e.stopPropagation(); if (!run.at && now < born.current + 3000) guard.current = now + 400;
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setLeaving((x) => !x); return; }
    if (leaving || done || !/^[1-9]$/.test(e.key)) return;
    const b = root.current?.querySelector<HTMLButtonElement>(`[data-key="${e.key}"]`); if (b) { e.preventDefault(); b.click(); }
  };
  const shownDone = done && step ? { step, correct: done.correct && !done.skipped } : null;
  if (!step) return <div class="lr hl" data-world={p.world}><Scene world={p.world} dim /></div>;

  const cover = p.between?.(step) ?? null, takeover = !cover && !done ? p.full?.(step, (o) => { const t = performance.now() - t0.current; advance(o, Math.round(t)); }) : null;
  const faded = p.faded?.(run) ?? 0, pct = progress(run, shownDone), left = stepsLeft(run) - (done ? 1 : 0);
  return <div class="lr hl" data-world={p.world} data-kind={p.kind} data-step={step.kind} ref={root} onKeyDown={keys} onClickCapture={shield}>
    <Scene world={p.world} dim faded={faded} />
    <div class={`lr-col ${cover || takeover ? 'is-away' : ''}`} inert={leaving || !!cover || !!takeover}>
      <header class="lr-top">
        <button class="lr-close" aria-label={t('learn.exit')} data-exit onClick={() => setLeaving(true)}><Icon name="close" size={22} /></button>
        {p.bar ? p.bar(run, step, done) : <div class="lr-way">
          {p.pale && <div class="lr-pales" role="group" aria-label={t('learn.tiles')}>{p.pale.map((g) => <PaleCard key={g} id={g} coat={coats(run, g, shownDone)} size={p.pale!.length > 4 ? 42 : 48} now={glyphOf(step) === g && !isRetrieval(step)} hide={isRetrieval(step) && !done} />)}</div>}
          <div class="lr-bar"><div class="hl-progress" role="progressbar" aria-label={t('learn.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)} aria-valuetext={t('learn.left', { n: left })}><i style={{ width: `${Math.max(4, pct * 100)}%` }} /></div>
            <span class="lr-left" data-left aria-hidden="true">{t('learn.left', { n: left })}</span></div></div>}
      </header>
      {p.head ? p.head(run, step, done) : <div class="lr-guide"><span class="lr-who"><Companion mood={done ? (done.correct ? 'happy' : 'idle') : 'idle'} size={56} /></span>
        <div class="lr-bubble"><h1 tabIndex={-1} data-prompt>{promptOf(step)}</h1>{step.retry ? <span class="hl-chip">{t('learn.again')}</span> : null}</div></div>}
      <div class={`lr-paper ${done ? 'is-done' : ''}`} key={`${step.id}.${tries}`}>{!cover && !takeover && <StepView step={step} done={done} onAnswer={onAnswer} onNext={onNext} openPinyin={!!p.openPinyin} />}</div>
      <div aria-live="assertive" class="lr-live">{done && <Feedback step={step} o={done} place={p.place} onUndo={undo} onNext={() => advance(done, ms.current)} />}</div>
    </div>
    {cover}{takeover}
    {leaving && <Leave onStay={() => setLeaving(false)} onLeave={leave} />}
  </div>;
}

function Leave({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const ref = useRef<HTMLButtonElement>(null); useEffect(() => ref.current?.focus(), []);
  return <div class="lr-shade" onClick={(e) => e.target === e.currentTarget && onStay()}><div class="hl-card lr-dialog hl-pop" role="dialog" aria-modal="true" aria-labelledby="lr-leave">
    <h2 class="hl-h2" id="lr-leave">{t('learn.exitTitle')}</h2><p class="hl-body">{t('learn.exitBody')}</p>
    <button ref={ref} class="hl-btn is-primary is-wide" data-stay onClick={onStay}>{t('learn.stay')}</button><button class="hl-btn is-quiet is-wide" data-leave onClick={onLeave}>{t('learn.exit')}</button>
  </div></div>;
}

/** What to say after an answer: the right one, and one reason. */
function Feedback({ step, o, place, onNext, onUndo }: { step: Step; o: Outcome; place?: number; onNext: () => void; onUndo: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true }); document.querySelector('.lr-paper.is-done :is(.lr-options, .lr-slots)')?.scrollIntoView({ block: 'nearest' }); }, []);
  const it = itemOf(step), good = o.correct, skill = skillOf(step);
  // Back to the moment: who said this in the story. It is played once the answer itself has been heard.
  const then = !good && !o.skipped && place !== undefined ? momentOf(step, place) : undefined;
  useEffect(() => { if (!then || then.sentence.id === it?.id) return; const q = setTimeout(() => speak(then.sentence.id), 1700); return () => clearTimeout(q); }, []);
  const title = o.skipped ? t('learn.skipped') : !good ? t(skill === 'write' ? 'learn.missWrite' : 'learn.miss') : o.hinted ? t('learn.goodHelp') : o.unheard ? t('learn.goodRead') : t(`learn.good${skill[0].toUpperCase()}${skill.slice(1)}`);
  return <div class={`lr-sheet ${o.skipped ? 'is-skip' : good ? 'is-good' : 'is-bad'}`} data-feedback={o.skipped ? 'skip' : good ? 'good' : 'bad'}>
    <div class="lr-sheet-in">
      <p class="lr-verdict"><span class="lr-seal"><Icon name={good ? 'check' : 'redo'} size={20} /></span>{title}</p>
      {!o.skipped && it && skill !== 'write' && <FullItem it={it} silent={good && changesOf(it).length > 0} />}
      {!o.skipped && <Why step={step} o={o} />}
      {then && <button class="lr-moment" data-moment={then.sentence.id} onClick={() => void say(then.sentence.id)}>
        <span class="lr-momentface" aria-hidden="true"><Portrait who={faceOf(then.who, then.world)} size={56} /></span>
        <span><small>{t('learn.moment', { who: nameOf(then.who, then.world) })}</small>{then.sentence.id !== it?.id && <><b lang="zh-Hans">{then.sentence.tokens.join('')}{then.sentence.end}</b><small>{tl(then.sentence.meaning)}</small></>}</span><Icon name="sound" size={22} /></button>}
      {o.skipped && <button class="hl-btn is-quiet is-wide" data-undo onClick={onUndo}>{t('learn.writeAfterAll')}</button>}
      <button ref={btn} class={`hl-btn is-wide ${good ? 'is-good' : 'is-primary'}`} data-next onClick={onNext}>{t('learn.next')}</button>
    </div></div>;
}

function Why({ step, o }: { step: Step; o: Outcome }) {
  if (step.kind === 'tone') { const n = getGlyph(step.glyph).tone; return <p class="lr-why"><Contour tone={n} w={56} /><span><b>{toneName(n)}.</b> {t(`learn.toneWhy${n}`)}</span></p>; }
  if (step.kind === 'parts') { const g = getGlyph(step.glyph); return <p class="lr-why">{t('learn.partsAre', { a: g.parts[0], b: g.parts[1], c: g.id })}</p>; }
  const it = itemOf(step), changes = it ? changesOf(it) : [];
  // A missed sentence gets its pattern in one line. This is also how patterns without a card are met (B-008).
  if (!o.correct && it?.type === 'sentence') { const g = getGrammar(getSentence(it.id).grammar); return <p class="lr-why lr-note"><span><b>{tl(g.title)}:</b> {patternText(g.pattern)}</span></p>; }
  if (o.correct) return it && changes.length ? <ToneNotes it={it} rules={changes} /> : null;
  if ((step.kind === 'choose' || step.kind === 'cloze') && o.given) {
    const type = step.kind === 'cloze' ? 'glyph' : step.item.type, right = step.kind === 'cloze' ? solution(step) as string : step.item.id;
    if (type === 'sentence') return null;
    const m = tl(type === 'glyph' ? getGlyph(o.given).meaning : getWord(o.given).meaning);
    let extra = '';
    if (type === 'glyph') {
      const a = getGlyph(o.given), b = getGlyph(right), flat = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      extra = step.kind === 'choose' && step.ask === 'sound' && flat(a.pinyin) === flat(b.pinyin) ? t('learn.sameSound') : step.kind === 'choose' && step.want === 'char' && step.ask !== 'sound' && LOOKALIKES.some((x) => x.includes(a.id) && x.includes(b.id)) && a.strokes !== b.strokes ? t('learn.strokesDiffer', { a: a.id, x: a.strokes, b: b.id, y: b.strokes }) : '';
    }
    return <p class="lr-why">{t('learn.youPicked', { c: o.given, m })} {extra}</p>;
  }
  return null;
}

// The long note for a tone rule is shown the first time the rule turns up. After that one line is enough.
const TOLD = 'hanling.tone.rules';
const told = (): string[] => { try { return JSON.parse(localStorage.getItem(TOLD) ?? '[]') ?? []; } catch { return []; } };
/** A tone that changes in speech: the dictionary line, the spoken line with the change marked, and why. */
function ToneNotes({ it, rules }: { it: ItemRef; rules: ToneRule[] }) {
  const [fresh] = useState(() => rules.find((r) => !told().includes(r)));
  useEffect(() => { if (fresh) try { localStorage.setItem(TOLD, JSON.stringify([...told(), fresh])); } catch { /* private window: told again next time */ } }, []);
  return <div class="lr-why lr-tones" data-rules={rules.join(' ')}><ToneChange it={it} />
    {(fresh ? [fresh] : rules.slice(0, 2)).map((r) => { const n = toneNote(r); return fresh ? <p key={r}><b>{tl(n.title)}.</b> {tl(n.explain)}</p> : <p key={r}>{tl(n.line)}</p>; })}</div>;
}
