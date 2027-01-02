// Puts one WritePad, or one whole screen, on the page for check-pad.mjs. Not part of the app.
import { render } from 'preact';
import { allLevels } from '@/content';
import { BossScreen, BrushScreen, LessonScreen, RecallScreen } from '..';
import { WritePad, type WritePadProps } from '../strokes/WriteCast';
export function mount(props: Omit<WritePadProps, 'onDone'>, onDone: WritePadProps['onDone']): void {
  let box = document.getElementById('pad');
  if (!box) { box = document.createElement('div'); box.id = 'pad'; box.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#6d8f9a'; document.body.append(box); }
  render(null, box); render(<WritePad {...props} onDone={onDone} />, box);
}
const DUE = [{ itemId: '山', itemType: 'glyph' as const, skill: 'read' as const }, { itemId: '水', itemType: 'glyph' as const, skill: 'listen' as const }];
export function mountScreen(id: string, onExit: (soFar?: unknown[]) => void): void {
  const box = document.createElement('div'); document.body.replaceChildren(box);
  const Any = { lesson: LessonScreen, brush: BrushScreen, boss: BossScreen, puzzle: () => null }[allLevels.find((l) => l.id === id)?.kind ?? 'puzzle'] as any;
  render(id === 'recall' ? <RecallScreen items={DUE} onDone={() => {}} onExit={onExit} /> : <Any level={allLevels.find((l) => l.id === id)} onDone={() => {}} onExit={onExit} />, box);
}
