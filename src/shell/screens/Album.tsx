// The scroll: every character restored so far, as a painted card, one length of paper for each world.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Glyph } from '@/contract/types';
import { Evolution, Icon } from '@/art';
import { music, say, sfx } from '@/audio';
import { glyphs, words, worlds } from '@/content';
import { locale, t, tl } from '@/i18n';
import { cardFade, glyphGrowth, madeWith, skillGrowth, skills } from '../growth';
import { gloss } from '../levels';
import { CharCard, Scene } from '../parts';
import { calm } from '../prefs';
import { back, go, route } from '../router';
import { save } from '../store';
import { Pinyin, SayButton, toast, ToneLine, Zh } from '../ui/bits';
import { GrowthMark } from '../ui/Plant';
import { Sheet } from '../ui/Sheet';

export function AlbumScreen() {
  const s = save.value, r = route.value;
  const taught = useMemo(() => glyphs.filter((g) => g.world !== null), []);
  const met = taught.filter((g) => g.id in s.met).length;
  const one = r.at === 'scroll' && r.glyph ? glyphs.find((g) => g.id === r.glyph) : undefined;
  useEffect(() => { music.play('home'); }, []);
  return (
    <main class="screen album">
      <Scene world="home" />
      <div class="page-scroll">
        <div class="paper">
          <header class="paper-head">
            <h1 class="hl-h1">{t('shell.scroll')}</h1>
            <p class="hl-body">{met === 0 ? t('shell.scrollEmpty') : t('shell.scrollCount', { n: met, all: taught.length })}</p>
            <span class="hl-progress" aria-hidden="true"><i style={{ width: `${(met / taught.length) * 100}%` }} /></span>
          </header>
          {worlds.map((w) => {
            const here = taught.filter((g) => g.world === w.id);
            if (!here.length) return null;
            return (
              <section key={w.id} class="length" data-world={w.id} aria-label={tl(w.name)}>
                <h2 class="length-name"><span>{tl(w.domain)}</span><i /><b>{here.filter((g) => g.id in s.met).length}/{here.length}</b></h2>
                <ul>{here.map((g) => <Card key={g.id} g={g} met={g.id in s.met} />)}</ul>
              </section>
            );
          })}
        </div>
      </div>
      {one && <GlyphSheet key={one.id} g={one} onClose={() => back({ at: 'scroll' })} />}
    </main>
  );
}

function Card({ g, met }: { g: Glyph; met: boolean }) {
  const grown = met ? (Math.max(1, glyphGrowth(save.value.cards, g.id)) as 1 | 2 | 3 | 4) : 0;
  const name = met ? `${g.id} ${g.pinyin}, ${tl(g.meaning)}. ${t(`shell.growth.${grown}`)}` : t('shell.unmet');
  return (
    <li class={met ? 'char' : 'char unmet'}>
      <button aria-label={name} onClick={() => {
        sfx('tap');
        if (met) go({ at: 'scroll', glyph: g.id });
        else toast(t('shell.unmetTap', { world: tl(worlds.find((w) => w.id === g.world)!.name) }));
      }}>
        <CharCard id={g.id} size={100} faded={cardFade[grown]} />
        <span class="char-foot" aria-hidden="true">{met ? <><b>{gloss(tl(g.meaning))}</b><GrowthMark n={grown} size={22} /></> : <b>?</b>}</span>
      </button>
    </li>
  );
}

export function GlyphSheet({ g, onClose }: { g: Glyph; onClose: () => void }) {
  const s = save.value;
  const [at, setAt] = useState(calm() ? 3 : 0);
  const run = useRef(0);
  const play = () => {
    cancelAnimationFrame(run.current);
    if (calm()) { setAt(3); return; }
    const t0 = performance.now() + 500;
    const step = (now: number) => {
      const k = Math.max(0, (now - t0) / 1000), whole = Math.min(3, Math.floor(k / 1.2)), part = Math.min(1, ((k / 1.2) % 1) / 0.6);
      const p = whole >= 3 ? 3 : whole + part * part * (3 - 2 * part);
      setAt(p);
      if (p < 3) run.current = requestAnimationFrame(step);
    };
    setAt(0);
    run.current = requestAnimationFrame(step);
  };
  useEffect(() => { play(); void say(g.id); return () => cancelAnimationFrame(run.current); }, []);

  const uses = words.filter((w) => w.glyphs.includes(g.id)).slice(0, 6);
  const made = madeWith(glyphs, g.id).filter((x) => x.world !== null);
  const stage = Math.round(at);
  return (
    <Sheet tall label={`${g.id}, ${tl(g.meaning)}`} onClose={onClose}>
      <article class="detail" data-world={g.world ?? undefined}>
        <div class="detail-pic"><Evolution id={g.id} progress={at} size={170} /></div>
        <label class="detail-time"><span class="sr">{t('shell.evolution')}</span>
          <input type="range" min={0} max={3} step={0.01} value={at} aria-valuetext={t(`shell.stage.${stage}`)}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (by) { e.preventDefault(); cancelAnimationFrame(run.current); setAt(Math.min(3, Math.max(0, Math.round(at) + by))); }
            }}
            onInput={(e) => { cancelAnimationFrame(run.current); setAt(Number(e.currentTarget.value)); }} /></label>
        <div class="detail-stage"><span class="hl-small">{t(`shell.stage.${stage}`)}</span><button class="hl-btn is-quiet is-small" onClick={play}><Icon name="redo" size={18} />{t('shell.replay')}</button></div>
        <header class="detail-head">
          <Zh class="detail-zh">{g.id}</Zh>
          <div class="detail-say"><div class="row"><Pinyin tone={g.tone}>{g.pinyin}</Pinyin><ToneLine tone={g.tone} /></div><strong class="hl-h3">{tl(g.meaning)}</strong>
            {locale.value === 'vi' && g.hanViet && <span class="hl-chip is-accent">Hán Việt: <b>{g.hanViet}</b></span>}</div>
          <div class="row"><SayButton id={g.id} /><SayButton id={g.id} slow /></div>
        </header>
        <section><h3 class="hl-label">{t('shell.howStrong')}</h3>
          <ul class="growths">{skills.map((k) => { const n = skillGrowth(s.cards, g.id, k); return (
            <li key={k}><GrowthMark n={n} size={40} /><b>{t(`shell.skill.${k}`)}</b><small>{t(`shell.growth.${n}`)}</small></li>); })}</ul></section>
        <button class="hl-btn is-primary is-wide" onClick={() => go({ at: 'write', glyph: g.id })}><Icon name="brush" />{t('shell.practise', { x: g.id })}</button>
        <section class="tale"><h3 class="hl-h3">{t('shell.origin')} <span class="hl-chip">{t(`shell.sure.${g.originConfidence}`)}</span></h3><p>{tl(g.origin)}</p></section>
        <section class="tale tale-story"><h3 class="hl-h3">{t('shell.story')} <span class="hl-chip">{t('shell.storyNote')}</span></h3><p>{tl(g.story)}</p></section>
        {g.parts.length > 0 && <section><h3 class="hl-label">{t('shell.madeOf')}</h3><p class="sum">{g.parts.map((p, i) => <span key={i}>{i > 0 && <b>+</b>}<Zh>{p}</Zh></span>)}</p></section>}
        {made.length > 0 && <section><h3 class="hl-label">{t('shell.partOf')}</h3>
          <p class="sum">{made.map((m) => (m.id in s.met ? <Zh key={m.id}>{m.id}</Zh> : <span key={m.id} class="hidden-one" role="img" aria-label={t('shell.unmet')}>?</span>))}</p></section>}
        {uses.length > 0 && <section><h3 class="hl-label">{t('shell.words')}</h3>
          <ul class="uses">{uses.map((w) => <li key={w.id}><button class="hl-option" onClick={() => void say(w.id)}><Icon name="sound" size={20} /><Zh>{w.id}</Zh><Pinyin>{w.pinyin}</Pinyin><span>{tl(w.meaning)}{locale.value === 'vi' && w.hanViet ? ` (${w.hanViet})` : ''}</span></button></li>)}</ul></section>}
      </article>
    </Sheet>
  );
}
