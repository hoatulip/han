// The course library: every part, character and word of HSK 1 to 5. Owned by the hanzi lane; the lexicon lane proposes changes to the word types.
// The game's own types stay in src/contract/types.ts. Nothing here is loaded by the beta.
//
// What is machine-derived and what is authored
//   always machine: strokes, radical, hsk, write, readings[].words, parts[].fit, uses, rank, files and order
//   authored:       meaning, hanViet, parts and roles, memory, origin, names of parts, notes on look-alikes
//   `status` says how far an entry is: 'machine' has facts only, 'authored' is written by this lane, 'game' is taken over from the reviewed game data.
import type { L10n } from '../contract/types';
export type { L10n };

/** New syllabus of 2025, in force since 13 December 2026. 7 stands for the band 7 to 9. */
export type NewLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** HSK 2.0, levels 1 to 6. A character has the level of the first word that uses it: the old exam had no list of characters. */
export type OldLevel = 1 | 2 | 3 | 4 | 5 | 6;
export interface HskLevels { new: NewLevel | null; old: OldLevel | null }
/** Which set of files an entry lives in: its level in the new syllabus, or 'old' when only the old lists have it at level 5 or below. */
export type LevelGroup = 1 | 2 | 3 | 4 | 5 | 'old';
export type Status = 'machine' | 'authored' | 'game';

/** 'shape' claims nothing: the part is only there to be seen and remembered (often a simplification or a merged form). */
export type PartRole = 'meaning' | 'sound' | 'both' | 'shape';
/** How well a sound part still works today, by machine from both readings: same syllable and tone, same syllable in another tone, same rhyme, same beginning, no longer alike. */
export type SoundFit = 'same' | 'tone' | 'rhyme' | 'start' | 'far';

export interface CharPart {
  id: string;                 // the form as it stands in the character: "氵", not "水". Look it up with partOf()
  role: PartRole;
  fit?: SoundFit;             // only for 'sound' and 'both'
}

export interface Reading {
  pinyin: string;             // with tone marks
  tone: 0 | 1 | 2 | 3 | 4;    // 0 is the neutral tone
  main?: true;                // exactly one
  meaning?: L10n;             // given when the character has several readings that mean different things
  words: string[];            // up to 6 HSK words with this reading, easiest first
}

export interface LibChar {
  id: string;
  hsk: HskLevels;
  /** Level from which the new exam asks for it by hand, or null. */
  write: NewLevel | null;
  readings: Reading[];        // those used in HSK words of levels 1 to 5
  meaning: L10n;              // one to three words
  hanViet: string;            // the Sino-Vietnamese reading that fits the main reading; '' when there is none in use. Never a Nôm reading
  radical: string;            // Kangxi radical in its full form, as dictionaries and Unihan file it: "水"
  strokes: number;            // from the stroke data the game writes with
  parts: CharPart[];          // [] when it should be learned whole
  memory: L10n;               // playful, built from today's parts. Never history
  origin?: L10n;              // only where the sources agree, reviewed by the linguist
  status: Status;
}

export type Seat = 'left' | 'right' | 'top' | 'bottom' | 'around' | 'inside' | 'middle';
export interface PartForm {
  form: string;               // "忄"
  name: string;               // what Chinese teachers call it: "竖心旁"
  pinyin: string;             // "shùxīnpáng"
  seats: Seat[];
}
export interface LibPart {
  id: string;                 // the main form: "心"
  forms: PartForm[];          // the main form first, then its variants
  pinyin: string;             // reading of the main form, '' when it has none worth learning
  meaning: L10n;              // '' in both when it is only a shape
  hanViet: string;
  job: PartRole;              // what it usually does in HSK 1 to 5 characters
  /** Short note for teachers and artists: what to picture. Playful where it must be, never given as history. */
  picture: L10n;
  parts: string[];            // for a part that is itself built from parts: 相 = 木 + 目
  tier: 'core' | 'rare';      // core: taught for itself. rare: needed by only a few characters, shown when they come up
  uses: { all: number; meaning: number; sound: number; shape: number }; // characters of HSK 1 to 5 that have it, by role
  soundKept?: number;         // share from 0 to 1 of its 'sound' uses whose syllable is still the same
  examples: string[];         // easiest first
  rank: number;               // order of usefulness, 1 is the most useful
  status: Status;
}

export type LookAlikeKind = 'shape' | 'sound' | 'both'; // 形近字, 同音字, and pairs that are both
export interface LookAlike {
  id: string;                 // "己-已-巳"
  chars: string[];
  kind: LookAlikeKind;
  tell: L10n;                 // what tells them apart, one or two sentences
  /** Words in which one is often written by mistake for the other: right, wrong, and where the difference is. */
  slips: { right: string; wrong: string }[];
  status: Status;
}

/** Teaching order. A part comes before every character that uses it; a character can be met as a part long before it is taught itself. */
export interface LearnStep { id: string; as: 'part' | 'char' }

export interface LibWord {
  id: string;                 // the word, or "word:pinyin" when two entries are written alike
  word: string;
  pinyin: string;             // dictionary tones, as the syllabus prints it
  spoken?: string;            // as said, when tone change applies
  hsk: HskLevels;
  pos: string[];              // parts of speech as in the syllabus: 名, 动, 形 ...
  meaning: L10n;
  hanViet?: string;           // only a cognate that Vietnamese really uses
  themes: string[];           // ids of themed sets
  status: Status;
}

/** src/library/hanzi/index.json: which file holds which characters, in teaching order. Small enough to load with the map. */
export interface HanziIndex {
  files: { file: string; group: LevelGroup; chars: string }[];
}
