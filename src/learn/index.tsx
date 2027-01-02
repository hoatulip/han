// Learning screens. Owned by the learn lane. Signatures are the contract.
import type { JSX } from 'preact';
import { useMemo } from 'preact/hooks';
import { Icon, Scene } from '@/art';
import type { BossLevel, BrushLevel, LessonLevel, LevelResult, ReviewEvent, ScreenProps, Skill } from '@/contract/types';
import { allLevels } from '@/content';
import { locale, t } from '@/i18n';
import { save } from '@/shell/store';
import { buildBrush, buildRecall, buildSession, historyBefore, neverAsked, RECALL_MAX, result, seedOf, waysUsed } from './session';
import { BossScreen as Fight } from './ui/Boss';
import { Session } from './ui/Session';
import './learn.css';

export { Hanzi } from './Hanzi';
export { WriteCast, WritePad, type WriteCastProps, type WriteCastResult, type WriteMode, type WriteOutcome, type WritePadProps } from './strokes/WriteCast';

// A new order of questions each time a level is opened. ?seed=7 fixes it, for the harness.
let opened = 0;
const fixedSeed = (): number | undefined => { const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search + '&' + location.hash.split('?')[1]).get('seed'); return q ? +q : undefined; };
const newSeed = (id: string): number => fixedSeed() ?? seedOf(`${id}${Date.now()}${opened++}`);

export function LessonScreen({ level, onDone, onExit, written }: ScreenProps<LessonLevel> & { written?: string[] }): JSX.Element {
  const { steps, learned, first } = useMemo(() => { const h = historyBefore(level, locale.peek()); return { steps: buildSession(level, h, newSeed(level.id), written), learned: level.glyphs.filter((g) => !h.glyphs.includes(g)), first: h.lessons === 0 }; }, [level]);
  return <Session kind="lesson" place={placeOf(level.id)} pale={level.glyphs} steps={steps} world={level.world} openPinyin={first} onExit={onExit} onFinish={(run) => onDone(result(level, run, learned))} />;
}

export function BrushScreen({ level, onDone, onExit }: ScreenProps<BrushLevel>): JSX.Element {
  const steps = useMemo(() => buildBrush(level, historyBefore(level, locale.peek()), newSeed(level.id)), [level]);
  return <Session kind="brush" steps={steps} world={level.world} onExit={onExit} onFinish={(run) => onDone(result(level, run))} />;
}

export function BossScreen(p: ScreenProps<BossLevel>): JSX.Element {
  const seed = useMemo(() => newSeed(p.level.id), [p.level]);
  return <Fight {...p} seed={seed} />;
}

// How each item was asked last time. Losing this only costs a little variety, so it stays out of the save file.
const LAST = 'hanling.recall.ways';
const lastWays = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(LAST) ?? '{}') ?? {}; } catch { return {}; } };
const keepWays = (w: Record<string, string>) => { try { localStorage.setItem(LAST, JSON.stringify({ ...lastWays(), ...w })); } catch { /* private window */ } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const placeOf = (id: string) => allLevels.findIndex((l) => l.id === id);

/** Recall: a short mixed session over items that are due. Used by the shell for the daily recall. */
export function RecallScreen(p: { items: { itemId: string; itemType: ReviewEvent['itemType']; skill: Skill }[]; onDone: (r: LevelResult) => void; onExit: (soFar?: ReviewEvent[]) => void }): JSX.Element {
  const { steps, place } = useMemo(() => {
    // Everything in lessons up to the furthest due item counts as taught.
    const ids = new Set(p.items.map((x) => x.itemId)), last = allLevels.reduce((m, l, i) => (l.kind === 'lesson' && [...l.glyphs, ...l.words, ...l.sentences].some((x) => ids.has(x)) ? i : m), -1);
    const h = historyBefore(allLevels[Math.min(allLevels.length - 1, last + 1)] ?? allLevels[0], locale.peek());
    return { steps: buildRecall([...p.items, ...neverAsked(h, (k) => k in save.peek().cards, Math.min(4, RECALL_MAX - p.items.length))], h, fixedSeed() ?? seedOf(`recall ${today()}`), lastWays()), place: last + 1 };
  }, []);
  if (!steps.length) return <div class="lr hl"><Scene world="home" dim /><div class="lr-col lr-empty"><p class="hl-h3">{t('learn.recallEmpty')}</p><button class="hl-btn is-primary" data-primary onClick={() => p.onExit()}><Icon name="back" size={20} /><span>{t('learn.back')}</span></button></div></div>;
  return <Session kind="recall" place={place} steps={steps} world="w1" onExit={p.onExit} onFinish={(run) => { keepWays(waysUsed(steps)); p.onDone(result({ id: 'recall' }, run)); }} />;
}
