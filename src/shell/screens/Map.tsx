// The quest map: one winding path climbing through six painted worlds, first light at the bottom, the moon at the top.
import { signal } from '@preact/signals';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Level } from '@/contract/types';
import { Companion, Guardian, Icon, Scene } from '@/art';
import { music, sfx } from '@/audio';
import { allLevels, worlds } from '@/content';
import { locale, t, tl } from '@/i18n';
import { GATE, kindIcon, layoutMap, pathThrough, type Section } from '../levels';
import { calm } from '../prefs';
import { back, go, route } from '../router';
import { currentIndex, isOpen, isPassed, save, totalStars } from '../store';
import { LevelSheet } from './LevelSheet';
import { Stars, toast } from '../ui/bits';

/** Where the companion stood when the map was last seen, so it can hop to the next stone. */
const stoodAt = signal<number | null>(null);

export const levelName = (l: Level): string => t(`shell.kind.${l.kind}`);
const levelNumber = (l: Level) => worlds.find((w) => w.id === l.world)!.levels.indexOf(l) + 1;

export function MapScreen() {
  const s = save.value;
  const scroller = useRef<HTMLDivElement>(null);
  const buddy = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState({ w: 375, h: 629 });
  const now = currentIndex(s, allLevels);
  const map = useMemo(() => layoutMap(worlds, Math.min(150, size.w * 0.27), size.h), [size]);
  const home = map.sections.findIndex((x) => now >= x.start && now < x.start + x.spots.length);
  const [seen, setSeen] = useState(Math.max(0, home));
  const [away, setAway] = useState(false);
  const r = route.value;
  const chosen = r.at === 'map' && r.level ? allLevels.find((l) => l.id === r.level) : undefined;

  const spotY = (i: number) => { const x = map.sections.find((q) => i >= q.start && i < q.start + q.spots.length)!; return x.bottom + x.spots[i - x.start]!.y; };
  const spotX = (i: number) => { const x = map.sections.find((q) => i >= q.start && i < q.start + q.spots.length)!; return x.spots[i - x.start]!.x; };
  const topFor = (i: number) => map.height - spotY(i) - (scroller.current?.clientHeight ?? size.h) * 0.56;

  useLayoutEffect(() => {
    const el = scroller.current!;
    const measure = () => setSize((o) => (o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Arrive at the current stone. When a level has just been passed, arrive at the old one and hop.
  useLayoutEffect(() => { scroller.current!.scrollTop = topFor(now); }, [map]);
  useEffect(() => {
    const old = stoodAt.value;
    stoodAt.value = now;
    if (old === null || old === now || Math.abs(old - now) > 1 || calm() || !buddy.current?.animate) return;
    const dx = spotX(old) - spotX(now), dy = spotY(now) - spotY(old);
    const a = buddy.current.animate([
      { translate: `${dx}px ${dy}px`, scale: '1 1', easing: 'ease-in' },
      { translate: `${dx}px ${dy}px`, scale: '1.12 .84', offset: 0.18, easing: 'cubic-bezier(.2,.7,.5,1)' },
      { translate: `${dx * 0.45}px ${dy * 0.45 - 70}px`, scale: '.94 1.1', offset: 0.55, easing: 'cubic-bezier(.5,0,.8,.4)' },
      { translate: '0 0', scale: '1.14 .82', offset: 0.84 },
      { translate: '0 0', scale: '1 1' },
    ], { duration: 900, delay: 250, fill: 'backwards' });
    a.onfinish = () => sfx('unlock');
  }, [now]);

  const onScroll = () => {
    const el = scroller.current!;
    const middle = map.height - el.scrollTop - el.clientHeight * 0.5;
    const i = map.sections.findIndex((x) => middle >= x.bottom && middle < x.bottom + x.height);
    if (i >= 0 && i !== seen) setSeen(i);
    setAway(Math.abs(el.scrollTop - Math.max(0, Math.min(topFor(now), el.scrollHeight - el.clientHeight))) > el.clientHeight * 0.75);
  };
  const world = worlds[seen] ?? worlds[0]!;
  useEffect(() => { music.play(world.id); }, [world.id]);

  const open = (i: number) => {
    const l = allLevels[i]!;
    if (isOpen(s, allLevels, i)) { sfx('tap'); go({ at: 'map', level: l.id }); return; }
    sfx('badSwap');
    const wait = allLevels[now]!;
    toast(wait.world === l.world
      ? t('shell.lockedHere', { n: levelNumber(wait), name: levelName(wait) })
      : t('shell.lockedWorld', { world: tl(worlds.find((w) => w.id === wait.world)!.name) }));
    document.getElementById(`node-${l.id}`)?.animate?.([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], calm() ? 0 : 260);
  };
  const nodeX = (x: number) => `calc(50% + ${x}px)`;

  return (
    <main class="screen map" data-world={world.id} data-lang={locale.value}>
      <header class="hud">
        <div class="hud-world hl-veil"><span class="hud-name">{tl(world.name)}</span><span class="hud-domain">{tl(world.domain)}</span></div>
        <span class="hud-stars hl-veil" role="img" aria-label={t('shell.totalStars', { n: totalStars.value })}><span class="lit"><Icon name="star" size={20} /></span>{totalStars.value}</span>
        <button class="hl-btn is-round" aria-label={t('shell.settings')} onClick={() => go({ at: 'settings' })}><Icon name="settings" /></button>
      </header>
      <div class="map-scroll" ref={scroller} onScroll={onScroll} tabIndex={-1}>
        <div class="map-land" style={{ height: `${map.height}px` }}>
          {map.sections.map((x, w) => <WorldPart key={x.world.id} x={x} near={Math.abs(w - seen) <= 1} now={now} top={w === map.sections.length - 1} open={open} nodeX={nodeX} />)}
          <button class="buddy" ref={buddy} tabIndex={-1} aria-hidden="true" style={{ left: nodeX(spotX(now)), bottom: `${spotY(now) + 14}px` }} onClick={() => open(now)}>
            {!isPassed(s, allLevels[now]!.id) && <span class="buddy-say">{t(now === 0 ? 'shell.start' : 'shell.next')}</span>}
            <span class="bob"><Companion mood="happy" size={82} /></span>
          </button>
        </div>
      </div>
      {away && <button class="map-back hl-btn is-small hl-pop" onClick={() => scroller.current!.scrollTo({ top: topFor(now), behavior: calm() ? 'auto' : 'smooth' })}><Companion size={30} /><span>{t('shell.backToMe')}</span></button>}
      {chosen && <LevelSheet key={chosen.id} level={chosen} number={levelNumber(chosen)} onClose={() => back()} />}
    </main>
  );
}

function WorldPart({ x, near, now, top, open, nodeX }: { x: Section; near: boolean; now: number; top: boolean; open: (i: number) => void; nodeX: (x: number) => string }) {
  const s = save.value, { world, start, spots, height } = x;
  const passed = world.levels.filter((l) => isPassed(s, l.id)).length;
  const closed = !isOpen(s, allLevels, start);
  const way = [{ x: 0, y: 0 }, { x: 0, y: GATE * 0.55 }, ...spots, ...(top ? [] : [{ x: 0, y: height }])];
  // The walked part runs from the gate to the companion.
  const walked = Math.max(0, Math.min(spots.length, now - start + 1));
  const trod = way.slice(0, closed ? 0 : walked + 2);
  return (
    <section class="land" data-world={world.id} data-closed={closed} aria-label={tl(world.name)} style={{ bottom: `${x.bottom}px`, height: `${height}px` }}>
      <div class="land-back"><div class="land-scene">{near && <Scene world={world.id} dim={closed} />}</div></div>
      <svg class="land-path" width="400" height={height} viewBox={`-200 0 400 ${height}`} aria-hidden="true">
        <path class="p-edge" d={pathThrough(way, height)} /><path class="p-road" d={pathThrough(way, height)} />
        {trod.length > 1 && <path class="p-trod" d={pathThrough(trod, height)} />}
        <path class="p-stones" d={pathThrough(way, height)} />
      </svg>
      <div class="gate">
        <svg class="gate-cloud" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70V40c20-22 48-20 62-4 12-26 52-28 70-4 16-20 50-22 66 2 18-24 54-22 68 0 16-18 46-18 60 4 14-18 50-20 74 2v30z" /></svg>
        <div class="gate-card hl-card">
          <h2 class="hl-h2">{tl(world.name)}</h2>
          <p class="hl-small">{closed ? t('shell.gateClosed') : tl(world.blurb)}</p>
          <div class="gate-row"><span class="hl-chip is-accent">{tl(world.domain)}</span>
            <span class="hl-progress" role="progressbar" aria-valuemin={0} aria-valuemax={spots.length} aria-valuenow={passed} aria-label={t('shell.worldProgress')}><i style={{ width: `${(passed / spots.length) * 100}%` }} /></span>
            <b>{passed}/{spots.length}</b></div>
        </div>
      </div>
      <ol>
        {world.levels.map((l, i) => {
          const at = spots[i]!, n = start + i, can = isOpen(s, allLevels, n), stars = s.levels[l.id]?.stars ?? 0, done = isPassed(s, l.id);
          const say = t('shell.nodeLabel', { n: i + 1, name: levelName(l) }) + ' ' + (can ? (done ? t('shell.starsOf', { n: stars }) : t('shell.ready')) : t('shell.locked'));
          return (
            <li key={l.id} style={{ left: nodeX(at.x), bottom: `${at.y}px` }}>
              {l.kind === 'boss' && near && <span class="node-guard" data-side={i % 2 ? 'l' : 'r'} aria-hidden="true"><Guardian world={world.id} hp={1} mood={done ? 'happy' : 'sleepy'} size={120} /></span>}
              <button id={`node-${l.id}`} class={`hl-node k-${l.kind} ${can ? '' : 'is-locked'} ${n === now && !done ? 'is-now' : ''} ${l.kind === 'boss' ? 'is-boss' : ''}`}
                aria-label={say} aria-current={n === now ? 'step' : undefined} onClick={() => open(n)}>
                <Icon name={can ? kindIcon[l.kind] : 'lock'} size={l.kind === 'boss' ? 40 : 32} />
              </button>
              {done && <span class="node-stars"><Stars n={stars} size={22} label={false} /></span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
