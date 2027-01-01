# Change requests from design, version 2
Built on what is already on your branches (checked 1 Jan 2027: engine and recall clues in puzzle, `session.ts` in learn, `Dialogue`, party and land in shell, all 48 levels in content's draft). Story: `docs/STORY.md`. Rules: `docs/GDD.md`.
Seven P0, seven P1. Effort: S under an hour of lane work, M a few, L a day.

## Contract patch (coordinator). All additive
```ts
// ---------- story ----------
/** 'guardian' is the guardian of the beat's own world. 'guardian-w1' is that guardian visiting another world. A glyph id speaks as that spirit. */
export type Speaker = 'mo' | 'dot' | 'jing' | 'bai' | 'weaver' | 'guardian' | `guardian-${WorldId}` | (string & {});
export interface StoryLine {
  who: Speaker;
  text: L10n;                 // what the learner reads. With `zh`, it carries the meaning of the sentence
  zh?: string;                // sentence id, already taught here. Shown large above the text and spoken
  mood?: 'idle' | 'happy' | 'wow' | 'sad' | 'sleepy';
}
export interface StoryBeat {
  id: string;                 // "w2-after-b1"
  world: WorldId;
  when: 'arrive' | `after:${string}` | 'boss-intro' | 'boss-outro';   // after:<levelId>
  lines: StoryLine[];
}

// ---------- guardians ----------
export type BossTask = 'hear-glyph' | 'hear-word' | 'hear-sentence' | 'build' | 'build-by-ear' | 'gap' | 'peek' | 'peek-pair' | 'missing' | 'reunion';
export type GearId = 'inkstone' | 'inkstick' | 'ladle' | 'whisker' | 'paper';
export interface BossSpec {
  world: WorldId;
  who: Speaker;               // 'guardian', or 'bai' in w6
  bleached: string;           // the character that was washed away
  pattern: { name: L10n; tell: L10n; task: BossTask; beats: number };
  twist: { task: BossTask; beats: number; line: StoryLine };
  finale: { glyph: string; frame?: string; lines: StoryLine[] };      // frame: sentence id whose gap the glyph fills
  gift?: { id: GearId; name: L10n; effect: L10n };
}

// ---------- board ----------
export type GoalKind = 'collect' | 'fuse' | 'score' | 'mist';         // 'mist' only for CR-09
// PuzzleLevel gains
  /** Up to 3 characters lending a power, in order. One that is also in `fusions` starts asleep and wakes when first made. */
  helpers?: string[];
  /** CR-09. One number per cell, row by row: 0 clear, 1 thin, 2 thick. */
  mist?: number[];
// SfxName gains
  | 'ink' | 'cast' | 'tell'
```
Content API: `storyBeats: StoryBeat[]`, `beatAt(world, when): StoryBeat | undefined`, `bossSpec(world): BossSpec`,
`storyOf(sentenceId): StoryBeat | undefined`.

---
# P0

## CR-01 content, P0, M: adopt the story
**What.** Move `docs/design/story.json` into `src/content/data/` (`cast`, `beats`, `bosses`, and one new sentence, `w6-s24` 我不会。). Polish both languages; you own the words, we own who, when, what happens and the jokes' purpose. Keep lines under 90 characters. Set `world.guardian`
for w6 to Master Bai; the Moon Weaver becomes the host who speaks in beats. World blurbs: pale on arrival, not cheerful.
**Small data fixes the fights need.** Each finishing character must be in its world's brush level or be made of two parts that are: w5 `w5-b1` swap 国 for 回 and add 回 to `w5-boss`; w6 `w6-b1` swap 的 for 会. (w2 好 is covered by 女 and 子.)
**Accept.** Validator: every Chinese character in a line is taught by then; `zh` exists and is taught by then; both locales; each world has arrive, boss-intro and boss-outro; 1 to 6 lines per beat. Our check script's logic is 20 lines and is in the lane log.
**Why.** Owner's spine for the game. Without it the worlds are wallpaper.

## CR-02 shell, P0, M: the journey plays
1. **Beats.** Your `Dialogue` and `story` save field, driven by `beatAt`. Arrive: title card (2 s or a tap), then lines. `after:` plays when the player continues from the result, before the map. Add **Skip** (ends the beat), a `zh` row (large `Hanzi`, pinyin, play button, spoken once) and "Hear the story" at each gate.
   Two beats never play back to back: if `boss-outro` meets the next `arrive`, the second waits until the road is walked.
2. **Sun meets moon.** In `FirstSun`, after 日 is told: "Bring them together." Drag 日 to 月 (a tap or Enter also works), 明 is spoken, light crosses the valley, then the w1 arrive beat, then lesson one. Do not put 明 in `met`: it is discovered on the board.
3. **No wall.** `isOpen`: a level also opens when the one before is a puzzle with `plays >= 2`, passed or not. `currentIndex` must then move past it. The second loss offers "Go on, come back later" next to "Again".
4. **Gear and gifts.** After a won guardian the result shows the gift and its one-line effect. No inventory screen: the tools stand on the book page.
**Accept.** Playwright: fresh start to first lesson in under 90 seconds with no typing, sun lifted, 明 made; every beat can be finished by keyboard, and skipped; losing w1-p2 twice opens w1-l3; a reload in the middle of a beat neither loses nor repeats progress.
**Why.** This is where a set of levels becomes a journey, and D-008 says nothing may lock learning.

## CR-03 learn, P0, S: the writing pad as a component. Please push this first, puzzle waits for it
```ts
export interface WriteOutcome { how: 'memory' | 'helped' | 'skipped'; review?: ReviewEvent }   // 'memory': no outline, no hint
export function WritePad(p: {
  char: string; help: 'trace' | 'outline' | 'none';
  look?: 'paper' | 'air';       // air: no sheet, no frame, glowing ink over whatever is behind
  size?: number;                // default 280, must work at 240
  onDone: (o: WriteOutcome) => void; onCancel?: () => void;
}): JSX.Element;
```
**What.** Your grader and your rule "hint after 2 misses, ghost after 3", with no page around it. `onDone` within 100 ms of the last accepted stroke, no praise screen: the world's answer is the praise. Keep the player's own strokes on screen, wobble included, until then.
**Accept.** Works over the board at 375 x 629 with no page scroll while drawing. 水 written cleanly with `none` gives `memory` and a `write` review with `hinted: false`; any outline or hint gives `helped` and `hinted: true`.
**Why.** Writing is casting. This is the verb of the whole game: board, brush level and finishing move.

## CR-04 puzzle, P0, L: ink, charms, powers
**What.** `cast()` beside `apply()`. Your `clear`, `setOff` and `settle` do the hard part: a power is only a function from a chosen cell to a set of cells.
```ts
// src/puzzle/powers.ts, pure
export const BRUSHFUL = 10;
/** Gear by the world being played: [ink held, ink at the start, ink back for writing from memory]. */
export const GEAR: Record<WorldId, [number, number, number]> =
  { w1: [10, 0, 3], w2: [20, 0, 3], w3: [20, 3, 3], w4: [20, 5, 3], w5: [20, 5, 5], w6: [20, 5, 5] };
export interface Power { id: string; aim: 'cell' | 'kind' | 'none'; big: boolean; targets?: string[] }
//  水 火 山: cell, big.  雨 雪: none, big.  明: none.  去: kind.  吃: kind, targets ['鱼'].  喝: kind, targets ['茶','水'].
export function powerCells(s: PuzzleState, id: string, at: Cell | null, big: boolean): Cell[];   // 雨 draws from s.rng; the rest are fixed

// PuzzleState gains
ink: number; gear: [number, number, number]; helpers: { id: string; awake: boolean }[];          // copy() must clone helpers

export interface Cast { id: string; at: Cell | null; big: boolean; written: 'memory' | 'helped' | 'skipped' }
export type CastProblem = 'ink' | 'asleep' | 'target' | 'big' | 'over';
export function castProblem(s: PuzzleState, c: Cast): CastProblem | null;
export function cast(s: PuzzleState, c: Cast): Applied;     // a problem returns the same state and no events
// PuzzleEvent gains
| { type: 'cast'; id: string; big: boolean; at: Cell | null; cells: Cell[] }
| { type: 'ink'; have: number; gained: number }
| { type: 'wake'; id: string }
```
**Cells.** R, C the chosen row and column; rows count downwards; always clipped to the board.
| Power | Normal | 大 |
|---|---|---|
| 水 | column C from R to the floor, plus (floor, C-1) and (floor, C+1) | columns C-1 to C+1 from R to the floor |
| 火 | row R | rows R-1 to R+1 |
| 山 | P = min(R, rows-3); row P+i, columns C-i to C+i, i = 0 to 2 | P = min(R, rows-4); the same, i = 0 to the floor |
| 明 | every 日 and 月 | not allowed |
| 吃 喝 去 | every tile with the chosen tile's id, never a lantern | not allowed |
| 雨 | per column one random row r: r and r+1 | two different random rows per column |
| 雪 | bottom 2 rows | bottom 3 rows |

**Ink.** In `apply`: +1 per matched group in any chain, +3 per fusion, +5 instead when called, up to what the gear holds. Waking gives +10. `cast` costs 10, or 20 with 大, no move, then gives the gear's ink back if written from memory. Its own clears give no ink. 大 is hidden while the gear holds only 10.
**End.** `lost` only when `movesLeft <= 0` and no awake charm has a legal cast. At zero moves swaps are illegal, casts are not.
**Screen.** Charms of 52 px or more with the character only, two ink drops, a sleeping look. Hold, or "?", opens picture, sound and meaning. Tap, aim with cells glowing (drag or arrow keys), `WritePad look="air"` over the dimmed board with a **Cast** button; the last stroke fires. 明 雨 雪 skip aiming.
`help` is `'outline'` if the character is taught in this world, `'none'` if earlier. With 大: write 大, then the noun, then `say` the word. Until CR-07 lands, a coloured wash is the effect.
**Reviews.** Casting records nothing. Pass on the pad's `write` review. 吃 and 喝 give one `read` for the verb: right on a right target, wrong on the other verb's target.
**Accept.** One unit test per cell of the table, corners included; 2,000 seeded games with random casts leave no hole and always end; `sim` reports casts per game: `knows` 2 to 4. Bots cast when its `moveValue` beats their best swap by 20%.
**Why.** The signature of the game, and the reason to fuse instead of match. If you must cut inside it, ship 明 水 火 山 大 first.

## CR-05 content with puzzle, P0, S: charms on your 18 boards
Your tiles, goals and fusions stand. Add `helpers` (* wakes when made), then tune `moves` and counts with `npm run sim` to the wave table in the GDD, within 7 points.
| | p1 | p2 | p3 |
|---|---|---|---|
| w1 | 明* | 水 明* | 火 山 明* |
| w2 | 火 大 | 山 水 大 | 火 山 大 |
| w3 | 水 火 大 | 喝 山 大 | 吃* 喝 火 |
| w4 | 火 水 大 | 山 水 大 | 火 山 大 |
| w5 | 水 山 大 | 去 火 大 | 去 山 大 |
| w6 | 明* 去 火 | 雨 雪* 大 | 去 雨 大 |

One change: **w3-p3** needs a drink on the board, or 喝 has nothing to do and the only real 吃 or 喝 decision in the game is missing. Replace 女 with 茶, drop the 妈 fusion. Also add the words 大火 大水 (flood) 大雨 大雪 beside 大山, in both languages, so they can be spoken.
**Accept.** Validator: a helper is taught before the level or makeable on it; 明 needs 日 or 月 falling, 吃 needs 鱼, 喝 needs 茶 or 水. Simulator table in the lane log. **Why.** Old powers returning in later worlds is spaced practice, and waves keep people playing.

## CR-06 learn, P0, M: guardians as fights
**What.** `BossScreen` plays `BossSpec`. Loop: **tell** (0.5 s, one big motion of the guardian, sound `tell`), **answer** (one exercise), **opening** (ink strikes, `hp` drops by an eighth, colour returns). A miss splashes Mo pale for a second and the item comes back through your existing re-queue. 4 pattern beats, the twist line, 3 twist beats, the finale.
Change `buildBoss` to fill beats by task, from steps you already have:
| Task | Step |
|---|---|
| hear-glyph, hear-word | `choose` with `ask: 'sound'`; for words `chooseWord(..., 'sound', ...)` |
| hear-sentence | `understand(id, 'sound')` |
| build, build-by-ear | `order` with `ask` `'meaning'` or `'sound'` |
| gap, missing | `cloze`, `missing` |
| peek | `choose` whose character shows for 1.5 s, then hides, asked by meaning. New flag `peek: true`. Looking again is free and marks `hinted`. Reduced motion: it stays until the player hides it |
| peek-pair | two characters shown, picked back in order |
| reunion | one `hear-glyph`, one `build`, one `peek`, each introduced by that guardian |

**Finale.** Full screen, `WritePad` with `look: 'air'`, `help: 'none'`, as large as fits, guardian behind. With `frame`, the sentence hangs above with a gap that the writing fills: 我学 _ 了！ For w6, 月 then rises. Then `onDone`. Stars as now, but three need an unaided finale.
The shell plays `boss-intro` and `boss-outro`; you play only the twist and finale lines, in the shared `Dialogue`.
**Accept.** Unit: an always-wrong-first player still finishes, in 24 steps or fewer; each world gives the stated tasks; the finale glyph is right. Screenshot: the pattern is understandable from the tell alone.
**Why.** One readable pattern per guardian and a blow struck by hand is the difference between a fight and a quiz with a picture.

## CR-07 art, P0, L: the cast, and four elements that answer
In this order, so others can use each as it lands:
1. `Portrait(p: { who: Speaker; mood?: Mood; size?: number; world?: WorldId })`: Mo, Dot, Jing, Bai, the Weaver, six guardians. Head and shoulders, for the paper box. Must read at 72 px.
2. `Traveller(p: { pose: 'walk' | 'ready' | 'write' | 'cheer'; pale?: boolean; size?: number })`: Mo with the oversized brush, Dot on or near the shoulder. Replaces `Companion` everywhere (keep `Companion` as an alias so nothing breaks).
3. `PowerFx(p: { id: string; big?: boolean; cells: [x: number, y: number][]; cell: number; onEnd?: () => void })` for 水 火 山 明: one painted sweep of 400 to 700 ms in the shape of the cells, a still wash with reduced motion. The other powers share a plain ink sweep.
4. Cards: 日 月 明 水 火 山 first. The character itself is the illustration.
**Accept.** The art gate. Originality check: no nation, costume, bending-style pose, creature or composition that recalls a particular show. **Why.** The fantasy is a person writing and the world answering. Both must be on screen.

---
# P1, in this order

## CR-08 learn, S: four pale cards
In `LessonScreen` the progress bar becomes the four cards of the lesson. Coats = successful retrievals of that character (0 line, 1 wash, 2 half colour, 3 full and alive). A view of counts you have. Header at most 64 px at 375 x 629. *Accept:* coats equal retrievals in the property test, all four full at the end. Nearly P0: every player sees it in minute two.

## CR-09 puzzle, content, shell, S: the Blank on the board
It lies on **cells**, so movement does not change. Clearing a tile lifts one layer in that cell; 火 and 明 lift all. Goal `mist`, event `{ type: 'mist'; cells: { cell: Cell; left: number }[] }`. Use on p3 of worlds 1 to 5, 8 to 16 cells in a shape. The shell's goal list needs a line. *Why:* variety for match-three regulars, and light is worth choosing.

## CR-10 content, learn, shell, S: back to the moment
On a miss in recall or a lesson, if the sentence, or one containing that character, is in a beat (`storyOf`), show the speaker and the line, play it, go back to the same place. Recall picks an exercise type it did not use last time for that item, and seeds from the date. *Accept:* 30 recalls over the same 12 items, no two lists alike.

## CR-11 shell, puzzle, S: your own party, and bond
`ScreenProps` for puzzles gains `party?: string[]`. On the level sheet tap a charm to trade it for one of your own that has a power usable here (`powersFor(level): string[]` from puzzle). Sleeping charms stay. Rename growth in the book to Met, Remembered, Close, Kept, and show "Level n" = characters at Remembered or better. A weaker card says "would like a visit".

## CR-12 puzzle, content, M: the moving powers 手 来 们, and a secret
手: two aims, swap any two tiles. 来: the 4 nearest copies trade places with the chosen tile's 4 neighbours. 们: chosen tile 我 or 你, its neighbours become copies. 手 into w4-p2, w4-p3; 来 into w5-p2. Secret: a 木 or 林 caught in 火 also burns its four neighbours (wood feeds fire). A cast that changes nothing is refused.

## CR-13 audio, S to M: spells and voices
Voice `w6-s24` and the 大 words with spoken tones. Effects: `ink` a soft drop, `tell` a breath in, `cast` per family (water, fire, earth, light, plain), `level` 1 for 大. One low motif for Bai that returns in major at the end.

## CR-14 content, shell, learn, S: keepsakes
One fusion per world that no goal mentions ("Something else can be made here"), gold edge on its card. "Save picture" after a brush level: the player's own strokes, made on the device, no name or link.

---
**If time runs short,** cut from the bottom. Inside P0 cut: peek-pair and reunion (reuse the pattern), 大雨 and 大雪, Jing's `after` beats in w3. **Never cut** 明 水 火 山 written by hand, the finishing move, arrive and boss beats, the open road.
