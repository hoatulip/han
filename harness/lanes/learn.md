# Learn lane log

## Done
- `src/learn/srs.ts`: FSRS scheduling per item and skill, pure. API: `applyReview`, `dueItems`, `mastery`, `schedule`, `due`, `gradeOf`, `cardKey`.
- `src/learn/strokes`: outlines for 96 characters, pure grader with specific reasons, brush ink, `WriteCast` (full ceremony) and `WritePad` (CR-03, no page around it).
- `src/learn/session.ts`: seeded lessons, brush, boss and recall. The research rules are property tests over every lesson, both languages, 25 seeds.
- Lesson, brush, boss and recall screens. `src/learn/tools/play-level.mjs` plays any level in Chromium with real touch strokes.

## Decided
- FSRS runs on day steps only, without fuzz. A lesson already repeats items within minutes.
- Within one sitting (12 h) extra right answers do not move a card; a miss does. Otherwise cramming looks like memory.
- "Easy" needs a quick answer on a later day, and only for reading and listening.
- Mastery is the weakest practised skill. One skill alone stops at 3 of 4.
- Skipped writing creates no review event: nothing was shown either way.
- A tap on the writing square is not a miss. Neither is a stroke the system cancels.
- Wrong direction or order is shown at once, because words alone do not teach a movement. In memory writing that counts as a hint.
- A missing hook passes with a remark. 茶 gets no remark: its foot is printed without a hook in many fonts.
- First build of a word spells out its parts ("mountain + water"), so the order has one answer.
- `WritePad` draws its own "Cast without writing" button (`skipLabel` changes the words). Hosts should not add a second one.

## What failed and why
- Grader, first version: a zigzag scrubbed over the stroke passed 45% of the time, because resampling and smoothing removed the zigzag.
  Fixed by measuring how far the raw line strays from its smoothed self, and its length in steps of 30 units.
- Hooks: the first detector saw a hook in the short side of 中 and 要, and missed the one in 水. Now judged by the sharpest turn and the heading of the tip.
- Lesson order: a greedy scheduler left three listening questions in a row in some seeds (B-003). Now it tries several orders and then trades places until the rules hold.
- w2-l3 ran to 382 s (B-002). Optional rounds (match, extra word, missing stroke) now drop out above 315 s.

## Requests
- content: `origin/main` is red in `tests/unit/content`: `w6-s24` is in `sentences.json` but not in level `w6-l3`.
- art: export `hasOracle(id): boolean`. "Which character did this old shape become?" is only asked when it returns true.
