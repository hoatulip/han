# Learning engine

How Hanling 汉灵 teaches, and where each part lives. Rule numbers refer to `docs/research/DESIGN-RULES.md`, change requests to `docs/design/CHANGE-REQUESTS.md`.

## What the shell uses (`@/learn`)
| Export | Purpose |
|---|---|
| `LessonScreen`, `BrushScreen`, `BossScreen` | `{ level, onDone, onExit }`. Every answer is returned in `LevelResult.reviews` |
| `RecallScreen` | `{ items, onDone, onExit }`, up to 12 items that are due |
| `WritePad` | One character written anywhere: paper or air (CR-03) |
| `WriteCast` | The same writing with its full ceremony |
| `Hanzi` | A character drawn from stroke outlines, the same on every device |
| `srs.ts` | `applyReview`, `dueItems`, `mastery` (0 to 4 per item), `skillLevel` (1 to 4 per card) |

## Writing
- Outlines and centre lines come from the public stroke data set, cut down by `tools/build-strokes.mjs`. Run it after adding a character to `glyphs.json`. Box 0 to 1024, y down.
- `strokes/grader.ts` is pure. It resamples the line to 32 points, aligns it with the expected stroke, and checks heading, start, end, place and shape. It also compares with the other strokes, which is how it can say "that is stroke 3, stroke 2 comes first".
- It is kind about wobble, size and place, and strict about order and direction (R-07). A missing hook passes with a remark.
- Level strokes that belong to a box (日 目 月, the grid of 田, the open side of 雪) may end anywhere from the model's end to the far side, and start anywhere from the near side. `frameOf` finds those strokes from the outlines. More than 85 units past the middle of the side counts as through it. Parts standing free in a frame (玉 in 国, the small box in 回) keep the normal length limit.
- Hints: wrong order or direction shows the stroke at once, two misses show the start and the path, three show the stroke itself.
- Keyboard: the arrow key for the way a stroke starts writes it. There is always a skip, and skipping creates no review.

Measured with synthetic handwriting over all 96 characters, 10,500 strokes per row (`npx tsx src/learn/tools/grade-report.ts`):

| Good strokes refused | | Bad strokes accepted | |
|---|---|---|---|
| Finger, guided / memory | 0.02% / 0% | Reversed | 0% |
| Very wobbly, guided / memory | 2.9% / 0.6% | Scribble, circle, zigzag, tap, half | 0% |
| Small / off centre | 1.4% / 2.1% | A later stroke, guided / memory | 0.05% / 0.16% |
| Box, side to side, guided / memory | 0.3% / 0.1% | An earlier stroke, guided / memory | 0.05% / 0.29% |
| The same, very wobbly | 7.6% / 2.8% | Two strokes joined | 1.4% |
| | | Box, through the side by 180 / 250 units | 3.2 to 3.6% / 0% |

These are not real hands. Record real strokes in the beta before tuning further.

## Lessons (`session.ts`, pure and seeded)
1. Warm up with two old characters.
2. Meet two, trace each, retrieve both. Meet the next two (R-10).
3. Mixed retrieval by eye, ear, tone, parts, missing stroke, glimpse, words and sentences, with at least two steps between two looks at the same character (R-02).
4. Understand a pattern twice, see its card, then build it (R-24). At most two cards per lesson, only for points that belong to this world. Other patterns are explained in one line after a miss.
5. End on something the learner makes.

A miss comes back three to six steps later, at most twice. Under 70% right, questions get fewer choices.
Above 315 seconds, optional rounds drop out, highest `drop` value first.
The four cards at the top replace a progress bar: each right answer about a character paints one coat (CR-08).

## Guardians
`BossScreen` plays the `BossSpec` from the content: four beats of the pattern, the twist line, three beats of the twist, then the washed-away character from memory.
A new guardian needs data only. A new kind of attack needs a case in `buildBoss` and a `how...` string.
Nobody loses. Someone who is always wrong the first time finishes in 24 steps or fewer. Three stars need 90% and an unaided finish.

## Recall
Each item and skill can be asked in several ways. The way used last time is tried last, and the order follows the date (CR-10).
The review always counts for the skill that was due. One missing stroke counts as helped writing, because it proves less than a whole character.
After a miss in a lesson or recall, `moments.ts` finds the story line in which the item was said, if the learner has already reached it.

## Tools
- `node src/learn/tools/play-level.mjs w1-l1 --out shots [--wrong 0.3] [--strokes bad] [--keys] [--calm] [--lang vi] [--size 320x568]` plays a level (or `recall`) with real touch strokes and lists errors and layout faults.
- `node src/learn/tools/check-pad.mjs` checks the WritePad contract.
- `npx tsx src/learn/tools/show-session.ts w3-l3 6` prints a lesson.
- `window.__hanLearn.current` holds the current question and its answer, `.writer` the stroke that is expected.
