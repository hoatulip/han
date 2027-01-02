// Which music plays. Every place has its own; a story beat may lay another over it, and the place comes back by itself when the beat ends.
// Silence before the first touch and the mute setting are handled once for all sound, in prefs.ts.
import { computed, signal } from '@preact/signals';
import type { StoryBeat } from '@/contract/types';
import { music } from '@/audio';

type Track = Parameters<typeof music.play>[0];
const place = signal<Track | null>(null), scene = signal<Track | null>(null);
/** What should be heard now. */
export const tune = computed(() => scene.value ?? place.value);
let on = false;
const follow = () => { if (!on) { on = true; tune.subscribe((x) => { if (x) music.play(x); }); } };

/** The music of a screen. It waits while a story beat has its own. */
export const playHere = (x: Track) => { place.value = x; follow(); };
/** The music of a story beat, or null to go back to the music of the place. */
export function playScene(x: Track | null): void {
  clearTimeout(leaving);
  follow();
  // Going back waits a moment: the next screen may be about to name its music, and a bar of the old one in between sounds like a mistake.
  if (x) scene.value = x; else leaving = setTimeout(() => { scene.value = null; }, 150);
}
let leaving: ReturnType<typeof setTimeout> | undefined;

/** Master Bai brings his tune when he first speaks, and it stays until the beat is over, so it does not jump from line to line.
 *  In the last beat of all, the moon comes back with the Moon Weaver's words and the ending begins there. */
export function beatTune(beat: StoryBeat, at: number, last: boolean): 'scholar' | 'ending' | null {
  const heard = beat.lines.slice(0, at + 1).map((l) => l.who);
  if (last && heard.includes('weaver')) return 'ending';
  return heard.some((who) => who === 'bai' || who === 'guardian-w6' || (who === 'guardian' && beat.world === 'w6')) ? 'scholar' : null;
}
