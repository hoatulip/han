import { render } from 'preact';
import { expect, it, vi } from 'vitest';
import type { ReviewEvent } from '@/contract/types';

const answers = (): ReviewEvent[] => [{ itemId: '日', itemType: 'glyph', skill: 'read', correct: true, ms: 900, hinted: false }];
// A lesson that hands over new objects each time it is asked, like a screen that builds its list on the spot.
vi.mock('@/learn', () => ({ LessonScreen: (p: { onExit: (x?: ReviewEvent[]) => void }) => <button onClick={() => p.onExit(answers())}>out</button> }));

it('tapping the way out twice keeps the answers once and the level unplayed', async () => {
  const { save } = await import('@/shell/store'), { PlayScreen } = await import('@/shell/screens/Play');
  const box = document.createElement('div');
  document.body.append(box);
  render(<PlayScreen levelId="w1-l1" />, box);
  await vi.waitFor(() => expect(box.textContent).toBe('out'), 15000);
  const button = box.querySelector('button')!;
  button.click();
  const once = JSON.stringify(save.value.cards);
  button.click();
  expect(JSON.stringify(save.value.cards)).toBe(once);
  expect(Object.keys(save.value.cards)).toHaveLength(1);
  expect([save.value.levels, save.value.met, save.value.days]).toEqual([{}, {}, []]);
}, 20000);
