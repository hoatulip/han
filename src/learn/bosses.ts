// Boss fights as data. One attack the player can read, one change half way, one character written to finish.
// The design lane owns the choices; this file only needs a row per world.
import type { WorldId } from '@/contract/types';
/** Each attack is a learning task: what the boss takes away, the learner puts back. */
export type Attack = 'read' | 'listen' | 'order' | 'parts' | 'missing' | 'cloze';
export interface BossSpec { attack: Attack; twist: Attack; rounds: [number, number]; /** Written from memory to end the fight. Falls back to a character of the level. */ finish?: string }
export const BOSSES: Record<WorldId, BossSpec> = {
  w1: { attack: 'missing', twist: 'order', rounds: [4, 3], finish: '明' },
  w2: { attack: 'listen', twist: 'order', rounds: [4, 3], finish: '好' },
  w3: { attack: 'cloze', twist: 'order', rounds: [4, 3], finish: '米' },
  w4: { attack: 'parts', twist: 'order', rounds: [4, 3], finish: '心' },
  w5: { attack: 'order', twist: 'listen', rounds: [4, 3], finish: '回' },
  w6: { attack: 'listen', twist: 'order', rounds: [4, 3], finish: '年' },
};
