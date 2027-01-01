// First minute: pick a language with one tap, lift the sun, meet the first spirit, start level one. No account, no form.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '@/contract/types';
import { Companion, Evolution, Icon, Scene, Spirit } from '@/art';
import { music, say, sfx } from '@/audio';
import { allLevels, glyphs } from '@/content';
import { locale, t, tl } from '@/i18n';
import { calm } from '../prefs';
import { go, swap } from '../router';
import { save, update } from '../store';
import { Pinyin, ToneLine, Zh } from '../ui/bits';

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
  const [awake, setAwake] = useState(false);
  if (awake) return <FirstSun />;
  return (
    <main class="screen title">
      <Scene world="title" />
      <div class="title-in">
        <h1 class="logo"><span class="logo-latin">Hanling</span><Zh class="logo-zh">汉灵</Zh></h1>
        <p class="hl-onscene title-line">{t('shell.tagline')}</p>
        <div class="title-mid"><Companion mood="happy" size={190} /></div>
        <div class="title-foot">
          <button class="hl-btn is-sun is-wide big" onClick={() => {
            update(() => ({ locale: locale.value }));
            sfx('page');
            if (save.value.welcomed) swap({ at: 'map' }); else setAwake(true);
          }}>{t('shell.begin')}</button>
          <LanguagePicker onPick={(l) => { locale.value = l; sfx('tap'); }} />
        </div>
      </div>
    </main>
  );
}

/** The first thing a learner does is lift the sun. Dragging, tapping or pressing Enter all work. */
function FirstSun() {
  const stage = useRef<HTMLDivElement>(null);
  const from = useRef<{ y: number; lift: number } | null>(null);
  const risen = useRef(false);          // pointerup and click both arrive for one tap
  const [up, setUp] = useState(false);
  const [progress, setProgress] = useState(0);
  const [told, setTold] = useState(false);
  const sun = glyphs.find((g) => g.id === '日')!;
  const first = allLevels[0]!;

  const lift = (v: number) => stage.current?.style.setProperty('--lift', String(Math.min(1, Math.max(0, v))));
  const rise = () => {
    if (risen.current) return;
    risen.current = true; setUp(true); lift(1);
    sfx('unlock'); music.play('home');
    setTimeout(() => void say('日'), 500);
  };
  // Picture, oldest writing, modern character: about three seconds.
  useEffect(() => {
    if (!up) return;
    if (calm()) { setProgress(3); setTold(true); return; }
    let id = 0;
    const t0 = performance.now() + 900;
    const step = (now: number) => {
      const s = Math.max(0, (now - t0) / 1000), whole = Math.min(3, Math.floor(s / 1.1)), part = Math.min(1, ((s / 1.1) % 1) / 0.6);
      const p = whole >= 3 ? 3 : whole + part * part * (3 - 2 * part);
      setProgress(p);
      if (p < 3) id = requestAnimationFrame(step); else setTold(true);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [up]);

  const start = () => {
    update(() => ({ welcomed: true }));
    swap({ at: 'map' });
    go({ at: 'play', level: first.id });
  };
  return (
    <main class="screen sunrise" ref={stage} data-up={up}>
      <Scene world={first.world} />
      <div class="sunrise-night" aria-hidden="true" />
      <div class="sunrise-glow" aria-hidden="true" />
      <p class="sunrise-ask hl-h2 hl-onscene" aria-live="polite">{up ? '' : t('shell.sunAsk')}</p>
      <button class="sunrise-sun" disabled={up} aria-label={t('shell.sunLift')}
        onPointerDown={(e) => { from.current = { y: e.clientY, lift: 0 }; e.currentTarget.setPointerCapture(e.pointerId); stage.current!.dataset.hold = '1'; }}
        onPointerMove={(e) => {
          if (!from.current || up) return;
          from.current.lift = (from.current.y - e.clientY) / (innerHeight * 0.36);
          lift(from.current.lift);
          if (from.current.lift >= 1) { from.current = null; delete stage.current!.dataset.hold; rise(); }
        }}
        onPointerUp={() => { delete stage.current!.dataset.hold; if (from.current) { from.current = null; rise(); } }}
        onPointerCancel={() => { delete stage.current!.dataset.hold; if (from.current) { from.current = null; lift(0); } }}
        onClick={rise}>
        {up ? <Evolution id="日" progress={progress} size={170} /> : <Spirit id="日" mood="sleepy" size={170} />}
      </button>
      {!up && <div class="sunrise-hint" aria-hidden="true"><i /><i /><i /></div>}
      {told && (
        <section class="sunrise-card hl-card hl-rise" aria-live="polite">
          <div class="sunrise-word">
            <Zh class="sunrise-zh">日</Zh>
            <div><div class="row"><Pinyin tone={sun.tone}>{sun.pinyin}</Pinyin><ToneLine tone={sun.tone} /></div><strong>{tl(sun.meaning)}</strong></div>
            <button class="hl-btn is-round is-sun" aria-label={t('shell.hear', { x: '日' })} onClick={() => void say('日')}><Icon name="sound" /></button>
          </div>
          <p>{t('shell.sunTold')}</p>
          <button class="hl-btn is-primary is-wide" onClick={start}>{t('shell.sunNext')}</button>
        </section>
      )}
    </main>
  );
}
