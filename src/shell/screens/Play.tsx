// Hosts a level from another lane: loads it, catches its crashes, takes in its result.
import { Component, type ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { BrushLevel, Level, LevelResult } from '@/contract/types';
import { Companion } from '@/art';
import { music, stopVoice } from '@/audio';
import { allLevels, getGlyph, getWorld } from '@/content';
import { t } from '@/i18n';
import { report } from '../errors';
import { useModule } from '../lazy';
import { back, swap } from '../router';
import { story } from '../parts';
import { beatsAt } from '../story';
import { dueNow, fadedness, recordResult, save } from '../store';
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
  if (!level) return null;

  const world = getWorld(level.world), boss = level.kind === 'boss';
  const beats = (when: 'boss-intro' | 'boss-outro') => (boss ? beatsAt(story, level.world, when).filter((b) => !save.value.story.includes(b.id)) : []);
  const intro = done ? [] : beats('boss-intro'), outro = done?.r.passed ? beats('boss-outro') : [];
  if (intro.length) return <StoryPlayer key="intro" beats={intro} faded={0.5} onDone={() => undefined} />;
  if (outro.length) return <StoryPlayer key="outro" beats={outro} faded={fadedness(save.value, world.levels, [])} onDone={() => undefined} />;
  const leave = () => back();
  const finish = (r: LevelResult) => setDone((old) => old ?? { r, news: recordResult({ ...r, levelId: level.id }, 'level') });
  if (done) {
    return <ResultScreen level={level} result={done.r} news={done.news} onRetry={() => { setDone(null); setAttempt((n) => n + 1); }} />;
  }
  return (
    <div class="screen host" data-world={level.world} key={attempt}>
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}><OneLevel level={level} mod={mod} onDone={finish} onExit={leave} /></Boundary>
      )}
    </div>
  );
}

function OneLevel({ level, mod, onDone, onExit }: { level: Level; mod: object; onDone: (r: LevelResult) => void; onExit: () => void }) {
  const m = mod as typeof import('@/learn') & typeof import('@/puzzle');
  switch (level.kind) {
    case 'puzzle': return <m.PuzzleScreen level={level} onDone={onDone} onExit={onExit} />;
    case 'lesson': return <m.LessonScreen level={level} onDone={onDone} onExit={onExit} />;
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
  if (!level) return null;
  const leave = () => back({ at: 'scroll', glyph });
  return (
    <div class="screen host" data-world={level.world}>
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}>
          <mod.BrushScreen level={level} onExit={leave} onDone={(r) => {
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
  if (!items.length) return null;
  const leave = () => back({ at: 'recall' });
  return (
    <div class="screen host" data-world="w1">
      {!mod ? <Waiting failed={failed} retry={retry} /> : (
        <Boundary onCrash={() => { toast(t('shell.crashed')); leave(); }}><mod.RecallScreen items={items} onDone={onDone} onExit={leave} /></Boundary>
      )}
    </div>
  );
}
