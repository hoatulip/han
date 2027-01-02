// The pieces around the board: goals, recipes, the discovery card and the two endings.
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Companion, Icon, TileArt } from '@/art';
import { say } from '@/audio';
import { getGlyph, pinyinText, words } from '@/content';
import { locale, t, tl } from '@/i18n';
import { Hanzi } from '@/learn';
import type { GoalState, PuzzleState, Recipe } from './engine';
import { elementOf, PAINT } from './powers';
import { clueOf, type Recall } from './recall';

/** The first, shortest sense: "sun, day" becomes "sun", "(question word)" becomes "question word". */
export const short = (id: string) => { const m = tl(getGlyph(id).meaning); return (m.startsWith('(') ? m.slice(1).split(')')[0]! : m.split(/[,;(]/)[0]!).trim(); };
export const Zh = ({ id }: { id: string }) => <b lang="zh-Hans" class="hp-zh">{id}</b>;
/** A character from its true outlines, at any size. */
export const Ink = ({ id, size }: { id: string; size: number }) => <span class="hp-ink" style={{ fontSize: `${Math.round(size * 0.92)}px` }}><Hanzi char={id} size={size} /></span>;
/** Puts marked-up characters into a translated sentence: {a} becomes a large readable character. */
export function Line({ k, zh = {}, vars = {} }: { k: string; zh?: Record<string, string>; vars?: Record<string, string> }): JSX.Element {
  const keep = Object.fromEntries(Object.keys(zh).map((x) => [x, `\u0001${x}\u0001`]));
  const parts: ComponentChildren[] = t(k, { ...vars, ...keep }).split('\u0001').map((x, i) => (i % 2 ? <Zh id={zh[x]!} /> : x.split(/(\p{Script=Han}+)/u).map((y, j) => (j % 2 ? <Zh id={y} /> : y))));
  return <span>{parts}</span>;
}
/** How a character is written in pinyin, the way the lessons print it. */
export const soundOf = (id: string) => pinyinText(getGlyph(id));
export const Pinyin = ({ id }: { id: string }) => <span class="hl-pinyin" data-tone={getGlyph(id).tone}>{soundOf(id)}</span>;

/** Takes the focus once, when it appears. */
function FocusBtn(p: { class: string; onClick?: () => void; children: ComponentChildren }): JSX.Element {
  const el = useRef<HTMLButtonElement>(null);
  useEffect(() => { el.current?.focus({ preventScroll: true }); }, []);
  return <button ref={el} class={p.class} onClick={p.onClick}>{p.children}</button>;
}

// ---------- goals ----------
export function GoalChip({ g, covered, bump, onPeek }: { g: GoalState; covered: boolean; bump: number; onPeek: () => void }): JSX.Element {
  const left = g.count - g.have, done = left <= 0;
  if (g.kind === 'fuse') return <span class={`hp-goal${done ? ' is-done' : ''}`} data-goal="fuse-any"><Icon name="puzzle" size={22} /><span class="hp-goal-n is-text" key={left}>{done ? <Icon name="check" size={20} /> : t('puzzle.anyFuse', { n: left })}</span></span>;
  const what = g.kind === 'score' ? t('puzzle.points') : g.kind === 'mist' ? t('puzzle.mist') : g.id ? (covered ? short(g.id) : `${g.id} ${short(g.id)}`) : t('puzzle.anyTiles');
  const label = done ? t('puzzle.goalDone', { what }) : t('puzzle.goalLeft', { what, n: left });
  const body = <>
    {g.kind === 'mist' ? <span class="hp-goal-veil" /> : g.id && !covered ? <TileArt id={g.id} size={34} /> : <span class="hp-goal-word">{what}</span>}
    <span class="hp-goal-n" key={bump}>{done ? <Icon name="check" size={20} /> : left}</span>
  </>;
  const cls = `hp-goal${done ? ' is-done' : ''}`;
  return covered && !done
    ? <button class={cls} data-goal={g.id} aria-label={`${label}. ${t('puzzle.peekTile')}`} onClick={onPeek}>{body}</button>
    : <span class={cls} data-goal={g.id ?? g.kind} role="img" aria-label={label}>{body}</span>;
}

// ---------- recipes ----------
const Slot = ({ id }: { id: string | null }) => id
  ? <span class="hp-slot"><TileArt id={id} size={38} /></span>
  : <span class="hp-slot is-hidden" role="img" aria-label={t('puzzle.hiddenPart')}>?</span>;

function Count({ s, id }: { s: PuzzleState; id: string }) {
  const g = s.goals.find((x) => x.kind === 'fuse' && x.id === id);
  if (!g) return null;
  const left = g.count - g.have;
  return <span class={`hp-count${left ? '' : ' is-done'}`} data-goal={`fuse-${id}`} key={left} aria-label={left ? t('puzzle.goalLeft', { what: '', n: left }).replace(/^: /, '') : t('puzzle.goalDone', { what: '' }).replace(/^: /, '')}>{left || <Icon name="check" size={16} />}</span>;
}
/** One clue for the finished character, as rich as this stage allows. */
function Clue({ r, id, big }: { r: Recall; id: string; big?: boolean }) {
  const clue = clueOf(r, id);
  if (clue === 'meaning') return <span class="hp-clue-word">{short(id)}</span>;
  if (clue === 'sound') return <span class="hp-clue-sound"><Icon name="sound" size={big ? 22 : 18} /><Pinyin id={id} /></span>;
  return <span class="hp-clue-char"><Ink id={id} size={big ? 38 : 32} />{big && <small>{short(id)}</small>}</span>;
}
export function RecipeCard({ s, r, recipe, tight, small, onPeek }: { s: PuzzleState; r: Recall; recipe: Recipe; tight: boolean; /** the button shows its picture only */ small: boolean; onPeek: () => void }): JSX.Element {
  const clue = clueOf(r, recipe.id), calling = s.recipes[s.call]?.id === recipe.id, [a, b] = recipe.parts;
  const name = clue === 'meaning' ? short(recipe.id) : clue === 'sound' ? soundOf(recipe.id) : recipe.id;
  return (
    <div class={`hp-recipe${calling ? ' is-calling' : ''}${tight ? ' is-tight' : ''}`} role="group" aria-label={t('puzzle.recipeLabel', { c: name })} key={recipe.id}>
      <span class="hp-tag">{calling ? t('puzzle.calling') : t('puzzle.recipe')}</span>
      <div class="hp-sum">
        <Slot id={clue === 'full' || clue === 'half' ? a : null} /><i>+</i><Slot id={clue === 'full' ? b : null} /><i>=</i>
        {clue === 'sound'
          ? <button class="hp-clue-btn" aria-label={t('puzzle.listen')} onClick={() => void say(recipe.id)}><Clue r={r} id={recipe.id} big /></button>
          : <Clue r={r} id={recipe.id} big />}
      </div>
      {clue !== 'full' && <button class="hp-peek" onClick={onPeek} aria-label={t('puzzle.peek')}><Icon name="hint" size={tight ? 22 : 18} />{!tight && !small && t('puzzle.peek')}</button>}
      <Count s={s} id={recipe.id} />
    </div>);
}
export function RecipeMini({ s, r, recipe, onOpen }: { s: PuzzleState; r: Recall; recipe: Recipe; onOpen: () => void }): JSX.Element {
  const clue = clueOf(r, recipe.id), name = clue === 'meaning' ? short(recipe.id) : clue === 'sound' ? soundOf(recipe.id) : recipe.id;
  return <button class={`hp-mini${s.recipes[s.call]?.id === recipe.id ? ' is-calling' : ''}`} aria-label={t('puzzle.recipeLabel', { c: name })} onClick={onOpen}><Clue r={r} id={recipe.id} /><Count s={s} id={recipe.id} /></button>;
}

// ---------- making a character ----------
const plainSound = (p: string) => p.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '');
/** The part that still sounds like the whole character, if there is one: 巴 bā in 爸 bà. */
export function soundPart(id: string): string | null {
  const g = getGlyph(id), i = g.partRoles?.findIndex((r) => r === 'sound' || r === 'both') ?? -1;
  return i >= 0 && plainSound(getGlyph(g.parts[i]!).pinyin) === plainSound(g.pinyin) ? g.parts[i]! : null;
}
/** One true sentence about how the parts work. Shapes that only meet in today's writing are called just that. */
function Why({ id }: { id: string }): JSX.Element {
  const g = getGlyph(id), roles = g.partRoles, live = soundPart(id), i = roles?.findIndex((r) => r === 'sound' || r === 'both') ?? -1;
  if (!roles || roles.includes('shape')) return <Line k="puzzle.whyShape" />;
  if (live) return <Line k="puzzle.whySound" zh={{ a: live }} vars={{ p: soundOf(live) }} />;
  if (i >= 0) return <Line k="puzzle.whyOld" zh={{ a: g.parts[i]! }} />;
  return <Line k="puzzle.whyBoth" />;
}
/** brief: a flash over the board that never stops play. told: the first time in a level. discovery: waits for the learner. */
export interface Celebration { id: string; big?: boolean; parts: string[]; way: 'brief' | 'told' | 'discovery'; done: () => void }
/** What a part brings. A sound part is introduced by its sound, a meaning part by its meaning, a mere shape claims nothing. */
function Part({ of, at }: { of: string; at: 0 | 1 }): JSX.Element {
  const g = getGlyph(of), id = g.parts[at]!, role = g.partRoles?.[at], sounds = role === 'sound' || (role === 'both' && soundPart(of) === id);
  return (
    <span class={`hp-part is-${at ? 'b' : 'a'}`}><TileArt id={id} size={72} />
      <small>{sounds ? soundOf(id) : short(id)}</small>
      {role && role !== 'shape' && <em class={sounds ? 'is-sound' : ''}>{sounds && <Icon name="sound" size={13} />}{t(sounds ? 'puzzle.roleSound' : 'puzzle.roleMeaning')}</em>}
    </span>);
}
/** The meaning of 大火 and its kin, when the course has the word. */
const bigWord = (c: Celebration): string | null => { const w = c.big && words.find((x) => x.id === `大${c.id}`); return w ? tl(w.meaning) : c.big ? `${short('大')} ${short(c.id)}` : null; };
export function MadeCard({ c }: { c: Celebration }): JSX.Element {
  const g = getGlyph(c.id), [core, edge, spark] = PAINT[elementOf(c.id)], full = c.way !== 'brief', fresh = c.way === 'discovery';
  return (
    <div class={`hp-made is-${c.way}`} style={{ '--core': core, '--edge': edge, '--spark': spark }} role={fresh ? 'dialog' : 'status'} aria-modal={fresh || undefined}
      aria-label={`${g.parts.join(' + ')} = ${c.id}, ${soundOf(c.id)}, ${short(c.id)}`} onClick={full ? c.done : undefined}>
      <div class="hp-made-in">
        {fresh && <p class="hp-made-title">{t('puzzle.discovered')}</p>}
        {full && <div class="hp-join"><Part of={c.id} at={0} /><i>+</i><Part of={c.id} at={1} /></div>}
        <div class="hp-flare"><i />{c.big && <Ink id="大" size={124} />}<Ink id={c.id} size={full ? 176 : c.big ? 124 : 190} /></div>
        <div class="hp-name"><span class="hp-sounds">{c.big && <Pinyin id="大" />}<Pinyin id={c.id} /></span><b>{full ? tl(g.meaning) : bigWord(c) ?? short(c.id)}</b>{full && locale.value === 'vi' && g.hanViet && <small>{t('puzzle.hanViet', { h: g.hanViet })}</small>}</div>
        {full && <p class="hp-why"><Why id={c.id} /></p>}
        {fresh && <FocusBtn class="hl-btn is-sun hp-go">{t('puzzle.carryOn')}</FocusBtn>}
      </div>
    </div>);
}

// ---------- endings ----------
const Learned = ({ ids }: { ids: string[] }) => (
  <div class="hp-learned">{ids.map((id) => (
    <button key={id} class="hl-option" onClick={() => void say(id)} aria-label={`${id}, ${soundOf(id)}, ${short(id)}. ${t('puzzle.listen')}`}>
      <Ink id={id} size={34} /><span><Pinyin id={id} /><small>{short(id)}</small></span><Icon name="sound" size={18} />
    </button>))}</div>);

export function WonFlourish({ stars, onSkip }: { stars: number; onSkip: () => void }): JSX.Element {
  return (
    <div class="hp-over" role="status" aria-label={`${t('puzzle.won')} ${t('puzzle.starsLabel', { n: stars })}`} onClick={onSkip}>
      <div class="hp-won"><Companion mood="wow" size={130} /><p class="hl-h1 hl-onscene">{t('puzzle.won')}</p>
        <div class="hp-stars" aria-hidden="true">{[1, 2, 3].map((n) => <span key={n} class={n <= stars ? 'is-on' : ''} style={{ animationDelay: `${n * 170}ms` }}><Icon name="star" size={n === 2 ? 68 : 54} /></span>)}</div>
      </div>
    </div>);
}
export function LostSheet(p: { s: PuzzleState; made: string[]; losses: number; extra: number; onRetry: () => void; onExtra: () => void; onLeave: () => void }): JSX.Element {
  const next = p.s.recipes.find((r) => !p.made.includes(r.id));
  const need = p.s.goals.filter((g) => g.have < g.count);
  return (
    <div class="hp-over is-sheet" role="dialog" aria-modal="true" aria-labelledby="hp-lost">
      <div class="hl-sheet hp-lost hl-rise">
        <div class="hp-lost-top"><Companion mood="happy" size={72} /><div><h2 class="hl-h2" id="hp-lost">{t('puzzle.lostTitle')}</h2><p class="hl-small">{t('puzzle.lostBody')}</p></div></div>
        <div class="hp-need"><span class="hl-label">{t('puzzle.stillNeed')}</span>{need.map((g, i) => <span class="hl-chip" key={i}>{g.id && <Zh id={g.id} />}{g.id ? short(g.id) : g.kind === 'fuse' ? t('puzzle.anyFuse', { n: '' }) : t(g.kind === 'score' ? 'puzzle.points' : g.kind === 'mist' ? 'puzzle.mist' : 'puzzle.anyTiles')} × {g.count - g.have}</span>)}</div>
        {p.made.length > 0 && <><p class="hl-label">{t('puzzle.youMade')}</p><Learned ids={p.made} /></>}
        {next && p.losses < 3 && <><p class="hl-label">{t('puzzle.tryMaking')}</p><p class="hp-lesson"><Zh id={next.parts[0]} /> + <Zh id={next.parts[1]} /> = <Zh id={next.id} /> <span>{short(next.id)}</span></p></>}
        <div class="hp-acts">
          {p.losses >= 2 && <button class="hl-btn is-sun is-wide" onClick={p.onExtra}>{t('puzzle.extra', { n: p.extra })}</button>}
          <FocusBtn class="hl-btn is-primary is-wide" onClick={p.onRetry}><Icon name="redo" size={22} />{t('puzzle.retry')}</FocusBtn>
          <button class={`hl-btn is-wide${p.losses >= 2 ? '' : ' is-quiet'}`} data-leave onClick={p.onLeave}>{t(p.losses >= 2 ? 'puzzle.goOn' : 'puzzle.toMap')}</button>
        </div>
      </div>
    </div>);
}
/** Asked before a played board is left. The phone's back button presses [data-leave], so a second back leaves. */
export function LeaveSheet(p: { onStay: () => void; onLeave: () => void }): JSX.Element {
  return (
    <div class="hp-over is-sheet" role="dialog" aria-modal="true" aria-labelledby="hp-leave" onKeyDown={(e) => { if (e.key === 'Escape') p.onStay(); }}>
      <div class="hl-sheet hp-lost hl-rise">
        <div class="hp-lost-top"><Companion mood="idle" size={72} /><div><h2 class="hl-h2" id="hp-leave">{t('puzzle.leaveTitle')}</h2><p class="hl-small">{t('puzzle.leaveBody')}</p></div></div>
        <div class="hp-acts">
          <FocusBtn class="hl-btn is-primary is-wide" onClick={p.onStay}>{t('puzzle.carryOn')}</FocusBtn>
          <button class="hl-btn is-quiet is-wide" data-leave onClick={p.onLeave}>{t('puzzle.back')}</button>
        </div>
      </div>
    </div>);
}
