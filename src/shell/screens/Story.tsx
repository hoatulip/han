// Plays story beats over the world they happen in. Always skippable, always replayable from the world's sign on the map.
import { useEffect, useRef } from 'preact/hooks';
import type { StoryBeat, WorldId } from '@/contract/types';
import { Companion, Icon } from '@/art';
import { stopVoice } from '@/audio';
import { bossSpec, getWorld, storyBeats, worlds } from '@/content';
import { t, tl } from '@/i18n';
import { Dialogue } from '../Dialogue';
import { castNames, Hero, Portrait, Scene } from '../parts';
import { back, go } from '../router';
import { gloss } from '../levels';
import { replayable } from '../story';
import { isPassed, save, update } from '../store';
import { beatTune, playScene } from '../tune';
import { Sheet } from '../ui/Sheet';

/** The name on the talking box. A guardian is named by its world, a character speaks under its own sign. */
export function nameOf(who: string, world: WorldId): string {
  const known = castNames[who];
  if (known) return tl(known);
  const of = who === 'guardian' ? world : who.startsWith('guardian-') ? who.slice(9) : null;
  const home = worlds.find((w) => w.id === of);
  // "Grandpa Moss, the napping mountain" signs as "Grandpa Moss".
  return home ? gloss(tl(home.guardian)) : who;
}

export function StoryPlayer({ beat: first, faded = 0, onDone }: { beat: StoryBeat; faded?: number; onDone: () => void }) {
  const over = useRef(false);
  const end = () => {
    if (over.current) return;
    over.current = true;
    stopVoice();
    update((s) => ({ story: [...new Set([...s.story, first.id])] }));
    onDone();
  };
  const line = (at: number) => playScene(beatTune(first, at, first === storyBeats.at(-1)));
  useEffect(() => () => playScene(null), [first]);
  const lines = first.lines.map((l) => ({ who: nameOf(l.who, first.world), text: tl(l.text), zh: l.zh, portrait: <Portrait who={l.who === 'guardian' ? `guardian-${first.world}` : l.who} mood={l.mood} size={104} /> }));
  return (
    <div class="story" data-world={first.world}>
      <Scene world={first.world} faded={faded} />
      <div class="story-stage" aria-hidden="true"><Hero pose="stand" size={170} /><Companion size={84} /></div>
      <button class="story-skip hl-btn is-small" onClick={end}>{t('shell.skip')}</button>
      <Dialogue lines={lines} onLine={line} onDone={end} />
    </div>
  );
}

/** The story so far in one world. Opened from its sign on the map. */
export function StorySheet({ world, onPlay }: { world: WorldId; onPlay: (b: StoryBeat) => void }) {
  const s = save.value, list = replayable(storyBeats, s.story, world, (id) => isPassed(s, id));
  return (
    <Sheet label={tl(getWorld(world).name)} onClose={() => back()}>
      <div class="intro" data-world={world}>
        <p class="hl-label">{tl(getWorld(world).domain)}</p>
        <h2 class="hl-h1">{tl(getWorld(world).name)}</h2>
        <p class="hl-body">{tl(getWorld(world).blurb)}</p>
        <h3 class="hl-h3">{t('shell.storySoFar')}</h3>
        {list.length === 0 && <p class="hl-body">{t('shell.storyNone')}</p>}
        <ul class="beats">{list.map((b, i) => <li key={b.id}><button class="hl-option" onClick={() => onPlay(b)}><Icon name="play" size={20} /><span>{i + 1}. {tl(b.lines[0]!.text)}</span></button></li>)}</ul>
      </div>
    </Sheet>
  );
}
export const openStory = (world: WorldId) => go({ at: 'story', world });

/** What a guardian gives when it wakes, if anything. */
export const giftOf = (world: WorldId) => { try { return bossSpec(world).gift; } catch { return undefined; } };
