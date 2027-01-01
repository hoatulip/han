// Small shared pieces of the learning screens.
import type { ComponentChildren, JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import { Icon } from '@/art';
import { audioSettings, say } from '@/audio';
import type { Glyph } from '@/contract/types';
import { getGlyph, getSentence, getWord } from '@/content';
import { locale, t, tl } from '@/i18n';
import { Hanzi } from '../Hanzi';
import type { ItemRef } from '../session';

/** Sound can be off in settings. Listening tasks then show the sound in writing instead of asking the impossible. */
export const canHear = () => !audioSettings.value.muted && audioSettings.value.voice > 0;

export interface Info { text: string; pinyin: string; spoken?: string; meaning: string; tone?: Glyph['tone'] }
export function info(it: ItemRef): Info {
  if (it.type === 'glyph') { const g = getGlyph(it.id); return { text: g.id, pinyin: g.pinyin, meaning: tl(g.meaning), tone: g.tone }; }
  if (it.type === 'word') { const w = getWord(it.id); return { text: w.id, pinyin: w.pinyin, spoken: w.spoken, meaning: tl(w.meaning) }; }
  const s = getSentence(it.id); return { text: s.tokens.join('') + s.end, pinyin: s.pinyin, spoken: s.spoken, meaning: tl(s.meaning) };
}

/** How the voice moves on the five-line scale: 55, 35, 21(4), 51. The dashed rise of tone 3 is only for a slow, final word. */
export function Contour({ tone, w = 64 }: { tone: Glyph['tone']; w?: number }): JSX.Element {
  const y = (n: number) => 58 - (n - 1) * 12;
  const d = { 1: `M12 ${y(5)}H84`, 2: `M12 ${y(3)}C40 ${y(3)} 62 ${y(3.9)} 84 ${y(5)}`, 3: `M12 ${y(2)}C26 ${y(1.1)} 40 ${y(1)} 56 ${y(1)}`, 4: `M12 ${y(5)}C40 ${y(4.6)} 62 ${y(3)} 84 ${y(1)}`, 0: `M46 ${y(3)}h6` }[tone];
  return <svg class="lr-contour" data-tone={tone} viewBox="0 0 96 70" width={w} height={(w * 70) / 96} aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => <path key={n} class="lr-stave" d={`M6 ${y(n)}H90`} />)}
    <path class="lr-voice" d={d} />{tone === 3 && <path class="lr-voice is-maybe" d={`M56 ${y(1)}C68 ${y(1.2)} 78 ${y(2.4)} 84 ${y(4)}`} />}
  </svg>;
}
export const toneName = (n: Glyph['tone']) => (n ? t('learn.toneN', { n }) : t('learn.toneNeutral'));

export const Pinyin = ({ children, tone, big }: { children: ComponentChildren; tone?: number; big?: boolean }) => <span lang="zh-Latn-pinyin" class={`hl-pinyin ${big ? 'is-big' : ''}`} data-tone={tone}>{children}</span>;

export function Say({ id, slow, big, label }: { id: string; slow?: boolean; big?: boolean; label?: string }): JSX.Element {
  return <button type="button" class={`hl-btn ${big ? 'lr-bigsay is-sun' : label ? 'is-small' : 'is-round'}`} data-say={id} aria-label={label ? undefined : t(slow ? 'learn.slow' : 'learn.listen')} onClick={() => void say(id, { slow })}>
    <Icon name={slow ? 'slow' : 'sound'} size={big ? 44 : 22} />{label && <span>{label}</span>}</button>;
}
/** Speaks once when it appears. */
export function useSay(id: string | undefined, key: string, delay = 260) {
  useEffect(() => { if (!id) return; const q = setTimeout(() => void say(id), delay); return () => clearTimeout(q); }, [key, id]);
}

/** Character, sound and meaning together. Only for after an answer, or a first meeting. */
export function FullItem({ it, size = 44 }: { it: ItemRef; size?: number }): JSX.Element {
  const x = info(it), long = it.type === 'sentence';
  return <div class={`lr-full ${long ? 'is-long' : ''}`}>
    <Hanzi char={x.text} size={long ? Math.min(34, 300 / [...x.text].length) : size} />
    <span class="lr-full-t"><Pinyin tone={x.tone}>{x.spoken ?? x.pinyin}</Pinyin><span class="lr-mean">{x.meaning}</span></span>
  </div>;
}

// Patterns are written once in the content, in English terms. Vietnamese learners read the terms they know from school.
const TERMS: [RegExp, string][] = [[/Measure word/g, 'Lượng từ'], [/Adjective/g, 'Tính từ'], [/Animal/g, 'Con vật'], [/Noun/g, 'Danh từ'], [/Number/g, 'Số'], [/Object/g, 'Tân ngữ'], [/Owner/g, 'Chủ sở hữu'], [/Place/g, 'Nơi chốn'], [/Sentence/g, 'Câu'], [/Someone/g, 'Ai đó'], [/Statement/g, 'Câu kể'], [/Subject/g, 'Chủ ngữ'], [/Thing/g, 'Vật'], [/Time/g, 'Thời gian'], [/Verb/g, 'Động từ']];
export const patternText = (x: string): string => (locale.value === 'vi' ? TERMS.reduce((a, [k, v]) => a.replace(k, v), x) : x);
