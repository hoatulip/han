// First minute: one tap for the language, then write the sun and watch the colour come back. No account, no form, no menu.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '@/contract/types';
import { Companion, Icon } from '@/art';
import { music, say, sfx } from '@/audio';
import { allLevels, getGlyph } from '@/content';
import { locale, t, tl } from '@/i18n';
import { useModule } from '../lazy';
import { CharCard, Hero, Scene, titleHasHero } from '../parts';
import { WriteCastPlaceholder } from '../parts/placeholder';
import { swap } from '../router';
import { save, update } from '../store';
import { Pinyin, ToneLine, Zh } from '../ui/bits';
import { Waiting } from './Play';

/** The first character anyone writes. Its meaning is what the world does next. */
const FIRST = '日';
const languages: { id: Locale; name: string; note?: string }[] = [{ id: 'en', name: 'English' }, { id: 'vi', name: 'Tiếng Việt', note: 'Preview' }];

export function LanguagePicker({ onPick }: { onPick: (l: Locale) => void }) {
  return (
    <div class="langs" role="group" aria-label={t('shell.iSpeak')}>
      {languages.map((l) => (
        <button key={l.id} lang={l.id} class="lang" aria-pressed={locale.value === l.id} onClick={() => onPick(l.id)}>
          {locale.value === l.id && <Icon name="check" size={18} />}{l.name}{l.note && <small>{l.note}</small>}
        </button>
      ))}
    </div>
  );
}

export function TitleScreen() {
  const [begun, setBegun] = useState(false);
  if (begun) return <FirstCast />;
  return (
    <main class="screen title">
      <Scene world="title" />
      <div class="title-in">
        <h1 class="logo"><span class="logo-latin">Hanling</span><Zh class="logo-zh">汉灵</Zh></h1>
        <p class="hl-onscene title-line">{t('shell.tagline')}</p>
        <div class="title-mid" aria-hidden="true">{!titleHasHero && <><Hero pose="cast" size={210} /><Companion size={90} /></>}</div>
        <div class="title-foot">
          <button class="hl-btn is-sun is-wide big" onClick={() => {
            update(() => ({ locale: locale.value }));
            sfx('page');
            if (save.value.welcomed) swap({ at: 'map' }); else setBegun(true);
          }}>{t('shell.begin')}</button>
          <LanguagePicker onPick={(l) => { locale.value = l; sfx('tap'); }} />
        </div>
      </div>
    </main>
  );
}

/** The learner writes the sun on a blank world, and the colour spreads out from it. */
function FirstCast() {
  const [lit, setLit] = useState(false);
  const { mod, failed, retry } = useModule('learn');
  const Write = (mod as unknown as { WriteCast?: typeof WriteCastPlaceholder } | undefined)?.WriteCast ?? WriteCastPlaceholder;
  const g = getGlyph(FIRST), world = allLevels[0]!.world;
  const on = useRef<HTMLButtonElement>(null);
  const light = () => {
    setLit(true);
    sfx('unlock'); music.play(world);
    setTimeout(() => void say(FIRST), 700);
  };
  useEffect(() => { if (lit) on.current?.focus({ preventScroll: true }); }, [lit]);
  const start = () => { sfx('page'); update(() => ({ welcomed: true })); swap({ at: 'map' }); };
  return (
    <main class="screen first" data-lit={lit} data-world={world}>
      <Scene world={world} faded={1} />
      <div class="first-colour" aria-hidden="true"><Scene world={world} faded={0} /></div>
      {!lit && <>
        <p class="first-ask" aria-live="polite"><b>{t('shell.firstBlank')}</b><span>{t('shell.firstAsk')}</span></p>
        <div class="first-write">{mod ? <Write char={FIRST} mode="trace" onDone={light} /> : <Waiting failed={failed} retry={retry} />}</div>
        <button class="first-skip hl-btn is-quiet is-small" onClick={light}>{t('shell.firstSkip')}</button>
      </>}
      {lit && <>
        <div class="first-sun" aria-hidden="true"><CharCard id={FIRST} size={190} faded={0} /></div>
        <section class="first-card hl-card" aria-live="polite">
          <div class="first-word">
            <Zh class="first-zh">{FIRST}</Zh>
            <div><div class="row"><Pinyin tone={g.tone}>{g.pinyin}</Pinyin><ToneLine tone={g.tone} /></div><strong>{tl(g.meaning)}</strong></div>
            <button class="hl-btn is-round is-sun" aria-label={t('shell.hear', { x: FIRST })} onClick={() => void say(FIRST)}><Icon name="sound" /></button>
          </div>
          <p>{t('shell.firstTold')}</p>
          <button class="hl-btn is-primary is-wide" ref={on} onClick={start}>{t('shell.firstNext')}</button>
        </section>
      </>}
    </main>
  );
}
