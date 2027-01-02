// The one talking box for the whole game: paper, a portrait, a name, tap anywhere to go on.
// It fills its nearest positioned ancestor and sits at the bottom of it. Any lane may use it:
//   <Dialogue lines={[{ who: t('learn.otter'), portrait: <Portrait who="otter" size={96} />, text: t('learn.hello') }]} onDone={next} />
// Keep lines to two short sentences.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/art';
import { say, sfx, stopVoice } from '@/audio';
import { getSentence, pinyinText, sentenceText } from '@/content';
import { t } from '@/i18n';
import { wholeLines } from './prefs';
import { settle } from './settle';

/** `zh` is a sentence id. The sentence is shown large above the words, with its pinyin, and spoken once. */
export interface Line { who: string; portrait?: ComponentChildren; text: string; zh?: string }

/** `onLine` tells which line has just begun. */
export function Dialogue({ lines, onLine, onDone }: { lines: Line[]; onLine?: (at: number) => void; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);          // letters visible so far
  const box = useRef<HTMLButtonElement>(null);
  const over = useRef(false);
  const line = lines[at], letters = line ? [...line.text] : [];
  const whole = shown >= letters.length, zh = line?.zh ? sentence(line.zh) : null;

  useEffect(() => { box.current?.focus({ preventScroll: true }); if (!lines.length) onDone(); }, []);
  useEffect(() => {
    if (!line) return;
    if (wholeLines()) { setShown(Infinity); return; }
    setShown(0);
    const id = setInterval(() => setShown((n) => { if (n >= letters.length) clearInterval(id); return n + 1; }), 24);
    return () => clearInterval(id);
  }, [at, line?.text]);

  useEffect(() => { if (line) onLine?.(at); }, [at]);
  useEffect(() => { if (zh) void say(zh.id); return stopVoice; }, [at]);

  if (!line) return null;
  const next = () => {
    if (!whole) { setShown(Infinity); return; }       // the first tap finishes the line, the next one turns the page
    if (over.current) return;
    sfx('page');
    if (at + 1 < lines.length) setAt(at + 1); else { over.current = true; settle(); onDone(); }
  };
  return (
    <div class="talk" role="dialog" aria-label={line.who}>
      <div class="talk-box" data-zh={zh !== null}>
        {/* The whole box is one button; the play button lies on top of it. */}
        <button class="talk-go" ref={box} onClick={next}><span class="sr">{t(at + 1 < lines.length ? 'shell.talkNext' : 'shell.talkEnd')}</span></button>
        {line.portrait && <span class="talk-face" aria-hidden="true" key={at}>{line.portrait}</span>}
        <span class="talk-who">{line.who}</span>
        {/* Screen readers get the whole line at once; the letters appearing are only for the eye. */}
        <div class="talk-text"><span class="sr" aria-live="polite">{line.who}: {line.text}</span>
          {zh && <div class="talk-zh"><div><span class="hl-hanzi" lang="zh-Hans">{sentenceText(zh)}</span><span class="hl-pinyin" lang="zh-Latn-pinyin">{pinyinText(zh)}</span></div>
            <button class="hl-btn is-round is-sun" aria-label={t('shell.hear', { x: sentenceText(zh) })} onClick={() => void say(zh.id)}><Icon name="sound" /></button></div>}
          <span aria-hidden="true">{letters.slice(0, shown).join('')}<span class="talk-rest">{whole ? '' : letters.slice(shown).join('')}</span></span></div>
        <span class="talk-next" aria-hidden="true" data-on={whole} />
      </div>
    </div>
  );
}

const sentence = (id: string) => { try { return getSentence(id); } catch { return null; } };
