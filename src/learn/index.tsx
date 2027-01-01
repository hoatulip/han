// Learning screens. Owned by the learn lane. Signatures are the contract.
import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Guardian, Icon, Scene } from '@/art';
import { sfx, unlockAudio } from '@/audio';
import type { BossLevel, BrushLevel, LessonLevel, LevelResult, ReviewEvent, ScreenProps, Skill } from '@/contract/types';
import { allLevels, getWorld } from '@/content';
import { locale, t, tl } from '@/i18n';
import { BOSSES, type Attack } from './bosses';
import { buildBoss, buildBrush, buildRecall, buildSession, historyBefore, result, seedOf, type Run, type Step } from './session';
import { Session } from './ui/Session';
import './learn.css';

export { Hanzi } from './Hanzi';
export { WriteCast, WritePad, type WriteCastProps, type WriteCastResult, type WriteMode, type WriteOutcome, type WritePadProps } from './strokes/WriteCast';

// A new order of questions each time a level is opened. ?seed=7 fixes it, for the harness.
let opened = 0;
const newSeed = (id: string) => { const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search + '&' + location.hash.split('?')[1]).get('seed'); return q ? +q : seedOf(`${id}${Date.now()}${opened++}`); };

export function LessonScreen({ level, onDone, onExit }: ScreenProps<LessonLevel>): JSX.Element {
  const { steps, learned, first } = useMemo(() => { const h = historyBefore(level, locale.peek()); return { steps: buildSession(level, h, newSeed(level.id)), learned: level.glyphs.filter((g) => !h.glyphs.includes(g)), first: h.lessons === 0 }; }, [level]);
  return <Session kind="lesson" steps={steps} world={level.world} openPinyin={first} onExit={onExit} onFinish={(run) => onDone(result(level, run, learned))} />;
}

export function BrushScreen({ level, onDone, onExit }: ScreenProps<BrushLevel>): JSX.Element {
  const steps = useMemo(() => buildBrush(level, historyBefore(level, locale.peek()), newSeed(level.id)), [level]);
  return <Session kind="brush" steps={steps} world={level.world} onExit={onExit} onFinish={(run) => onDone(result(level, run))} />;
}

const tellKey: Record<Attack, string> = { read: 'atkRead', listen: 'atkListen', order: 'atkOrder', parts: 'atkParts', missing: 'atkMissing', cloze: 'atkCloze' };
export function BossScreen({ level, onDone, onExit }: ScreenProps<BossLevel>): JSX.Element {
  const spec = BOSSES[level.world], name = tl(getWorld(level.world).guardian);
  const steps = useMemo(() => buildBoss(level, historyBefore(level, locale.peek()), newSeed(level.id), spec), [level]);
  const [seen, setSeen] = useState(-1), [over, setOver] = useState<Run | null>(null);
  const finish = steps[steps.length - 1] as Extract<Step, { kind: 'write' }>;
  const healed = (run: Run) => Math.min(1, run.answers.filter((a) => a.correct).length / run.planned);
  if (over) return <BossEnd world={level.world} name={name} glyph={finish.glyph} onNext={() => onDone(result(level, over))} />;
  return <Session kind="boss" steps={steps} world={level.world} onExit={onExit} onFinish={setOver}
    head={(run, step, done) => {
      const good = healed(run) + (done?.correct ? 1 / run.planned : 0), small = step.kind === 'write' || step.kind === 'missing';
      return <div class={`lr-boss ${small ? 'is-small' : ''} ${done ? (done.correct ? 'is-hit' : 'is-tell') : ''}`}>
        <span class="lr-bossart"><Guardian world={level.world} hp={Math.max(0, 1 - good)} mood={done?.correct ? 'wow' : 'idle'} size={small ? 76 : 128} /></span>
        <div class="lr-bosstext"><h1 tabIndex={-1} data-prompt>{step.phase === 2 ? t('learn.bossFinish') : t(`learn.${tellKey[attackOf(step)]}`)}</h1>
          <div class="hl-progress is-sun" role="progressbar" aria-label={t('learn.bossCalmness')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(good * 100)}><i style={{ width: `${Math.max(4, good * 100)}%` }} /></div><span class="lr-bossname">{name}</span></div>
      </div>;
    }}
    between={(step) => {
      const ph = step.phase ?? 0; if (step.retry || ph <= seen) return null;
      return <Turn world={level.world} title={t(ph === 0 ? 'learn.bossTell' : ph === 1 ? 'learn.bossTwist' : 'learn.bossFinish', { g: name })} text={ph === 2 ? '' : t(`learn.${tellKey[ph === 0 ? spec.attack : spec.twist]}`)} hp={1 - ph * 0.4} onNext={() => { unlockAudio(); setSeen(ph); }} />;
    }} />;
}
/** The attack a step belongs to, so its line always matches the task even when a round fell back to reading. */
const attackOf = (s: Step): Attack => (s.kind === 'missing' ? 'missing' : s.kind === 'parts' ? 'parts' : s.kind === 'cloze' ? 'cloze' : s.kind === 'order' || s.kind === 'word' ? 'order' : s.kind === 'choose' && s.ask === 'sound' ? 'listen' : 'read');

function Turn(p: { world: BossLevel['world']; title: string; text: string; hp: number; onNext: () => void }) {
  const b = useRef<HTMLButtonElement>(null); useEffect(() => { b.current?.focus({ preventScroll: true }); }, [p.title]);
  return <div class="lr-turn" role="dialog" aria-modal="true" aria-labelledby="lr-turn"><span class="lr-turnart"><Guardian world={p.world} hp={p.hp} size={230} /></span>
    <div class="hl-card lr-turncard hl-rise"><h2 class="hl-h2" id="lr-turn">{p.title}</h2>{p.text && <p class="hl-body">{p.text}</p>}<button ref={b} class="hl-btn is-primary is-wide" data-primary data-turn onClick={p.onNext}>{t('learn.next')}</button></div></div>;
}
function BossEnd(p: { world: BossLevel['world']; name: string; glyph: string; onNext: () => void }) {
  useEffect(() => sfx('win'), []);
  return <div class="lr hl" data-world={p.world}><Scene world={p.world} /><Turn world={p.world} title={t('learn.bossDone', { g: p.name })} text={t('learn.bossThanks', { c: p.glyph })} hp={0} onNext={p.onNext} /></div>;
}

/** Recall: a short mixed session over items that are due. Used by the shell for the daily recall. */
export function RecallScreen(p: { items: { itemId: string; itemType: ReviewEvent['itemType']; skill: Skill }[]; onDone: (r: LevelResult) => void; onExit: () => void }): JSX.Element {
  const steps = useMemo(() => {
    // Everything in lessons up to the furthest due item counts as taught.
    const ids = new Set(p.items.map((x) => x.itemId)), last = allLevels.reduce((m, l, i) => (l.kind === 'lesson' && [...l.glyphs, ...l.words, ...l.sentences].some((x) => ids.has(x)) ? i : m), -1);
    const h = historyBefore(allLevels[Math.min(allLevels.length - 1, last + 1)] ?? allLevels[0], locale.peek());
    return buildRecall(p.items, h, newSeed('recall'));
  }, []);
  if (!steps.length) return <div class="lr hl"><Scene world="home" dim /><div class="lr-col lr-empty"><p class="hl-h3">{t('learn.recallEmpty')}</p><button class="hl-btn is-primary" data-primary onClick={p.onExit}><Icon name="back" size={20} /><span>{t('learn.back')}</span></button></div></div>;
  return <Session kind="recall" steps={steps} world="w1" onExit={p.onExit} onFinish={(run) => p.onDone(result({ id: 'recall' }, run))} />;
}
