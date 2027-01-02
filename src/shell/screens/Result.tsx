// After a level: a short celebration, then what the learner can now do. Everything is usable from the first frame.
import { useEffect, useRef } from 'preact/hooks';
import type { Level, LevelResult, Skill } from '@/contract/types';
import { Companion, Guardian, Icon } from '@/art';
import { say, sfx } from '@/audio';
import { allLevels, getGlyph, getWorld, sentences } from '@/content';
import { t, tl } from '@/i18n';
import { canDo } from '../levels';
import { CharCard, Hero, Scene } from '../parts';
import { calm } from '../prefs';
import { playHere } from '../tune';
import { swap } from '../router';
import { fadedness, isPassed, save, type recordResult } from '../store';
import { Pinyin, Zh } from '../ui/bits';
import { Gear } from '../ui/Plant';
import { giftOf } from './Story';

const skillIcon: Record<Skill, Parameters<typeof Icon>[0]['name']> = { read: 'book', listen: 'sound', write: 'brush', build: 'puzzle' };

const sentenceIds = new Set(sentences.map((x) => x.id));

/** Falling petals, drawn once. Decoration only: none with reduced motion. */
export function Petals({ n = 22 }: { n?: number }) {
  if (calm()) return null;
  return <div class="petals" aria-hidden="true">{Array.from({ length: n }, (_, i) => (
    <i key={i} style={{ left: `${(i * 61) % 100}%`, '--d': `${(i * 137) % 900}ms`, '--s': `${0.7 + ((i * 7) % 6) / 8}`, '--x': `${((i * 53) % 80) - 40}px`, '--c': `var(--${['blossom', 'sun', 'moss', 'lantern', 'sky'][i % 5]})` } as never} />
  ))}</div>;
}

export function CanDo({ result }: { result: Pick<LevelResult, 'reviews'> }) {
  const can = canDo(result);
  const rows = (['read', 'write', 'listen', 'build'] as const).filter((k) => can[k].length);
  if (!rows.length) return null;
  return (
    <section class="can">
      <h2 class="hl-label">{t('shell.youCanNow')}</h2>
      <ul>{rows.map((k) => {
        // Sentences are counted, characters and words are shown.
        const lines = can[k].filter((id) => sentenceIds.has(id)).length, items = can[k].filter((id) => !sentenceIds.has(id));
        return (
          <li key={k}><span class="can-icon"><Icon name={skillIcon[k]} size={22} /></span><span class="can-what">{t(`shell.can.${k}`)}</span>
            <span class="can-items">{items.slice(0, 6).map((id) => <Zh key={id}>{id}</Zh>)}
              {items.length > 6 && <small>{t('shell.andMore', { n: items.length - 6 })}</small>}
              {lines > 0 && <small>{t(lines === 1 ? 'shell.sentence' : 'shell.sentences', { n: lines })}</small>}</span></li>);
      })}</ul>
    </section>
  );
}

export function ResultScreen({ level, result: r, news, onRetry }: { level: Level; result: LevelResult; news: ReturnType<typeof recordResult>; onRetry: () => void }) {
  const next = allLevels[allLevels.indexOf(level) + 1];
  const worldDone = r.passed && level.kind === 'boss';
  const land = getWorld(level.world).levels, back = land.filter((l) => isPassed(save.value, l.id)).length;
  const gift = giftOf(level.world);
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    playHere(r.passed && !next ? 'ending' : 'home');
    sfx(r.passed ? 'win' : 'lose');
    if (!r.passed || calm()) return;
    const ids = Array.from({ length: r.stars }, (_, i) => setTimeout(() => sfx('star', i), 320 + i * 240));
    return () => ids.forEach(clearTimeout);
  }, []);
  const onward = () => { sfx('page'); swap(r.passed && next && news.firstPass ? { at: 'map', level: next.id } : { at: 'map' }); };

  return (
    <main class="screen result" data-world={level.world}>
      <Scene world={level.world} faded={fadedness(save.value, land)} from={news.firstPass ? fadedness(save.value, land, level.id) : undefined} />
      {r.passed && <Petals />}
      <div class="result-scroll">
        <div class="result-in">
          <div class="result-hero">
            {worldDone ? <Guardian world={level.world} hp={0} mood="happy" size={170} /> : <><Hero pose={r.passed ? 'cast' : 'stand'} size={150} /><Companion mood={r.passed ? 'happy' : 'idle'} size={76} /></>}
          </div>
          <div class="hl-card result-card">
            <div class="big-stars" role="img" aria-label={t('shell.starsOf', { n: r.stars })}>
              {[1, 2, 3].map((i) => <span key={i} class={i <= r.stars ? 'big-star on' : 'big-star'} style={{ '--i': i } as never}><Icon name="star" size={i === 2 ? 72 : 56} /></span>)}
            </div>
            <h1 class="hl-h1">{worldDone ? t('shell.worldDone', { world: tl(getWorld(level.world).name) }) : t(r.passed ? `shell.won${r.stars || 1}` : 'shell.lost')}</h1>
            {!r.passed && <p class="hl-body">{t(`shell.lostTip.${level.kind}`)}</p>}
            {news.firstPass && !worldDone && <div class="land-back"><span>{t('shell.landBack', { land: tl(getWorld(level.world).name), n: back, all: land.length })}</span><span class="hl-progress" aria-hidden="true"><i style={{ width: `${(back / land.length) * 100}%` }} /></span></div>}
            {worldDone && gift && <section class="gift"><Gear id={gift.id} size={76} /><div><h2 class="hl-label">{t('shell.gift')}</h2><b>{tl(gift.name)}</b><p>{tl(gift.effect)}.</p></div></section>}
            {news.newSpirits.length > 0 && (
              <section class="friends"><h2 class="hl-label">{t('shell.newFriends')}</h2>
                <ul>{news.newSpirits.map((id) => { const g = getGlyph(id); return (
                  <li key={id}><button class="meet-one" aria-label={t('shell.hear', { x: `${id}, ${tl(g.meaning)}` })} onClick={() => void say(id)}><CharCard id={id} size={68} /><Pinyin tone={g.tone}>{g.pinyin}</Pinyin></button></li>); })}</ul>
              </section>)}
            <CanDo result={r} />
          </div>
        </div>
      </div>
      <div class="result-foot">
        <button class={`hl-btn big ${r.passed ? '' : 'is-sun'}`} ref={r.passed ? undefined : main} onClick={onRetry}><Icon name="redo" />{t('shell.again')}</button>
        <button class={`hl-btn big ${r.passed ? 'is-primary' : ''}`} ref={r.passed ? main : undefined} onClick={onward}>{t(r.passed && next ? 'shell.onward' : 'shell.toMap')}</button>
      </div>
    </main>
  );
}
