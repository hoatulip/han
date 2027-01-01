// Learning screens. Owned by the learn lane. Signatures are the contract; these bodies are placeholders.
import type { BossLevel, BrushLevel, LessonLevel, LevelResult, ReviewEvent, ScreenProps, Skill } from '@/contract/types';
import type { JSX } from 'preact';

const stub = (name: string) => (p: ScreenProps<any>) => (
  <div><p>{name} {p.level.id}</p><button onClick={() => p.onDone({ levelId: p.level.id, stars: 3, passed: true, score: 0, reviews: [], learned: p.level.glyphs ?? [] })}>Done</button><button onClick={p.onExit}>Exit</button></div>
);
export const LessonScreen: (p: ScreenProps<LessonLevel>) => JSX.Element = stub('Lesson');
export const BrushScreen: (p: ScreenProps<BrushLevel>) => JSX.Element = stub('Brush');
export const BossScreen: (p: ScreenProps<BossLevel>) => JSX.Element = stub('Boss');
/** Recall: a short mixed session over items that are due. Used by the shell for the daily recall. */
export function RecallScreen(p: { items: { itemId: string; itemType: ReviewEvent['itemType']; skill: Skill }[]; onDone: (r: LevelResult) => void; onExit: () => void }): JSX.Element {
  return <div><p>Recall {p.items.length}</p><button onClick={p.onExit}>Exit</button></div>;
}
/** A character drawn from real stroke outlines, the same everywhere in the game. */
export function Hanzi(p: { char: string; size?: number; color?: string }): JSX.Element {
  return <span lang="zh-Hans" style={{ fontSize: (p.size ?? 64) * 0.9, color: p.color }}>{p.char}</span>;
}
