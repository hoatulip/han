// The journey: one road climbing through six painted places, first light at the bottom, the moon at the top.
// Levels are landmarks beside the road. The hero and the otter walk from one to the next.
import { signal } from '@preact/signals';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Level, StoryBeat, World } from '@/contract/types';
import { Companion, Guardian, Icon } from '@/art';
import { sfx } from '@/audio';
import { allLevels, storyBeats, worlds } from '@/content';
import { t, tl } from '@/i18n';
import { Hero, Landmark, MapArt, Scene } from '../parts';
import { between, kindIcon, layoutMap, MAP_W, pathThrough, type Section, type Spot } from '../levels';
import { calm } from '../prefs';
import { settle } from '../settle';
import { playHere } from '../tune';
import { back, go, route } from '../router';
import { currentIndex, fadedness, isOpen, isPassed, save, totalStars, unlockEverything, update } from '../store';
import { Stars, toast } from '../ui/bits';
import { dueAfter, dueArrival } from '../story';
import { LevelSheet } from './LevelSheet';
import { openStory, StoryPlayer, StorySheet } from './Story';

/** Where the hero stood when the map was last seen, so it can walk to the next landmark. */
const stoodAt = signal<number | null>(null);

/** How far the colour reached in each land when the map was last seen. */
const lastLit = new Map<string, number>();

export const levelName = (l: Level): string => t(`shell.kind.${l.kind}`);
const worldOf = (l: Level) => worlds.find((w) => w.id === l.world)!;
const levelNumber = (l: Level) => worldOf(l).levels.indexOf(l) + 1;
const map = layoutMap(worlds);
const sectionOf = (i: number) => map.sections.find((q) => i >= q.start && i < q.start + q.spots.length) ?? map.sections[0]!;
/** In map units, measured up from the very bottom of the whole journey. */
const placeOf = (i: number): Spot => { const q = sectionOf(i), p = q.spots[i - q.start]!; return { x: p.x, y: q.bottom + p.y }; };
/** Landmarks stand on the outer side of the bend, so the road and the walkers stay in view. */
const sideOf = (p: Spot, i: number) => (p.x > 8 ? 1 : p.x < -8 ? -1 : i % 2 ? -1 : 1);
const fadeOf = (w: World) => fadedness(save.value, w.levels);

/** The stops of a walk between two neighbouring landmarks. */
function walk(from: number, to: number): Spot[] {
  const a = placeOf(from), b = placeOf(to);
  if (sectionOf(from) === sectionOf(to)) return [a, between(a, b, 0.36), between(a, b, 0.68), b];
  const edge = Math.max(sectionOf(from).bottom, sectionOf(to).bottom);
  return [a, { x: 0, y: edge }, { x: 0, y: edge + 70 }, b];
}

export function MapScreen() {
  const s = save.value;
  const scroller = useRef<HTMLDivElement>(null), group = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 375, h: 560 });
  const now = currentIndex(s, allLevels), here = sectionOf(now);
  const u = Math.min(size.w, 560) / MAP_W;                              // pixels per map unit
  const [seen, setSeen] = useState(map.sections.indexOf(here));
  const [away, setAway] = useState(false);
  const r = route.value;
  const chosen = r.at === 'map' && r.level ? allLevels.find((l) => l.id === r.level) : undefined;
  // What is told over the map before it can be used. In order: the beat after the last level, the walk, the title card of a
  // new world, its arrival beat. The walk always lies between two beats, so they never play back to back.
  const after = dueAfter(storyBeats, s.story, allLevels, now, isPassed(s, allLevels[now]!.id))[0];
  const arrive = dueArrival(storyBeats, s.story, here.world.id)[0];
  const carded = s.arrived.includes(here.world.id);
  const [replay, setReplay] = useState<StoryBeat | null>(null);
  const [walking, setWalking] = useState(stoodAt.value !== null && stoodAt.value !== now);
  const showing = replay ? 'replay' : after ? 'after' : walking ? null : !carded ? 'card' : arrive ? 'arrive' : null;
  // The very first time, the road leads straight into level one.
  const brandNew = useRef(!unlockEverything.value && (!carded || !!arrive) && now === 0 && !s.levels[allLevels[0]!.id]);
  useEffect(() => { if (!showing && !walking && brandNew.current && r.at === 'map') { brandNew.current = false; go({ at: 'play', level: allLevels[0]!.id }); } }, [showing]);
  const topFor = (i: number) => (map.height - placeOf(i).y) * u - size.h * 0.6;

  useLayoutEffect(() => {
    const el = scroller.current!;
    const measure = () => setSize((o) => (o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => { scroller.current!.scrollTop = topFor(now); }, [size, now]);

  // A level was just passed: walk there from the last landmark, the otter a step behind.
  useEffect(() => {
    if (after) return;                                                 // the walk waits until it has been told
    const old = stoodAt.value;
    stoodAt.value = now;
    if (!walking) return;
    const arrived = () => setWalking(false);
    if (old === null || now !== old + 1 || calm() || !group.current?.animate) { const id = setTimeout(arrived, 600); return () => clearTimeout(id); }
    const stops = walk(old, now), end = stops[stops.length - 1]!, hops = stops.length - 1;
    const frames: Keyframe[] = [];
    stops.forEach((p, i) => {
      const dx = (p.x - end.x) * u, dy = (end.y - p.y) * u, o = i / hops;
      frames.push({ translate: `${dx}px ${dy}px`, scale: i && i < hops ? '1.12 .86' : '1 1', offset: o, easing: 'cubic-bezier(.2,.7,.5,1)' });
      const q = stops[i + 1];
      if (q) frames.push({ translate: `${((p.x + q.x) / 2 - end.x) * u}px ${(end.y - (p.y + q.y) / 2) * u - 34 * u}px`, scale: '.94 1.1', offset: o + 0.5 / hops, easing: 'cubic-bezier(.5,0,.8,.4)' });
    });
    const runs = [...group.current.children].map((el, k) => el.animate(frames, { duration: 340 * hops, delay: 350 + k * 110, fill: 'backwards' }));
    runs[0]?.finished.then(() => { sfx('unlock'); arrived(); }, arrived);
  }, [now, after === undefined]);

  const onScroll = () => {
    const el = scroller.current!;
    const middle = map.height - (el.scrollTop + el.clientHeight * 0.5) / u;
    const i = map.sections.findIndex((x) => middle >= x.bottom && middle < x.bottom + x.height);
    if (i >= 0 && i !== seen) setSeen(i);
    const want = Math.max(0, Math.min(topFor(now), el.scrollHeight - el.clientHeight));
    setAway(Math.abs(el.scrollTop - want) > el.clientHeight * 0.75);
  };
  const world = worlds[seen] ?? worlds[0]!;
  useEffect(() => { playHere(world.id); }, [world.id]);

  const open = (i: number) => {
    const l = allLevels[i]!;
    if (isOpen(s, allLevels, i)) { sfx('tap'); go({ at: 'map', level: l.id }); return; }
    sfx('badSwap');
    const wait = allLevels[now]!;
    toast(wait.world === l.world
      ? t('shell.lockedHere', { n: levelNumber(wait), name: levelName(wait) })
      : t('shell.lockedWorld', { world: tl(worldOf(wait).name) }));
    document.getElementById(`node-${l.id}`)?.animate?.([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], calm() ? 0 : 280);
  };

  const spot = placeOf(now), side = sideOf(spot, now - here.start);
  const aside = allLevels[now]!.kind === 'boss' ? 78 : 20;             // a guardian is wide: stand clear of its face and its tag
  const px = (n: number) => `${(n * u).toFixed(1)}px`;
  const left = (x: number) => `calc(50% + ${px(x)})`;
  return (
    <main class="screen map" data-world={world.id}>
      <header class="hud">
        <div class="hud-world plate"><span class="hud-name">{tl(world.name)}</span><span class="hud-domain">{tl(world.domain)}</span></div>
        {away ? <button class="map-back hl-btn is-small hl-pop" aria-label={t('shell.backToMe')} onClick={() => scroller.current!.scrollTo({ top: topFor(now), behavior: calm() ? 'auto' : 'smooth' })}><Icon name="map" size={20} /><span>{t('shell.backToMe')}</span></button>
          : <span class="hud-stars plate" role="img" aria-label={t('shell.totalStars', { n: totalStars.value })}><span class="lit"><Icon name="star" size={20} /></span>{totalStars.value}</span>}
        <button class="hl-btn is-round" aria-label={t('shell.settings')} onClick={() => go({ at: 'settings' })}><Icon name="settings" /></button>
      </header>
      <div class="map-mist" aria-hidden="true" />
      <div class="map-scroll" ref={scroller} onScroll={onScroll} tabIndex={-1}>
        <div class="map-land" style={{ height: px(map.height) }}>
          {map.sections.map((x, w) => <WorldPart key={x.world.id} x={x} u={u} wide={size.w > MAP_W * 2 * u} near={Math.abs(w - seen) <= 1} now={now} top={w === map.sections.length - 1} open={open} />)}
          <i class="map-glow" aria-hidden="true" style={{ left: left(spot.x - side * (aside + 14)), bottom: px(spot.y + 8), '--u': u } as never} />
          <div class="walkers" ref={group} style={{ zIndex: 20, '--u': u } as never}>
            <button class="buddy" tabIndex={-1} aria-hidden="true" style={{ left: left(spot.x - side * aside), bottom: px(spot.y - 14) }} onClick={() => open(now)}>
              {!isPassed(s, allLevels[now]!.id) && <span class="buddy-say">{t(now === 0 ? 'shell.start' : 'shell.next')}</span>}
              <Hero pose="stand" size={Math.round(92 * u)} />
            </button>
            <span class="friend" aria-hidden="true" style={{ left: left(spot.x - side * (aside + 46)), bottom: px(spot.y - 20) }}><Companion size={Math.round(48 * u)} /></span>
          </div>
        </div>
      </div>
      {chosen && !showing && !walking && <LevelSheet key={chosen.id} level={chosen} number={levelNumber(chosen)} onClose={() => back()} />}
      {r.at === 'story' && !replay && <StorySheet world={here.world.id === r.world ? here.world.id : (worlds.find((w) => w.id === r.world) ?? here.world).id} onPlay={setReplay} />}
      {showing === 'replay' && <StoryPlayer key={replay!.id} beat={replay!} faded={fadeOf(worlds.find((w) => w.id === replay!.world)!)} onDone={() => setReplay(null)} />}
      {showing === 'after' && <StoryPlayer key={after!.id} beat={after!} faded={fadeOf(worlds.find((w) => w.id === after!.world)!)} onDone={() => undefined} />}
      {showing === 'card' && <Arrival world={here.world} onDone={() => update((x) => ({ arrived: [...new Set([...x.arrived, here.world.id])] }))} />}
      {showing === 'arrive' && <StoryPlayer key={arrive!.id} beat={arrive!} faded={fadeOf(here.world)} onDone={() => undefined} />}
    </main>
  );
}

/** Entering a world for the first time: its name over its painting, still pale. Tap or wait. */
function Arrival({ world, onDone }: { world: World; onDone: () => void }) {
  const done = useRef(onDone), ref = useRef<HTMLButtonElement>(null);
  done.current = onDone;
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    sfx('unlock');
    if (calm()) return;                                                // nothing disappears by itself when movement is reduced
    const id = setTimeout(() => done.current(), 2600);
    return () => clearTimeout(id);
  }, []);
  const n = worlds.indexOf(world) + 1, go = () => { settle(); done.current(); };
  return (
    <button class="arrival" ref={ref} data-world={world.id} onClick={go} aria-label={`${tl(world.name)}. ${tl(world.blurb)} ${t('shell.talkEnd')}`}>
      <Scene world={world.id} faded={fadeOf(world)} />
      <span class="arrival-card" aria-hidden="true">
        <span class="arrival-n">{t('shell.place', { n })}</span>
        <span class="arrival-name">{tl(world.name)}</span>
        <span class="arrival-line"><i /><b>{tl(world.domain)}</b><i /></span>
        <span class="arrival-blurb">{tl(world.blurb)}</span>
      </span>
      <span class="arrival-who" aria-hidden="true"><Hero pose="walk" size={150} /><Companion size={78} /></span>
    </button>
  );
}

/** `wide`: the window is wider than the painting, so the land goes on, mirrored, at both sides. */
function WorldPart({ x, u, wide, near, now, top, open }: { x: Section; u: number; wide: boolean; near: boolean; now: number; top: boolean; open: (i: number) => void }) {
  const s = save.value, { world, start, spots, way, height } = x;
  const passed = world.levels.filter((l) => isPassed(s, l.id)).length, closed = !isOpen(s, allLevels, start);
  const px = (n: number) => `${(n * u).toFixed(1)}px`;
  // Colour lies on the road up to the next place to play, and grows there when a level has been passed since the last look.
  const whole = fadeOf(world) === 0, lit = passed || fadeOf(world) < 1 ? spots[Math.min(passed, spots.length - 1)]!.y + 40 : 0;
  const [wonY, setWonY] = useState(Math.min(lit, lastLit.get(world.id) ?? lit));
  useEffect(() => { lastLit.set(world.id, lit); const id = setTimeout(() => setWonY(lit), 60); return () => clearTimeout(id); }, [lit]);
  const painting = near && <><MapArt world={world.id} />{wide && ['left', 'right'].map((k) => <div key={k} class={`land-more is-${k}`}><MapArt world={world.id} /></div>)}</>;
  const walked = Math.max(0, Math.min(spots.length, now - start + 1));
  const trod = closed ? [] : way.slice(0, passed === spots.length ? undefined : walked + 2);
  const road = pathThrough(top ? way.slice(0, -1) : way, height);
  return (
    <section class="land" data-world={world.id} data-closed={closed} aria-label={tl(world.name)} style={{ bottom: px(x.bottom), height: px(height), '--u': u } as never}>
      {!whole && <div class="land-art is-pale" style={{ width: px(MAP_W * 2), marginLeft: px(-MAP_W) }}>{painting}</div>}
      {wonY > 0 && <div class={`land-art is-won ${whole ? 'is-whole' : ''}`} style={{ width: px(MAP_W * 2), marginLeft: px(-MAP_W), '--won': px(wonY) } as never}>{painting}</div>}
      {start > 0 && <svg class="gate-cloud" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62C14 40 42 42 54 52 66 24 108 26 120 48 138 30 166 32 180 50 200 26 238 28 252 50 270 36 294 38 308 52 326 32 360 36 370 54 382 46 394 50 400 58V78C380 92 352 88 340 76 322 92 290 90 278 76 260 90 226 92 212 76 192 92 158 90 146 76 126 90 96 90 82 76 62 92 30 90 18 76 10 84 2 82 0 78Z" /></svg>}
      {!MapArt.paintsRoad && <svg class="land-road" width={px(MAP_W)} height={px(height)} style={{ marginLeft: px(-MAP_W / 2) }} viewBox={`${-MAP_W / 2} 0 ${MAP_W} ${height}`} aria-hidden="true">
        <path class="p-edge" d={road} /><path class="p-road" d={road} />{trod.length > 1 && <path class="p-trod" d={pathThrough(trod, height)} />}
        <path class="p-stones" d={road} /></svg>}
      <div class="gate" style={{ height: px(170) }}>
        <button class="gate-card" onClick={() => { sfx('page'); openStory(world.id); }}>
          <h2>{tl(world.name)}</h2>
          <p class="hl-small">{closed ? t('shell.gateClosed') : tl(world.domain)}</p>
          <div class="gate-row"><span class="hl-progress" role="progressbar" aria-valuemin={0} aria-valuemax={spots.length} aria-valuenow={passed} aria-label={t('shell.worldProgress')}><i style={{ width: `${(passed / spots.length) * 100}%` }} /></span><b>{passed}/{spots.length}</b></div>
          <span class="gate-more"><Icon name="book" size={16} /> {t('shell.story2')}</span>
        </button>
      </div>
      <ol>
        {world.levels.map((l, i) => {
          const at = spots[i]!, n = start + i, can = isOpen(s, allLevels, n), stars = s.levels[l.id]?.stars ?? 0, done = isPassed(s, l.id);
          const side = sideOf(at, i), big = l.kind === 'boss', w = big ? 148 : 104;
          const say = `${t('shell.nodeLabel', { n: i + 1, name: levelName(l) })} ${can ? (done ? t('shell.starsOf', { n: stars }) : t('shell.ready')) : t('shell.locked')}`;
          return (
            <li key={l.id} style={{ left: `calc(50% + ${px(at.x + side * (big ? 6 : 46))})`, bottom: px(at.y + (big ? 10 : 12)), zIndex: 10 - i }}>
              <button id={`node-${l.id}`} class={`place k-${l.kind} ${can ? '' : 'is-locked'} ${n === now && !done ? 'is-now' : ''}`} style={{ width: px(w) }}
                aria-label={say} aria-current={n === now ? 'step' : undefined} onClick={() => open(n)}>
                <span class="place-art">{near && (big ? <Guardian world={world.id} hp={done ? 0 : 1} mood={done ? 'happy' : 'sleepy'} size={Math.round(w * u)} /> : <Landmark kind={l.kind} state={can ? (done ? 'done' : 'open') : 'locked'} world={world.id} />)}
                  {near && l.kind === 'lesson' && <i class="place-sign hl-hanzi" lang="zh-Hans">{l.glyphs[0]}</i>}</span>
                <span class="place-tag"><Icon name={can ? kindIcon[l.kind] : 'lock'} size={18} />{done ? <Stars n={stars} size={17} label={false} /> : <b>{i + 1}</b>}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
