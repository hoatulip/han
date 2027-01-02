// Before a level: what you will meet, what to do, and how well it went last time.
import { useEffect, useState } from 'preact/hooks';
import type { Level, PuzzleGoal, PuzzleLevel } from '@/contract/types';
import { Guardian, Icon, TileArt } from '@/art';
import { preloadVoice, say, sfx } from '@/audio';
import { allLevels, getGlyph, getGrammar, getSentence, getWorld } from '@/content';
import { t, tl } from '@/i18n';
import { gloss } from '../levels';
import { CharCard } from '../parts';
import { charmsOf, instead, sleeps, trade } from '../party';
import { swap } from '../router';
import { isWalkedRound, save } from '../store';
import { Pinyin, Stars, Zh } from '../ui/bits';
import { Sheet } from '../ui/Sheet';

/** 明 (bright) */
const named = (id: string) => `${id} (${gloss(tl(getGlyph(id).meaning))})`;

function Goal({ g }: { g: PuzzleGoal }) {
  const made = g.kind === 'fuse' && g.id ? getGlyph(g.id) : undefined;
  return (
    <li class="goal">
      {g.kind === 'score' && <><span class="goal-pic lit"><Icon name="star" size={34} /></span><span>{t('shell.goalScore', { n: g.count })}</span></>}
      {g.kind === 'collect' && g.id && <><span class="goal-pic"><TileArt id={g.id} size={44} /></span><span>{t('shell.goalCollect', { n: g.count, x: named(g.id) })}</span></>}
      {g.kind === 'mist' && <><span class="goal-pic"><svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true"><path d="M6 24C4 15 15 11 19 17 23 8 37 13 34 22 43 24 40 36 31 34H13C3 36 1 26 6 24Z" fill="#fffaf0" stroke="#9aa8ad" stroke-width="2.5" /><path d="M14 26c4-3 8 2 13-1" stroke="#9aa8ad" stroke-width="2.5" stroke-linecap="round" fill="none" /></svg></span><span>{t('shell.goalMist', { n: g.count })}</span></>}
      {made && <>
        <span class="goal-pic goal-sum">{made.parts.map((p, i) => <span key={i}>{i > 0 && <b>+</b>}<TileArt id={p} size={36} /></span>)}<b>=</b><Zh class="goal-made">{made.id}</Zh></span>
        <span>{t('shell.goalFuse', { n: g.count, x: named(made.id) })}</span></>}
    </li>
  );
}

function Charms({ l }: { l: PuzzleLevel }) {
  const [open, setOpen] = useState<string | null>(null);
  const carried = charmsOf(l), met = (id: string) => id in save.value.met, name = (id: string) => gloss(tl(getGlyph(id).meaning));
  if (!carried.length) return null;
  const picks = open ? instead(l, open, met) : [], any = carried.some((id) => instead(l, id, met).length);
  return (
    <section class="intro-charms">
      <h3 class="hl-label">{t('shell.charms')}</h3>
      <div class="charms">{carried.map((id) => {
        const asleep = sleeps(l, id), inside = <><CharCard id={id} size={52} /><span>{name(id)}</span>{asleep && <small>{t('shell.asleep')}</small>}</>;
        return instead(l, id, met).length
          ? <button key={id} class="charm" aria-expanded={open === id} aria-label={`${id}, ${name(id)}`} onClick={() => { sfx('tap'); void say(id); setOpen(open === id ? null : id); }}>{inside}</button>
          : <span key={id} class={`charm ${asleep ? 'is-asleep' : ''}`}>{inside}</span>;
      })}</div>
      {open && picks.length > 0
        ? <><p class="hl-small">{t('shell.swapFor', { x: name(open) })}</p><div class="charms">{picks.map((id) => <button key={id} class="charm is-pick" aria-label={`${id}, ${name(id)}`} onClick={() => { sfx('unlock'); void say(id); trade(l, open, id); setOpen(null); }}><CharCard id={id} size={52} /><span>{name(id)}</span></button>)}</div></>
        : any && <p class="hl-small">{t('shell.charmsNote')}</p>}
    </section>
  );
}

export function LevelSheet({ level: l, number, onClose }: { level: Level; number: number; onClose: () => void }) {
  const world = getWorld(l.world), old = save.value.levels[l.id];
  useEffect(() => preloadVoice(l.kind === 'puzzle' ? l.fusions : [...l.glyphs, ...('words' in l ? l.words : [])]), [l.id]);
  const title = l.kind === 'boss' ? t('shell.wake', { name: tl(world.guardian) }) : t(`shell.kind.${l.kind}`);
  const next = isWalkedRound(save.value, l) && !old?.passed ? allLevels[allLevels.indexOf(l) + 1] : undefined;
  // One grammar idea per lesson is enough to promise.
  const idea = l.kind === 'lesson' && l.sentences[0] ? getGrammar(getSentence(l.sentences[0]).grammar) : undefined;
  return (
    <Sheet label={title} onClose={onClose}>
      <div class="intro" data-world={l.world}>
        <p class="hl-label">{t('shell.levelOf', { world: tl(world.name), n: number })}</p>
        <h2 class="hl-h1">{title}</h2>
        {old && old.plays > 0 && <div class="intro-old"><Stars n={old.stars} size={30} /></div>}
        {l.kind === 'boss' && <div class="intro-guard"><Guardian world={l.world} hp={1} mood={old?.passed ? 'happy' : 'sleepy'} size={150} /></div>}
        <p class="hl-body">{t(`shell.intro.${l.kind}`)}</p>
        {l.kind === 'puzzle'
          ? <><ul class="goals">{l.goals.map((g, i) => <Goal key={i} g={g} />)}</ul><p class="hl-small">{t('shell.moves', { n: l.moves })}</p><Charms l={l} /></>
          : l.kind !== 'boss' && (
            <ul class="meet">
              {l.glyphs.map((id) => { const g = getGlyph(id); return (
                <li key={id}><button class="meet-one" aria-label={t('shell.hear', { x: `${id}, ${tl(g.meaning)}` })} onClick={() => void say(id)}>
                  <CharCard id={id} size={70} faded={id in save.value.met ? 0 : 0.55} /><Pinyin tone={g.tone}>{g.pinyin}</Pinyin><small>{gloss(tl(g.meaning))}</small></button></li>); })}
            </ul>)}
        {idea && <p class="intro-idea"><span class="hl-label">{t('shell.youWillSay')}</span> {tl(idea.title)}</p>}
        <button class="hl-btn is-primary is-wide big" onClick={() => { sfx('page'); swap({ at: 'play', level: l.id }); }}><Icon name="play" />{t(old?.passed ? 'shell.playAgain' : next ? 'shell.again' : 'shell.play')}</button>
        {next && <button class="hl-btn is-wide" onClick={() => { sfx('page'); swap({ at: 'map', level: next.id }); }}>{t('shell.goOn')}</button>}
      </div>
    </Sheet>
  );
}
