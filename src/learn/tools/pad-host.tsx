// Puts one WritePad on the page for check-pad.mjs. Not part of the app.
import { render } from 'preact';
import { WritePad, type WritePadProps } from '../strokes/WriteCast';
export function mount(props: Omit<WritePadProps, 'onDone'>, onDone: WritePadProps['onDone']): void {
  let box = document.getElementById('pad');
  if (!box) { box = document.createElement('div'); box.id = 'pad'; box.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#6d8f9a'; document.body.append(box); }
  render(null, box); render(<WritePad {...props} onDone={onDone} />, box);
}
