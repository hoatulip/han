// The scroll: every character restored so far, as a painted card, one length of paper for each world.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Glyph } from '@/contract/types';
import { Evolution, Icon } from '@/art';
import { stagesOf } from '@/cards';
import { say, sfx } from '@/audio';
import { glyphs, pinyinText, words, worlds } from '@/content';
import { locale, t, tl } from '@/i18n';
import { cardFade, glyphGrowth, madeWith, playerLevel, skillGrowth, skills } from '../growth';
import { gloss } from '../levels';
import { CharCard, Scene } from '../parts';
import { calm } from '../prefs';
import { back, go, route } from '../router';
import { isPassed, save } from '../store';
import { Pinyin, SayButton, toast, ToneLine, Zh } from '../ui/bits';
import { Gear, GrowthMark } from '../ui/Plant';
import { giftOf } from './Story';
import { playHere } from '../tune';
import { Sheet } from '../ui/Sheet';

export function AlbumScreen() {
  const s = save.value, r = route.value;
  const taught = useMemo(() => glyphs.filter((g) => g.world !== null), []);
  const met = taught.filter((g) => g.id in s.met).length;
  const level = playerLevel(s.cards, taught.map((g) => g.id));
  // The guardians' gifts stand at the top of the page. There is nothing to manage.
  const tools = worlds.filter((w) => w.levels.some((l) => l.kind === 'boss' && isPassed(s, l.id))).flatMap((w) => giftOf(w.id) ?? []);
  const one = r.at === 'scroll' && r.glyph ? glyphs.find((g) => g.id === r.glyph) : undefined;
  useEffect(() => { playHere('home'); }, []);
  return (
    <main class="screen album">
      <Scene world="home" />
      <div class="page-scroll">
        <div class="paper">
          <header class="paper-head">
            <h1 class="hl-h1">{t('shell.scroll')}</h1>
            <p class="hl-body">{met === 0 ? t('shell.scrollEmpty') : t('shell.scrollCount', { n: met, all: taught.length })}</p>
            {level > 0 && <p class="paper-level"><b>{t('shell.level', { n: level })}</b><span>{t('shell.levelNote')}</span></p>}
            <span class="hl-progress" aria-hidden="true"><i style={{ width: `${(met / taught.length) * 100}%` }} /></span>
            {tools.length > 0 && <ul class="tools" aria-label={t('shell.tools')}>{tools.map((g) => <li key={g.id}><Gear id={g.id} size={54} /><b>{tl(g.name)}</b><small>{tl(g.effect)}</small></li>)}</ul>}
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
  const visit = met && grown < 3 && Object.values(save.value.cards).some((c) => c.itemId === g.id && c.due <= Date.now());
  const name = met ? `${g.id} ${g.pinyin}, ${tl(g.meaning)}. ${t(`shell.growth.${grown}`)}.${visit ? ` ${t('shell.visit')}` : ''}` : t('shell.unmet');
  return (
    <li class={met ? 'char' : 'char unmet'}>
      <button aria-label={name} onClick={() => {
        sfx('tap');
        if (met) go({ at: 'scroll', glyph: g.id });
        else toast(t('shell.unmetTap', { world: tl(worlds.find((w) => w.id === g.world)!.name) }));
      }}>
        <CharCard id={g.id} size={100} faded={cardFade[grown]} />
        {visit && <span class="char-visit" aria-hidden="true">{t('shell.visit')}</span>}
        <span class="char-foot" aria-hidden="true">{met ? <><b>{gloss(tl(g.meaning))}</b><GrowthMark n={grown} size={22} /></> : <b>?</b>}</span>
      </button>
    </li>
  );
}

export function GlyphSheet({ g, onClose }: { g: Glyph; onClose: () => void }) {
  const s = save.value;
  // Only the forms that are really attested for this character. The picture is ours, the last one is today's.
  const steps = useMemo(() => stagesOf(g.id).map((x) => ['picture', 'oracle', 'seal', 'modern'].indexOf(x)).filter((n) => n >= 0), [g.id]);
  const last = steps[steps.length - 1] ?? 3;
  const [at, setAt] = useState(calm() ? last : (steps[0] ?? 3));
  const run = useRef(0);
  const stop = () => cancelAnimationFrame(run.current);
  /** Moves through the given forms, a little over a second each. A jump over a missing form is a cut, not a morph. */
  const play = (from: number, to: number) => {
    stop();
    const path = steps.slice(from, to + 1);
    if (calm() || path.length < 2) { setAt(path[path.length - 1] ?? last); return; }
    const t0 = performance.now() + 500;
    const step = (now: number) => {
      const k = Math.max(0, (now - t0) / 1200), i = Math.min(path.length - 1, Math.floor(k)), a = path[i]!, b = path[i + 1];
      const part = Math.min(1, (k - i) / 0.6), soft = part * part * (3 - 2 * part);
      setAt(b === undefined ? a : b - a === 1 ? a + soft : part < 0.5 ? a : b);
      if (b !== undefined) run.current = requestAnimationFrame(step);
    };
    setAt(path[0]!);
    run.current = requestAnimationFrame(step);
  };
  useEffect(() => { play(0, steps.length - 1); void say(g.id); return stop; }, []);

  const uses = words.filter((w) => w.glyphs.includes(g.id)).slice(0, 6);
  const made = madeWith(glyphs, g.id).filter((x) => x.world !== null);
  const stage = Math.round(at);
  return (
    <Sheet tall label={`${g.id}, ${tl(g.meaning)}`} onClose={onClose}>
      <article class="detail" data-world={g.world ?? undefined}>
        <div class="detail-pic"><Evolution id={g.id} progress={at} size={170} /></div>
        <div class="steps" role="group" aria-label={t('shell.evolution')}>
          {steps.map((n) => <button key={n} class="step" aria-pressed={stage === n} onClick={() => { sfx('tap'); stop(); setAt(n); }}>{t(`shell.stage.${n}`)}</button>)}
          <button class="hl-btn is-round" aria-label={t('shell.replay')} onClick={() => play(0, steps.length - 1)}><Icon name="redo" size={20} /></button>
        </div>
        {steps.some((n) => n === 1 || n === 2) && <p class="hl-small">{t('shell.redrawn')}</p>}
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
          <ul class="uses">{uses.map((w) => <li key={w.id}><button class="hl-option" onClick={() => void say(w.id)}><Icon name="sound" size={20} /><Zh>{w.id}</Zh><Pinyin>{pinyinText(w)}</Pinyin><span>{tl(w.meaning)}{locale.value === 'vi' && w.hanViet ? ` (${w.hanViet})` : ''}</span></button></li>)}</ul></section>}
      </article>
    </Sheet>
  );
}
