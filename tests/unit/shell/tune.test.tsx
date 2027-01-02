import { render } from 'preact';
import { expect, it, vi } from 'vitest';
import { storyBeats } from '@/content';

const asked: string[] = [];
vi.mock('@/audio', async (real) => ({ ...(await real<object>()), music: { play: (x: string) => asked.push(x), stop: () => {} } }));
const beat = (id: string) => storyBeats.find((b) => b.id === id)!;
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

it('Master Bai has his tune from his first word to the end of the beat', async () => {
  const { beatTune } = await import('@/shell/tune');
  for (const b of storyBeats) {
    const from = b.lines.findIndex((l) => l.who === 'bai' || l.who === 'guardian-w6' || (b.world === 'w6' && l.who === 'guardian'));
    b.lines.forEach((_, i) => expect(beatTune(b, i, false), `${b.id} ${i}`).toBe(from >= 0 && i >= from ? 'scholar' : null));
  }
});
it('the last beat of all turns to the ending, and the result keeps it without a break', async () => {
  const { beatTune, playHere, playScene, tune } = await import('@/shell/tune');
  const last = storyBeats.at(-1)!, tunes = last.lines.map((_, i) => beatTune(last, i, true));
  expect(tunes[0]).toBe('scholar');
  expect(tunes.at(-1)).toBe('ending');
  asked.length = 0;
  playHere('boss'); playScene('scholar'); playScene('ending'); playScene(null); playHere('ending');
  await wait(220);
  expect(tune.value).toBe('ending');
  expect(asked).toEqual(['boss', 'scholar', 'ending']);
});
it('a beat lays its music over the place, and the place comes back', async () => {
  const { playHere, tune } = await import('@/shell/tune'), { StoryPlayer } = await import('@/shell/screens/Story');
  const box = document.body.appendChild(document.createElement('div'));
  playHere('w3');
  render(<StoryPlayer beat={beat('w3-after-b1')} onDone={() => render(null, box)} />, box);
  await vi.waitFor(() => expect(tune.value).toBe('scholar'));
  box.querySelector<HTMLButtonElement>('.story-skip')!.click();
  await vi.waitFor(() => expect(tune.value).toBe('w3'));
});
it('nothing sounds before the first touch, and never while muted', async () => {
  const { audioSettings } = await import('@/audio'), { boot } = await import('@/shell/boot'), { setSettings } = await import('@/shell/store');
  Object.assign(window, { __han: {} });
  boot();
  expect(audioSettings.value.muted).toBe(true);
  dispatchEvent(new Event('pointerdown'));
  expect(audioSettings.value.muted).toBe(false);
  setSettings({ muted: true });
  expect(audioSettings.value.muted).toBe(true);
});
