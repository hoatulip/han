// The shared contract. Owned by the coordinator: lanes propose changes in their lane log, never edit here.

/** Learner's first language. Add a locale here and every missing string becomes a type error. */
export type Locale = 'en' | 'vi';
/** Language being learned. Phase 3 adds 'ja' and 'ko' (see docs/ROADMAP.md). */
export type Target = 'zh-Hans';
export type L10n = Record<Locale, string>;

export type WorldId = 'w1' | 'w2' | 'w3' | 'w4' | 'w5' | 'w6';

export type GlyphKind = 'pictograph' | 'ideograph' | 'compound' | 'phono-semantic' | 'loan' | 'component';

export interface Glyph {
  id: string;                 // the character itself, for example "日"
  pinyin: string;             // with tone marks, "rì"
  tone: 0 | 1 | 2 | 3 | 4;    // 0 is the neutral tone
  meaning: L10n;              // one or two words
  hanViet: string;            // Sino-Vietnamese reading, "nhật" ('' when there is none in use)
  strokes: number;
  kind: GlyphKind;
  parts: string[];            // component glyph ids, [] when it cannot be usefully split
  partRoles?: ('meaning' | 'sound' | 'both' | 'shape')[]; // shape: matches today's form only, claim nothing historical
  origin: L10n;               // what scholarship says about the oldest form, one or two sentences
  originConfidence: 'attested' | 'debated' | 'later-form'; // later-form: no oracle bone form, earliest is bronze/seal/modern
  story: L10n;                // memory story told through the spirit; clearly playful, never passed off as history
  world: WorldId | null;      // null for components that are only used as parts
}

export interface Word {
  id: string;                 // the word, "你好"
  pinyin: string;             // dictionary tones
  spoken?: string;            // as said, when tone change applies: "ní hǎo"
  meaning: L10n;
  hanViet?: string;           // when a useful Sino-Vietnamese cognate exists, "sơn thủy"
  glyphs: string[];
  world: WorldId;
  lesson: 1 | 2 | 3;
}

export interface GrammarPoint {
  id: string;                 // "adj-noun"
  tier: 'entry' | 'intermediate';
  world: WorldId;
  title: L10n;
  pattern: string;            // "Subject + 很 + Adjective"
  explain: L10n;              // contrast with the learner's own language; may differ a lot between locales
}

export interface Sentence {
  id: string;                 // "w2-s03"
  tokens: string[];           // chunks the learner orders: ["我", "很", "好"]
  end: '。' | '？' | '！';
  pinyin: string;
  spoken?: string;
  meaning: L10n;
  altOrders?: string[][];     // other token orders that are also correct
  grammar: string;            // GrammarPoint id
  world: WorldId;
  lesson: 1 | 2 | 3;
}

export type GoalKind = 'collect' | 'fuse' | 'score';
export interface PuzzleGoal { kind: GoalKind; id?: string; count: number }

export interface LessonLevel { kind: 'lesson'; id: string; world: WorldId; lesson: 1 | 2 | 3; glyphs: string[]; words: string[]; sentences: string[] }
export interface PuzzleLevel {
  kind: 'puzzle'; id: string; world: WorldId; index: number;
  tiles: string[];            // 4 to 6 glyph ids that fall on the board
  fusions: string[];          // glyph ids that can be made here by joining their parts
  goals: PuzzleGoal[]; moves: number; size: { cols: number; rows: number }; seed: number;
}
export interface BrushLevel { kind: 'brush'; id: string; world: WorldId; glyphs: string[] }
export interface BossLevel { kind: 'boss'; id: string; world: WorldId; glyphs: string[]; words: string[]; sentences: string[] }
export type Level = LessonLevel | PuzzleLevel | BrushLevel | BossLevel;

export interface World { id: WorldId; name: L10n; domain: L10n; blurb: L10n; guardian: L10n; levels: Level[] }

/** The four skills are scheduled separately: knowing a character's meaning is not being able to write it. */
export type Skill = 'read' | 'listen' | 'write' | 'build';
export interface ReviewEvent { itemId: string; itemType: 'glyph' | 'word' | 'sentence'; skill: Skill; correct: boolean; ms: number; hinted: boolean }

export interface LevelResult {
  levelId: string; stars: 0 | 1 | 2 | 3; passed: boolean; score: number;
  reviews: ReviewEvent[];
  learned: string[];          // glyph ids met for the first time
}

/** Every playable screen takes exactly these props. */
export interface ScreenProps<L extends Level = Level> { level: L; onDone: (r: LevelResult) => void; onExit: () => void }

export type SfxName =
  | 'tap' | 'swap' | 'badSwap' | 'match' | 'cascade' | 'fuse' | 'special' | 'correct' | 'wrong'
  | 'strokeOk' | 'strokeMiss' | 'charDone' | 'star' | 'win' | 'lose' | 'unlock' | 'page';
