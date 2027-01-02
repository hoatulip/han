// Shapes of the word library. They follow src/contract/types.ts. The hanzi lane owns src/library/types.ts: these move there
// once it exists, see harness/lanes/lexicon.md.
import type { L10n } from '@/contract/types';

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;           // 7 stands for the band 7 to 9
export type WordClass = 'n' | 'v' | 'adj' | 'adv' | 'num' | 'mw' | 'pron' | 'prep' | 'conj' | 'part' | 'interj' | 'sound' | 'prefix' | 'suffix';

export interface LexWord {
  id: string;                 // the word; a second reading adds it after a slash: "还/huán"
  han: string;                // always only the characters: "还"
  pinyin: string;             // dictionary tones, one syllable per character: "yī bǎi"
  spoken?: string;            // as said, when a tone changes: "yì bǎi"
  pos?: WordClass[];
  measure?: string[];         // measure words, the usual one first
  meaning: L10n;
  hanViet?: string;           // Sino-Vietnamese reading, only when it helps a Vietnamese reader
  note?: L10n;                // use, traps, culture. English and Vietnamese may say different things
  chars: string[];            // the characters it is written with, each once
  hsk?: HskLevel;             // syllabus of 2025
  hsk2?: 1 | 2 | 3 | 4 | 5 | 6; // old lists (HSK 2.0)
  outside?: true;             // needed for a set, but in none of the lists for levels 1 to 5
  theme: string;              // theme id, see themes.json
  rights?: 'review';
}

/** A whole sentence or fixed line for a situation. */
export interface Phrase {
  id: string;                 // "travel-hotel-03"
  han: string;                // with punctuation
  pinyin: string;
  spoken?: string;
  meaning: L10n;
  note?: L10n;
  chars: string[];
}

export interface ThemeSection { id: string; title: L10n; words: string[]; phrases: string[] }
export interface ThemeSet { id: string; title: L10n; intro?: L10n; sections: ThemeSection[] }
