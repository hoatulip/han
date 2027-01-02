// How a line is written in pinyin for the reader. The data keeps one syllable per character, parted by spaces, so that
// sound files, judges and tests can count them. This file joins the syllables into words the way a dictionary prints them
// (shānshuǐ, Zhōngguórén, mù'ěr) and says which syllable changed its tone in speech, and why. Every syllable stays separate.
import type { L10n } from '@/contract/types';
import toneData from './data/tones.json';

/** third: ˇ before ˇ. bu and yi: 不 and 一 before certain tones. light: 不 between two copies of a word. */
export type ToneRule = 'third' | 'bu' | 'yi' | 'light';
export interface Syllable {
  han: string;
  base: string;               // as a dictionary prints it: "bù"
  said: string;               // as people say it here: "bú"
  rule?: ToneRule;            // only when the two differ
  lead: '' | ' ' | "'";       // what stands before it: nothing inside a word, a space before a new word
  tail: string;               // "," or "!" after it, usually empty
}
/** `line` is one sentence for feedback, `explain` the note shown once. */
export interface ToneNote { id: ToneRule; title: L10n; line: L10n; explain: L10n }
export const toneNotes = toneData as unknown as ToneNote[];
export const toneNote = (rule: ToneRule): ToneNote => toneNotes.find((n) => n.id === rule)!;

interface Said { pinyin: string; spoken?: string; id?: string; tokens?: string[] }

/** Entries that are several words in writing: number and measure word, verb and object, 不 or 的 and its neighbour. */
export const APART = new Set(('你好 很好 大山 一个 两个 一个人 一家人 喝茶 喝水 有人 不要 好吗 一只 上车 下车 山上 在家 回家 下雨 下雪 我的 好的 好了 '
  + '一年 一日 三个 三口 三只 两只').split(' '));
const SPLIT: Record<string, number[]> = { 大家好: [2, 1] };
const NAMES = new Set(['中国', '中国人', '中文']);

const HAN = /\p{Script=Han}/u;
const upper = (s: string) => s.charAt(0).toLocaleUpperCase('en') + s.slice(1);

/** One entry per character of a glyph, a word or a sentence. */
export function syllables(x: Said): Syllable[] {
  const base = x.pinyin.split(' '), said = (x.spoken ?? x.pinyin).split(' ');
  const out: Syllable[] = [];
  const all = (x.tokens ?? [x.id ?? '']).map((t) => [...t].filter((c) => HAN.test(c)).join(''));
  // A lone glyph that is only a shape has no character in the Han block to count: give it its one syllable.
  if (!x.tokens && base.length === 1) all[0] = x.id ?? '?';
  const flat = base.length === 1 ? [all.join('')] : [...all.join('')];
  for (const word of all) {
    const sizes = SPLIT[word] ?? (base.length === 1 ? [1] : APART.has(word) ? [...word].map(() => 1) : [[...word].length]);
    for (const size of sizes) for (let k = 0; k < size; k++) {
      const i = out.length, raw = base[i] ?? '', tail = raw.replace(/[^,.?!]/g, '');
      let b = raw.replace(/[,.?!]/g, ''), s = (said[i] ?? raw).replace(/[,.?!]/g, '');
      const han = flat[i] ?? '', lead = i === 0 ? '' : k === 0 ? ' ' : /^[aeoāáǎàēéěèōóǒò]/i.test(b) ? "'" : '';
      const rule: ToneRule | undefined = b === s ? undefined : han === '一' ? 'yi' : han !== '不' ? 'third' : s === 'bu' ? 'light' : 'bu';
      if (k === 0 && NAMES.has(word)) { b = upper(b); s = upper(s); }
      out.push({ han, base: b, said: s, ...(rule ? { rule } : {}), lead, tail });
    }
  }
  return out;
}
/** The line to print: words joined, names with a capital. 'base' has dictionary tones, 'said' the tones of speech. */
export const pinyinText = (x: Said, as: 'base' | 'said' = 'said'): string => syllables(x).map((y) => y.lead + y[as] + y.tail).join('');
/** The syllables that change in speech, empty for most lines. */
export const toneChanges = (x: Said): (Syllable & { rule: ToneRule })[] => syllables(x).filter((y): y is Syllable & { rule: ToneRule } => !!y.rule);
