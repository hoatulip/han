// Audio API. Owned by the audio lane. Signatures are the contract.
// Nothing here ever throws or rejects: a browser without sound plays the same game in silence.
import type { SfxName, WorldId } from '@/contract/types';
import { audioSettings, liveMixer, mixer, unlock, waking } from './context';
import { current, halt, start, tuning } from './music';
import { SCORES, type TrackId } from './scores';
import { castLevel, fuseLevel, renderSfx } from './sfx';
import { hasClip, preload, speak, stopVoice as stopSpeech } from './voice';

export { audioSettings };
/** Call from the first user gesture. Safe to call more than once. */
export function unlockAudio(): void { unlock(); syncMusic(); }

/** Speaks a glyph, word or sentence id. Resolves when it ends, or at once if nothing can play. Never rejects. */
export async function say(id: string, opts: { slow?: boolean } = {}): Promise<void> { try { await speak(id, !!opts.slow); } catch { /* silence */ } }
export function stopVoice(): void { stopSpeech(); }
/** Optional: load clips for the coming screen so the first listen is immediate. */
export function preloadVoice(ids: string[]): void { try { preload(ids); } catch { /* not needed */ } }
/** True when a measured clip is shipped for this id, false when say() would use the device voice. */
export const hasVoice = (id: string): boolean => hasClip(id);

const last = new Map<string, number>();
/** level: step for match, cascade, strokeOk, ink and star; element for fuse (0 wood, 1 fire, 2 earth, 3 metal, 4 water);
 *  for cast, 1 is the 大 version and castSfx picks the element from the character. */
export function sfx(name: SfxName, level = 0): void {
  try {
    const s = audioSettings.value; if (s.muted || !(s.sfx > 0)) return;
    const m = mixer(); if (!m || (m.ctx.state !== 'running' && !waking())) return;
    const now = m.ctx.currentTime, key = `${name}${level}`; if (now - (last.get(key) ?? -1) < 0.03) return; last.set(key, now);
    renderSfx(m, name, level, now + 0.004, tuning());
  } catch { /* silence */ }
}

/** The right sound for casting this character, for example castSfx('水', true) for 大水. */
export function castSfx(id: string, big = false): void { sfx('cast', castLevel(id, big)); }
/** The fusion sound with the element that suits the new character. */
export function fuseSfx(id: string): void { sfx('fuse', fuseLevel(id)); }

let wanted: TrackId | null = null;
function syncMusic() {
  try {
    const s = audioSettings.value, on = wanted && !s.muted && s.music > 0, m = on ? mixer() : liveMixer();
    if (!m) return; if (on) { if (current.id !== wanted) start(m, wanted!); } else halt(m);
  } catch { /* silence */ }
}
let watching = false;
export const music = {
  /** Loops a track until another is asked for. Asking for the one already playing changes nothing. */
  play(track: WorldId | 'home' | 'boss' | 'title' | 'scholar' | 'ending'): void {
    if (!Object.hasOwn(SCORES, track)) return; wanted = track; syncMusic();
    if (!watching) { watching = true; audioSettings.subscribe(() => syncMusic()); }
  },
  stop(): void { wanted = null; syncMusic(); },
};
