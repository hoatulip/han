// Fusion board. Owned by the puzzle lane. Signature is the contract; this body is a placeholder.
import type { PuzzleLevel, ScreenProps } from '@/contract/types';
import type { JSX } from 'preact';
export function PuzzleScreen(p: ScreenProps<PuzzleLevel>): JSX.Element {
  return <div><p>Puzzle {p.level.id}</p><button onClick={() => p.onDone({ levelId: p.level.id, stars: 3, passed: true, score: 0, reviews: [], learned: [] })}>Done</button><button onClick={p.onExit}>Exit</button></div>;
}
