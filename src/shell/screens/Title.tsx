// First minute: one tap for the language, then write the sun and watch the colour come back. No account, no form, no menu.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '@/contract/types';
import { Companion, Icon } from '@/art';
import { fuseSfx, say, sfx } from '@/audio';
import { allLevels, getGlyph } from '@/content';
import { locale, t, tl } from '@/i18n';
import { useModule } from '../lazy';
import { calm } from '../prefs';
import { CharCard, Hero, reach, Scene, titleHasHero } from '../parts';
import { WritePadPlaceholder } from '../parts/placeholder';
import { swap } from '../router';
import { settle } from '../settle';
import { playHere } from '../tune';
import { save, update } from '../store';
import { Pinyin, ToneLine, Zh } from '../ui/bits';
import { Waiting } from './Play';

/** The first character anyone writes. Its meaning is what the world does next. */
const FIRST = '日';
const languages: { id: Locale; name: string; note?: string }[] = [{ id: 'en', name: 'English' }, { id: 'vi', name: 'Tiếng Việt', note: 'shell.preview' }];

export function LanguagePicker({ onPick }: { onPick: (l: Locale) => void }) {
  return (
    <div class="langs" role="group" aria-label={t('shell.iSpeak')}>
      {languages.map((l) => (
        <button key={l.id} lang={l.id} class="lang" aria-pressed={locale.value === l.id} onClick={() => onPick(l.id)}>
          {locale.value === l.id && <Icon name="check" size={18} />}{l.name}{l.note && <small>{t(l.note)}</small>}
        </button>
      ))}
    </div>
  );
}

export function TitleScreen() {
  const [begun, setBegun] = useState(false);
  useEffect(() => playHere('title'), []);          // and on through the first strokes, until the sun rises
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

type Phase = 'write' | 'sun' | 'join' | 'bright';

/** Write the sun on a blank world. Then bring it to the moon: the two ideas of the whole game in one minute. */
function FirstCast() {
  const [phase, setPhase] = useState<Phase>('write');
  const { mod, failed, retry } = useModule('learn');
  const real = (mod as unknown as { WritePad?: typeof WritePadPlaceholder } | undefined)?.WritePad, Write = real ?? WritePadPlaceholder;
  const [wrote, setWrote] = useState(true);
  const world = allLevels[0]!.world, g = getGlyph(phase === 'bright' ? '明' : FIRST);
  const size = Math.round(Math.max(240, Math.min(innerWidth * 0.86, innerHeight * 0.56, 420)));
  const on = useRef<HTMLButtonElement>(null);
  const sunUp = (how: string) => { if (phase !== 'write') return; setWrote(how !== 'skipped'); setPhase('sun'); sfx('unlock'); playHere(world); setTimeout(() => void say(FIRST), 600); };
  const bright = () => { setPhase('bright'); fuseSfx('明'); setTimeout(() => void say('明'), 400); };
  useEffect(() => { on.current?.focus({ preventScroll: true }); }, [phase]);
  const start = () => { sfx('page'); settle(); update(() => ({ welcomed: true, written: wrote ? [FIRST] : [] })); swap({ at: 'map' }); };
  return (
    <main class="screen first" data-phase={phase} data-world={world}>
      <Scene world={world} faded={1} />
      <div class="sunlit" aria-hidden="true" style={{ '--lit': phase === 'write' ? '0%' : phase === 'bright' ? reach(0.5) : '62%' } as never}><Scene world={world} faded={0} /></div>
      {phase === 'write' && <>
        <p class="first-ask plate" aria-live="polite"><b>{t('shell.firstBlank')}</b><span>{t('shell.firstAsk')}</span></p>
        <div class="first-write" style={{ width: `${size}px`, height: `${size}px` }}>{mod ? <Write char={FIRST} help="trace" look="paper" size={size} skipLabel={t('shell.firstSkip')} onDone={(o) => sunUp(o.how)} /> : <Waiting failed={failed} retry={retry} />}</div>
        {/* The real pad carries its own way out. */}
        {!real && <button class="first-skip hl-btn is-quiet is-small" onClick={() => sunUp('skipped')}>{t('shell.firstSkip')}</button>}
      </>}
      {phase === 'join' && <Join onDone={bright} />}
      {(phase === 'sun' || phase === 'bright') && <>
        <div class="first-sun" aria-hidden="true" key={phase}><CharCard id={g.id} size={Math.min(190, Math.round(innerHeight * 0.28))} /></div>
        <section class="first-card hl-card" aria-live="polite" key={`card ${phase}`}>
          <div class="first-word">
            <Zh class="first-zh">{g.id}</Zh>
            <div><div class="row"><Pinyin tone={g.tone}>{g.pinyin}</Pinyin><ToneLine tone={g.tone} /></div><strong>{tl(g.meaning)}</strong></div>
            <button class="hl-btn is-round is-sun" aria-label={t('shell.hear', { x: g.id })} onClick={() => void say(g.id)}><Icon name="sound" /></button>
          </div>
          <p>{t(phase === 'bright' ? 'shell.brightTold' : wrote ? 'shell.firstTold' : 'shell.firstShown')}</p>
          {phase === 'bright' && <p class="hl-small">{t('shell.brightStays')}</p>}
          <button class="hl-btn is-primary is-wide" ref={on} onClick={phase === 'sun' ? () => { sfx('page'); setPhase('join'); } : start}>{t(phase === 'sun' ? 'shell.firstMoon' : 'shell.firstNext')}</button>
        </section>
      </>}
    </main>
  );
}

/** Bring the sun to the moon. Drag it, or tap it, or press Enter. */
function Join({ onDone }: { onDone: () => void }) {
  const sun = useRef<HTMLButtonElement>(null), moon = useRef<HTMLSpanElement>(null);
  const from = useRef<{ x: number; y: number } | null>(null), over = useRef(false);
  const size = Math.round(Math.min(136, innerWidth * 0.34));
  useEffect(() => { sun.current?.focus({ preventScroll: true }); void say('月'); }, []);
  const gap = () => { const a = sun.current!.getBoundingClientRect(), b = moon.current!.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top }; };
  const join = () => {
    if (over.current) return;
    over.current = true; from.current = null;
    const el = sun.current!, now = new DOMMatrix(getComputedStyle(el).transform), g = gap();
    el.style.transition = calm() ? 'none' : 'transform .42s cubic-bezier(.3, .7, .3, 1)';
    el.style.transform = `translate(${now.m41 + g.x}px, ${now.m42 + g.y}px)`;
    setTimeout(onDone, calm() ? 0 : 430);
  };
  return (
    <div class="join">
      <p class="first-ask plate" aria-live="polite"><b>{t('shell.joinAsk')}</b><span>{t('shell.joinHow')}</span></p>
      <div class="join-row">
        <button class="join-sun" ref={sun} aria-label={t('shell.joinLabel')} onClick={join}
          onPointerDown={(e) => { if (over.current) return; from.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.style.transition = 'none'; }}
          onPointerMove={(e) => {
            if (!from.current) return;
            e.currentTarget.style.transform = `translate(${e.clientX - from.current.x}px, ${e.clientY - from.current.y}px)`;
            const g = gap();
            if (Math.hypot(g.x, g.y) < size * 0.62) join();
          }}
          onPointerUp={(e) => { if (!from.current) return; const far = Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > 10; from.current = null; if (far) { over.current = true; e.currentTarget.style.transition = ''; e.currentTarget.style.transform = ''; setTimeout(() => { over.current = false; }, 60); } }}
          onPointerCancel={(e) => { from.current = null; e.currentTarget.style.transform = ''; }}><CharCard id="日" size={size} /></button>
        <span class="join-way" aria-hidden="true"><i /><i /><i /></span>
        <span class="join-moon" ref={moon}><CharCard id="月" size={size} /></span>
      </div>
    </div>
  );
}
