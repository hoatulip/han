// Plays story beats over the world they happen in. Always skippable, always replayable from the world's sign on the map.
import { useEffect, useRef } from 'preact/hooks';
import type { WorldId } from '@/contract/types';
import { Companion, Icon } from '@/art';
import { stopVoice } from '@/audio';
import { getWorld } from '@/content';
import { t, tl } from '@/i18n';
import { shell } from '@/i18n/strings/shell';
import { Dialogue } from '../Dialogue';
import { castNames, Hero, Portrait, Scene, story, type StoryBeat } from '../parts';
import { back, go } from '../router';
import { replayable } from '../story';
import { isPassed, save, update } from '../store';
import { Sheet } from '../ui/Sheet';

export const nameOf = (who: string): string => (castNames[who] ? tl(castNames[who]) : `who.${who}` in shell ? t(`shell.who.${who}`) : who);

export function StoryPlayer({ beats, faded = 0, onDone }: { beats: StoryBeat[]; faded?: number; onDone: () => void }) {
  const first = beats[0];
  const over = useRef(false);
  const end = () => {
    if (over.current) return;
    over.current = true;
    stopVoice();
    update((s) => ({ story: [...new Set([...s.story, ...beats.map((b) => b.id)])] }));
    onDone();
  };
  useEffect(() => { if (!first) end(); }, []);
  if (!first) return null;
  const lines = beats.flatMap((b) => b.lines).map((l) => ({ who: nameOf(l.who), text: tl(l.text), zh: l.zh, portrait: <Portrait who={l.who} size={104} /> }));
  return (
    <div class="story" data-world={first.world}>
      <Scene world={first.world} faded={faded} />
      <div class="story-stage" aria-hidden="true"><Hero pose="stand" size={170} /><Companion size={84} /></div>
      <button class="story-skip hl-btn is-small" onClick={end}>{t('shell.skip')}</button>
      <Dialogue lines={lines} onDone={end} />
    </div>
  );
}

/** The story so far in one world. Opened from its sign on the map. */
export function StorySheet({ world, onPlay }: { world: WorldId; onPlay: (b: StoryBeat) => void }) {
  const s = save.value, list = replayable(story, s.story, world, (id) => isPassed(s, id));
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
