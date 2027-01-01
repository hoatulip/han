// Audio API. Owned by the audio lane. Signatures are the contract; these bodies are placeholders.
import { signal } from '@preact/signals';
import type { SfxName, WorldId } from '@/contract/types';

export const audioSettings = signal({ sfx: 0.7, music: 0.35, voice: 1, muted: false });
/** Call from the first user gesture. Safe to call more than once. */
export function unlockAudio(): void {}
/** Speaks a glyph, word or sentence id. Resolves when it ends, or at once if nothing can play. Never rejects. */
export async function say(_id: string, _opts: { slow?: boolean } = {}): Promise<void> {}
export function stopVoice(): void {}
export function sfx(_name: SfxName, _level = 0): void {}
export const music = { play(_track: WorldId | 'home' | 'boss'): void {}, stop(): void {} };
