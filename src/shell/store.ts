// Saved progress. Owned by the shell lane.
// Everything a learner would be sad to lose lives in one versioned object. Storage can fail at any time (private tabs,
// sandboxed frames, full disks), so every access is guarded and the game keeps running from memory.
import { computed, signal } from '@preact/signals';
import type { Level, LevelResult, Locale, ReviewEvent, Skill } from '@/contract/types';
import { applyReview, dueItems, type SkillCard } from '@/learn/srs';

export const SAVE_KEY = 'hanling.save';
export const BROKEN_KEY = 'hanling.save.broken';
export const VERSION = 1;

export type Motion = 'device' | 'less' | 'full';
export type TextSize = 'normal' | 'large' | 'largest';
export interface LevelSave { stars: 0 | 1 | 2 | 3; passed: boolean; best: number; plays: number }
export interface Settings { sfx: number; music: number; voice: number; muted: boolean; motion: Motion; text: TextSize; lines: 'letters' | 'whole' }
export interface Save {
  v: number;
  locale: Locale | null;              // null until the learner has chosen or confirmed it
  welcomed: boolean;                  // has lifted the first sun
  levels: Record<string, LevelSave>;
  met: Record<string, number>;        // glyph id -> when it was befriended
  cards: Record<string, SkillCard>;
  days: string[];                     // local dates practised, "2027-01-31", oldest first
  recalls: string[];                  // local dates on which a recall was finished
  written: string[];                  // glyph ids already written by hand in the opening, so lesson one need not begin from zero
  arrived: string[];                  // worlds whose title card has been shown
  story: string[];                    // story beats already seen
  settings: Settings;
}

export const blankSave = (): Save => ({
  v: VERSION, locale: null, welcomed: false, levels: {}, met: {}, cards: {}, days: [], recalls: [], written: [], arrived: [], story: [],
  settings: { sfx: 0.7, music: 0.35, voice: 1, muted: false, motion: 'device', text: 'normal', lines: 'letters' },
});

// ---------- reading what may be old, damaged or edited by hand ----------
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const num = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
const oneOf = <T,>(x: unknown, list: readonly T[], d: T): T => (list.includes(x as T) ? (x as T) : d);
const dates = (x: unknown): string[] =>
  [...new Set(Array.isArray(x) ? x.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)) : [])].sort().slice(-400);
const ids = (x: unknown): string[] => [...new Set(Array.isArray(x) ? x.filter((d): d is string => typeof d === 'string' && safeKey(d)) : [])];
const safeKey = (k: string) => k.length > 0 && k.length < 60 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
const entries = (x: unknown) => Object.entries(obj(x)).filter(([k]) => safeKey(k));

/** Each step takes the save from version n to n + 1. Add a step here whenever the shape changes; never edit an old one. */
const migrations: Record<number, (s: Record<string, unknown>) => Record<string, unknown>> = {
  0: (s) => ({ ...s, v: 1 }),
};

/** Turns anything into a valid save. Returns null only when it is not a save at all. */
export function readSave(raw: unknown): Save | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  let s = raw as Record<string, unknown>;
  if (!('levels' in s) && !('cards' in s) && !('settings' in s)) return null;
  for (let v = num(s.v, 0, 1e6, 0); v < VERSION; v++) s = migrations[v]!(s);
  const d = blankSave(), set = obj(s.settings);
  const levels: Save['levels'] = {};
  for (const [id, x] of entries(s.levels)) {
    const l = obj(x);
    const stars = Math.round(num(l.stars, 0, 3, 0)) as 0 | 1 | 2 | 3;
    levels[id] = { stars, passed: l.passed === true || stars > 0, best: num(l.best, 0, 1e9, 0), plays: Math.round(num(l.plays, 0, 1e6, 1)) };
  }
  const met: Save['met'] = {};
  for (const [id, at] of entries(s.met)) met[id] = num(at, 0, 8e15, 0);
  const cards: Save['cards'] = {};
  for (const [k, x] of entries(s.cards)) {
    const c = obj(x);
    const itemId = c.itemId, skill = oneOf<Skill | null>(c.skill, ['read', 'listen', 'write', 'build'], null);
    const itemType = oneOf<ReviewEvent['itemType'] | null>(c.itemType, ['glyph', 'word', 'sentence'], null);
    if (typeof itemId !== 'string' || !skill || !itemType) continue;
    cards[k] = { itemId, itemType, skill, due: num(c.due, 0, 8e15, 0), card: c.card };
  }
  return {
    v: VERSION, locale: oneOf<Locale | null>(s.locale, ['en', 'vi'], null), welcomed: s.welcomed === true,
    levels, met, cards, days: dates(s.days), recalls: dates(s.recalls),
    written: ids(s.written), arrived: ids(s.arrived), story: ids(s.story),
    settings: {
      sfx: num(set.sfx, 0, 1, d.settings.sfx), music: num(set.music, 0, 1, d.settings.music), voice: num(set.voice, 0, 1, d.settings.voice),
      muted: set.muted === true, motion: oneOf(set.motion, ['device', 'less', 'full'] as const, 'device'),
      text: oneOf(set.text, ['normal', 'large', 'largest'] as const, 'normal'), lines: oneOf(set.lines, ['letters', 'whole'] as const, 'letters'),
    },
  };
}

/** Joins two saves without losing anything from either: used for imports and for two open tabs. `b` wins on preferences. */
export function mergeSaves(a: Save, b: Save): Save {
  const levels = { ...a.levels };
  for (const [id, l] of Object.entries(b.levels)) {
    const o = levels[id];
    levels[id] = o ? { stars: Math.max(o.stars, l.stars) as 0 | 1 | 2 | 3, passed: o.passed || l.passed, best: Math.max(o.best, l.best), plays: Math.max(o.plays, l.plays) } : l;
  }
  const met = { ...b.met };
  for (const [id, at] of Object.entries(a.met)) met[id] = id in met ? Math.min(met[id]!, at) : at;
  const seen = (c: SkillCard) => num(obj(c.card).last_review, 0, 8e15, 0);
  const cards = { ...a.cards };
  for (const [k, c] of Object.entries(b.cards)) if (!cards[k] || seen(c) >= seen(cards[k]!)) cards[k] = c;
  return {
    v: VERSION, locale: b.locale ?? a.locale, welcomed: a.welcomed || b.welcomed, levels, met, cards,
    days: dates([...a.days, ...b.days]), recalls: dates([...a.recalls, ...b.recalls]),
    written: ids([...a.written, ...b.written]), arrived: ids([...a.arrived, ...b.arrived]), story: ids([...a.story, ...b.story]), settings: b.settings,
  };
}

// ---------- storage ----------
/** False when this browser refuses to keep anything; settings says so and offers the progress file. */
export const storageWorks = signal(true);

function disk<T>(fn: (s: Storage) => T, fallback: T): T {
  try { return fn(window.localStorage); } catch { storageWorks.value = false; return fallback; }
}

function load(): Save {
  const text = disk((s) => s.getItem(SAVE_KEY), null);
  if (text === null) { disk((s) => { s.setItem('hanling.probe', '1'); s.removeItem('hanling.probe'); }, undefined); return blankSave(); }
  try {
    const s = readSave(JSON.parse(text));
    if (s) return s;
  } catch { /* fall through */ }
  // Keep the unreadable copy so it can be rescued by hand, and start fresh rather than fail.
  disk((s) => s.setItem(BROKEN_KEY, text), undefined);
  return blankSave();
}

export const save = signal<Save>(load());

let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;
export function flush(): void {
  clearTimeout(timer); timer = undefined;
  if (!dirty) return;
  dirty = false;
  const text = JSON.stringify(save.value);
  disk((s) => s.setItem(SAVE_KEY, text), undefined);
}
/** The one way to change progress. Writes are batched: a busy level can record dozens of answers a second. */
export function update(change: (s: Save) => Partial<Save>): void {
  save.value = { ...save.value, ...change(save.value) };
  dirty = true;
  timer ??= setTimeout(flush, 400);
}

if (typeof window !== 'undefined') {
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  // A second tab saved something: take it in, so the last tab to close does not undo it.
  addEventListener('storage', (e) => {
    if (e.key !== SAVE_KEY || !e.newValue) return;
    try { const s = readSave(JSON.parse(e.newValue)); if (s) save.value = mergeSaves(save.value, s); } catch { /* ignore */ }
  });
}

// ---------- events ----------
/** The learner's own calendar day, not UTC. */
export const dayOf = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const counted = new WeakSet<ReviewEvent>();
const applyAll = (s: Save, events: ReviewEvent[], now: number): Pick<Save, 'cards' | 'days'> => {
  let cards = s.cards, any = false;
  for (const e of events) {
    // A screen may both call recordReview and return the same event in its result. It counts once.
    if (!e || typeof e !== 'object' || counted.has(e)) continue;
    counted.add(e); any = true;
    cards = applyReview(cards, e, now);
  }
  return { cards, days: any ? dates([...s.days, dayOf(now)]) : s.days };
};

/** Every answer anywhere in the game goes through here so recall can be scheduled. */
export function recordReview(e: ReviewEvent, now = Date.now()): void { update((s) => applyAll(s, [e], now)); }

/** Takes in a finished level. Returns what is new, for the celebration. */
export function recordResult(r: LevelResult, kind: 'level' | 'practice' | 'recall', now = Date.now(), counted = false): { newSpirits: string[]; bestStars: boolean; firstPass: boolean } {
  const old = save.value.levels[r.levelId];
  const newSpirits = r.learned.filter((id, i) => !(id in save.value.met) && r.learned.indexOf(id) === i);
  update((s) => {
    const met = { ...s.met };
    for (const id of newSpirits) met[id] = now;
    const next: Partial<Save> = { ...applyAll(s, r.reviews, now), met };
    if (kind === 'level') next.levels = { ...s.levels, [r.levelId]: {
      stars: Math.max(old?.stars ?? 0, r.stars) as 0 | 1 | 2 | 3, passed: (old?.passed ?? false) || r.passed,
      best: Math.max(old?.best ?? 0, r.score), plays: (old?.plays ?? 0) + (counted ? 0 : 1) } };
    if (kind === 'level' || kind === 'recall') next.days = dates([...(next.days ?? s.days), dayOf(now)]);
    if (kind === 'recall') next.recalls = dates([...s.recalls, dayOf(now)]);
    return next;
  });
  return { newSpirits, bestStars: r.stars > (old?.stars ?? 0), firstPass: r.passed && !old?.passed };
}

/** A level was left halfway. What was answered still counts for recall. The level is not played, nothing is met, the day is not marked. */
export function recordLeft(soFar: ReviewEvent[] | undefined, now = Date.now()): void {
  if (Array.isArray(soFar) && soFar.length) update((s) => ({ cards: applyAll(s, soFar, now).cards }));
}

/** A board was lost and the player may try again on the spot. Counted at once, so closing the page cannot undo it. */
export const recordLoss = (id: string) => update((s) => {
  const old = s.levels[id] ?? { stars: 0 as const, passed: false, best: 0, plays: 0 };
  return { levels: { ...s.levels, [id]: { ...old, plays: old.plays + 1 } } };
});

export const setSettings = (x: Partial<Settings>) => update((s) => ({ settings: { ...s.settings, ...x } }));

// ---------- reading progress ----------
/** ?unlock=all opens every level, for testers and the harness. It is never saved. */
export const unlockEverything = signal(false);

export const isPassed = (s: Save, id: string) => s.levels[id]?.passed === true;
/** Two tries at a board are enough: after that it no longer stands in the way, won or not. */
export const isWalkedRound = (s: Save, l: Level) => l.kind === 'puzzle' && (s.levels[l.id]?.plays ?? 0) >= 2;
const leadsOn = (s: Save, l: Level) => isPassed(s, l.id) || isWalkedRound(s, l);
/** A level opens when the one before it is passed with any number of stars. A passed level never closes again. */
export const isOpen = (s: Save, levels: Level[], i: number): boolean =>
  unlockEverything.value || i === 0 || isPassed(s, levels[i]!.id) || leadsOn(s, levels[i - 1]!);
/** Where the hero waits: the first level that is neither passed nor walked round. At the end, whatever is left, or the last one. */
export const currentIndex = (s: Save, levels: Level[]): number => {
  const i = levels.findIndex((l) => !leadsOn(s, l));
  return i < 0 ? levels.length - 1 : i;
};
export const totalStars = computed(() => Object.values(save.value.levels).reduce((n, l) => n + l.stars, 0));

/** How much of a land still lies under the Blank: 0 is full colour, 1 is all pale. Only passed levels change it, and it never goes back up.
 *  The first land starts half lit: that light was made in the opening. A land whose guardian is awake is whole. `but` leaves one level out. */
export const fadedness = (s: Save, levels: Level[], but?: string): number => {
  const won = levels.filter((l) => l.id !== but && isPassed(s, l.id));
  if (!levels.length || won.some((l) => l.kind === 'boss')) return 0;
  const start = s.welcomed && levels[0]!.world === 'w1' ? 0.5 : 0;
  return Math.round((1 - start) * (1 - won.length / levels.length) * 1000) / 1000;
};

export const RECALL_SIZE = 12;
export const dueNow = (s: Save, now = Date.now()) => dueItems(s.cards, now, RECALL_SIZE);

// ---------- progress file ----------
export const exportText = () => JSON.stringify({ app: 'hanling', ...save.value }, null, 1);
/** Adds a progress file to what is here. Returns false when the file is not one of ours. */
export function importText(text: string): boolean {
  try {
    const s = readSave(JSON.parse(text));
    if (!s) return false;
    update((old) => mergeSaves(old, s));
    flush();
    return true;
  } catch { return false; }
}
export function resetAll(): void {
  update((s) => ({ ...blankSave(), locale: s.locale, settings: s.settings }));
  flush();
}
