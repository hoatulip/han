// The one talking box for the whole game: paper, a portrait, a name, tap anywhere to go on.
// It fills its nearest positioned ancestor and sits at the bottom of it. Any lane may use it:
//   <Dialogue lines={[{ who: t('learn.otter'), portrait: <Portrait who="otter" size={96} />, text: t('learn.hello') }]} onDone={next} />
// Keep lines to two short sentences.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { sfx } from '@/audio';
import { t } from '@/i18n';
import { calm } from './prefs';

/** `zh` is a line of Chinese shown under the words, for example what a guardian says. */
export interface Line { who: string; portrait?: ComponentChildren; text: string; zh?: string }

export function Dialogue({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);          // letters visible so far
  const box = useRef<HTMLButtonElement>(null);
  const over = useRef(false);
  const line = lines[at], letters = line ? [...line.text] : [];
  const whole = shown >= letters.length;

  useEffect(() => { box.current?.focus({ preventScroll: true }); if (!lines.length) onDone(); }, []);
  useEffect(() => {
    if (!line) return;
    if (calm()) { setShown(Infinity); return; }
    setShown(0);
    const id = setInterval(() => setShown((n) => { if (n >= letters.length) clearInterval(id); return n + 1; }), 24);
    return () => clearInterval(id);
  }, [at, line?.text]);

  if (!line) return null;
  const next = () => {
    if (!whole) { setShown(Infinity); return; }       // the first tap finishes the line, the next one turns the page
    if (over.current) return;
    sfx('page');
    if (at + 1 < lines.length) setAt(at + 1); else { over.current = true; onDone(); }
  };
  return (
    <div class="talk" role="dialog" aria-label={line.who}>
      <button class="talk-box" ref={box} onClick={next}>
        {line.portrait && <span class="talk-face" aria-hidden="true" key={at}>{line.portrait}</span>}
        <span class="talk-who">{line.who}</span>
        {/* Screen readers get the whole line at once; the letters appearing are only for the eye. */}
        <span class="talk-text"><span class="sr" aria-live="polite">{line.text}</span><span aria-hidden="true">{letters.slice(0, shown).join('')}<span class="talk-rest">{whole ? '' : letters.slice(shown).join('')}</span></span></span>
        <span class="talk-next" aria-hidden="true" data-on={whole} />
        <span class="sr">{t(at + 1 < lines.length ? 'shell.talkNext' : 'shell.talkEnd')}</span>
      </button>
    </div>
  );
}
