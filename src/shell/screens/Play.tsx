// Hosts a level from another lane: loads it, catches its crashes, takes in its result.
import { Component, type ComponentChildren, type JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { BrushLevel, Level, LessonLevel, LevelResult, ReviewEvent, ScreenProps } from '@/contract/types';
import { Companion } from '@/art';
import { music, stopVoice } from '@/audio';
import { allLevels, getGlyph, getWorld, storyBeats } from '@/content';
import { t } from '@/i18n';
import { report } from '../errors';
import { useModule } from '../lazy';
import { LandLight } from '../parts';
import { partyFor } from '../party';
import { settle } from '../settle';
import { back, holdBack, swap } from '../router';
import { beatsAt } from '../story';
import { dueNow, fadedness, isPassed, isWalkedRound, recordLeft, recordLoss, recordResult, save } from '../store';
import { toast } from '../ui/bits';
import { ResultScreen } from './Result';
import { StoryPlayer } from './Story';

/** A crash in a level sends the learner back to the map with a kind word. Progress made before it is already saved. */
export class Boundary extends Component<{ children: ComponentChildren; onCrash: () => void; fallback?: ComponentChildren }, { broken: boolean }> {
  override state = { broken: false };
  override componentDidCatch(e: unknown) {
    report('crash', e);
    this.setState({ broken: true });
    this.props.onCrash();
  }
  override render() { return this.state.broken ? this.props.fallback ?? null : this.props.children; }
}

/** The way out of a level halfway: keeps the answers given so far, once, however often the button is tapped. `turn` is the attempt. */
function useExit(go: () => void, turn = 0): (soFar?: ReviewEvent[]) => void {
  const kept = useRef(-1);
  return (soFar) => {
    if (kept.current !== turn) { kept.current = turn; recordLeft(soFar); }
    go();
  };
}

/** The phone's own back button inside a level does what the level's way out does. Screens mark that button with `data-exit`, and the one
 *  that confirms with `data-leave`. So the first press asks, if the level asks, and a second press leaves: nobody is ever held here. */
function useBackButton(active: boolean, exit: () => void) {
  const now = useRef(exit);
  now.current = exit;
  useEffect(() => active ? holdBack(() => {
    const button = ['[data-leave]', '[data-exit]', 'button'].map((q) => document.querySelector<HTMLElement>(`.host ${q}`)).find(Boolean);
    if (button) button.click(); else now.current();
  }) : undefined, [active]);
}

/** A board has no question of its own, so the shell asks once something has been moved. Lessons ask by themselves. */
function LeaveBoard({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const stay = useRef<HTMLButtonElement>(null);
  useEffect(() => stay.current?.focus(), []);
  return (
    <div class="leave" role="dialog" aria-modal="true" aria-labelledby="leave-title" onClick={(e) => e.target === e.currentTarget && onStay()} onKeyDown={(e) => { if (e.key === 'Escape') onStay(); }}>
      <div class="hl-card hl-pop"><h2 class="hl-h2" id="leave-title">{t('shell.leaveTitle')}</h2><p class="hl-body">{t('shell.leaveBody')}</p>
        <button class="hl-btn is-primary is-wide" ref={stay} data-stay onClick={onStay}>{t('shell.stay')}</button><button class="hl-btn is-quiet is-wide" data-leave onClick={onLeave}>{t('shell.leave')}</button></div>
    </div>
  );
}

export function Waiting({ failed, retry }: { failed: boolean; retry: () => void }) {
  return (
    <div class="waiting" role="status">
      <Companion mood={failed ? 'sad' : 'idle'} size={120} />
      <p class="hl-body">{t(failed ? 'shell.loadFailed' : 'shell.loading')}</p>
      {failed && <div class="row"><button class="hl-btn is-primary" onClick={retry}>{t('shell.tryAgain')}</button><button class="hl-btn" onClick={() => back()}>{t('shell.toMap')}</button></div>}
    </div>
  );
}

export function PlayScreen({ levelId }: { levelId: string }) {
  const level = allLevels.find((l) => l.id === levelId);
  const { mod, failed, retry } = useModule(level?.kind === 'puzzle' ? 'puzzle' : 'learn');
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<{ r: LevelResult; news: ReturnType<typeof recordResult> } | null>(null);

  useEffect(() => { if (!level) { toast(t('shell.noLevel')); swap({ at: 'map' }); } }, [level]);
  useEffect(() => { if (level && !done) music.play(level.kind === 'boss' ? 'boss' : level.world); }, [level, done]);
  useEffect(() => stopVoice, []);
  const leave = () => back();
  const exit = useExit(leave, attempt);
  const moved = useRef(false), [asking, setAsking] = useState<{ soFar?: ReviewEvent[] } | null>(null);
  useEffect(() => { moved.current = false; settle(); }, [attempt, !!mod]);
  const losses = useRef(0);                                            // told by the board during this visit
  const unseen = (when: 'boss-intro' | 'boss-outro') => (level?.kind === 'boss' ? beatsAt(storyBeats, level.world, when).find((b) => !save.value.story.includes(b.id)) : undefined);
  // The page was closed while a woken guardian spoke: the map picks the story up there.
  const cut = useRef(!!level && isPassed(save.value, level.id) && !!unseen('boss-outro')).current && !done;
  useEffect(() => { if (cut) swap({ at: 'map' }); }, [cut]);
  const intro = done ? undefined : unseen('boss-intro'), outro = done?.r.passed ? unseen('boss-outro') : undefined;
  useBackButton(!!level && !!mod && !done && !intro && !cut, exit);
  if (!level || cut) return null;
  if (intro) return <StoryPlayer key={intro.id} beat={intro} faded={fadedness(save.value, getWorld(level.world).levels)} onDone={() => undefined} />;
  if (outro) return <StoryPlayer key={outro.id} beat={outro} onDone={() => undefined} />;
  const finish = (r: LevelResult) => {
    const told = losses.current;
    losses.current = 0;
    const news = recordResult({ ...r, levelId: level.id }, 'level', Date.now(), told > 0 && !r.passed);
    // The board has its own screen for a loss, with every choice on it. Do not ask twice.
    if (level.kind === 'puzzle' && !r.passed) { if (isWalkedRound(save.value, level) && !isPassed(save.value, level.id)) toast(t('shell.roadOpen')); leave(); return; }
    setDone((old) => old ?? { r, news });
  };
  if (done) {
    return <ResultScreen level={level} result={done.r} news={done.news} onRetry={() => { setDone(null); setAttempt((n) => n + 1); }} />;
  }
  const board = level.kind === 'puzzle';
  const touch = (e: Event) => { if (!(e.target as Element).closest?.('[data-exit], [data-stay], [data-leave]')) moved.current = true; };
  const way = (soFar?: ReviewEvent[]) => { if (board && moved.current) setAsking({ soFar }); else exit(soFar); };
  return (
    <div class="screen host" data-world={level.world} key={attempt} onPointerDownCapture={touch} onKeyDownCapture={touch}>
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}><LandLight.Provider value={level.kind === 'boss' ? 0 : fadedness(save.value, getWorld(level.world).levels)}>
          <OneLevel level={level} mod={mod} onDone={finish} onExit={way} onLost={() => { losses.current++; recordLoss(level.id); }} /></LandLight.Provider></Boundary>
      )}
      {asking && <LeaveBoard onStay={() => setAsking(null)} onLeave={() => exit(asking.soFar)} />}
    </div>
  );
}

/** `written`: what was already written by hand in the opening. A lesson that knows the prop can begin with "you know this one". */
type Lesson = (p: ScreenProps<LessonLevel> & { written?: string[] }) => JSX.Element;
function OneLevel({ level, mod, onDone, onExit, onLost }: { level: Level; mod: object; onDone: (r: LevelResult) => void; onExit: (soFar?: ReviewEvent[]) => void; onLost: () => void }) {
  const m = mod as typeof import('@/learn') & typeof import('@/puzzle');
  switch (level.kind) {
    case 'puzzle': return <m.PuzzleScreen level={level} onDone={onDone} onExit={onExit} onLost={onLost} party={partyFor(level)} />;
    case 'lesson': { const Screen = m.LessonScreen as Lesson; return <Screen level={level} onDone={onDone} onExit={onExit} written={save.value.written} />; }
    case 'brush': return <m.BrushScreen level={level} onDone={onDone} onExit={onExit} />;
    case 'boss': return <m.BossScreen level={level} onDone={onDone} onExit={onExit} />;
  }
}

/** Writing practice for one character, opened from the scroll. */
export function WriteScreen({ glyph }: { glyph: string }) {
  const { mod, failed, retry } = useModule('learn');
  const level = useMemo<BrushLevel | null>(() => {
    try { const g = getGlyph(glyph); return { kind: 'brush', id: `practice-${g.id}`, world: g.world ?? 'w1', glyphs: [g.id] }; } catch { return null; }
  }, [glyph]);
  useEffect(() => { if (!level) swap({ at: 'scroll' }); }, [level]);
  useEffect(() => stopVoice, []);
  const leave = () => back({ at: 'scroll', glyph });
  const exit = useExit(leave);
  useBackButton(!!level && !!mod, exit);
  if (!level) return null;
  return (
    <div class="screen host" data-world={level.world}>
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}>
          <mod.BrushScreen level={level} onExit={exit} onDone={(r) => {
            recordResult({ ...r, learned: [] }, 'practice');
            if (r.passed) toast(t('shell.practised', { x: glyph }));
            leave();
          }} />
        </Boundary>
      )}
    </div>
  );
}

/** The recall session. The list is fixed when it starts, so answers do not shuffle what is left. */
export function RecallGo({ onDone }: { onDone: (r: LevelResult) => void }) {
  const { mod, failed, retry } = useModule('learn');
  const items = useMemo(() => {
    const now = Date.now(), due = dueNow(save.value, now);
    return (due.length ? due : Object.values(save.value.cards).sort((a, b) => a.due - b.due).slice(0, 8))
      .map(({ itemId, itemType, skill }) => ({ itemId, itemType, skill }));
  }, []);
  useEffect(() => { if (!items.length) swap({ at: 'recall' }); }, []);
  useEffect(() => stopVoice, []);
  const leave = () => back({ at: 'recall' });
  const exit = useExit(leave);
  useBackButton(!!items.length && !!mod, exit);
  if (!items.length) return null;
  return (
    <div class="screen host" data-world="w1">
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}><mod.RecallScreen items={items} onDone={onDone} onExit={exit} /></Boundary>
      )}
    </div>
  );
}
