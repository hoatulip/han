// Daily recall: "fresh ink for characters met before". Nothing here can be lost, broken or owed.
import { useEffect, useState } from 'preact/hooks';
import { Companion, Icon } from '@/art';
import { sfx } from '@/audio';
import { locale, t } from '@/i18n';
import { glyphs, worlds } from '@/content';
import { LANTERNS, lanterns, months } from '../growth';
import { CharCard, Hero, Scene } from '../parts';
import { back, go, route } from '../router';
import { dayOf, dueNow, recordResult, save } from '../store';
import { playHere } from '../tune';
import { Says } from '../ui/bits';
import { Lanterns, Plant } from '../ui/Plant';
import { RecallGo } from './Play';
import { CanDo, Petals } from './Result';
import type { LevelResult } from '@/contract/types';

const isGlyph = new Set(glyphs.map((g) => g.id));
const monthName = (m: string, style: 'long' | 'short') => new Date(`${m}-15T12:00:00`).toLocaleDateString(locale.value, { month: style }).replace(/^T/, locale.value === 'vi' ? 't' : 'T');

export function RecallHome() {
  const r = route.value, s = save.value;
  const [done, setDone] = useState<LevelResult | null>(null);
  useEffect(() => { playHere('home'); }, []);
  if (r.at === 'recall' && r.go && !done) return <RecallGo onDone={(x) => { recordResult({ ...x, learned: [] }, 'recall'); setDone(x); sfx('win'); back({ at: 'recall' }); }} />;
  if (done) return <RecallDone result={done} onClose={() => setDone(null)} />;

  const now = Date.now(), due = dueNow(s, now), [month, ...old] = months(s.days, dayOf(now));
  const who = [...new Set(due.map((c) => c.itemId))].filter((id) => isGlyph.has(id)).slice(0, 3);
  const any = Object.keys(s.cards).length > 0;
  const go1 = () => { sfx('page'); go({ at: 'recall', go: true }); };
  return (
    <main class="screen recall" data-world={worlds[0]!.id}>
      <Scene world="home" dim />
      <div class="page-scroll"><div class="recall-in">
        <h1 class="hl-h1 hl-onscene">{t('shell.recall')}</h1>
        <section class="hl-card recall-card">
          {due.length > 0 ? <>
            <div class="recall-who" aria-hidden="true">{who.length ? who.map((id) => <CharCard key={id} id={id} size={84} faded={0.3} />) : <Companion mood="happy" size={96} />}</div>
            <h2 class="hl-h2">{t(due.length === 1 ? 'shell.dueOne' : 'shell.due', { n: due.length })}</h2>
            <p class="hl-body">{t('shell.dueWhy')}</p>
            <button class="hl-btn is-primary is-wide big" onClick={go1}><Icon name="recall" />{t('shell.recallGo')}</button>
          </> : <>
            <Says mood="sleepy" size={84}>{t(any ? 'shell.nothingDue' : 'shell.nothingYet')}</Says>
            {any ? <button class="hl-btn is-wide" onClick={go1}>{t('shell.recallAnyway')}</button>
              : <button class="hl-btn is-primary is-wide" onClick={() => go({ at: 'map' })}>{t('shell.toMap')}</button>}
          </>}
        </section>
        <section class="hl-card month">
          <Plant days={month!.days} size={150} />
          <div><h2 class="hl-h3">{t('shell.monthPlant', { month: monthName(month!.month, 'long') })}</h2>
            <p class="hl-body">{t(month!.days === 0 ? 'shell.days0' : month!.days === 1 ? 'shell.days1' : 'shell.days', { n: month!.days })}</p>
            <p class="hl-small">{t('shell.plantNote')}</p></div>
        </section>
        {old.length > 0 && <section class="hl-card shelf"><h2 class="hl-h3">{t('shell.shelf')}</h2>
          <ul>{old.slice(0, 12).map((m) => <li key={m.month}><Plant days={m.days} size={62} /><small>{monthName(m.month, 'short')}</small></li>)}</ul></section>}
        <section class="hl-card lamp-card"><Lanterns lit={lanterns(s.recalls.length).lit} /><p class="hl-small">{t('shell.lanternNote', { n: s.recalls.length, all: LANTERNS })}</p></section>
      </div></div>
    </main>
  );
}

function RecallDone({ result, onClose }: { result: LevelResult; onClose: () => void }) {
  return (
    <main class="screen result" data-world="w1">
      <Scene world="home" dim />
      <Petals />
      <div class="result-scroll"><div class="result-in">
        <div class="result-hero"><Hero pose="cast" size={150} /><Companion mood="happy" size={76} /></div>
        <div class="hl-card result-card">
          <h1 class="hl-h1">{t('shell.recallDone')}</h1>
          <Lanterns lit={lanterns(save.value.recalls.length).lit} />
          <p class="hl-body">{t('shell.lanternLit')}</p>
          <CanDo result={result} />
        </div>
      </div></div>
      <div class="result-foot"><button class="hl-btn is-primary big" autofocus onClick={onClose}>{t('shell.done')}</button></div>
    </main>
  );
}
