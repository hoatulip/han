# Learn lane log

## Done
- `src/learn/srs.ts`: FSRS scheduling per item and skill, pure. API: `applyReview`, `dueItems`, `mastery`, `schedule`, `due`, `gradeOf`, `cardKey`.
- `src/learn/strokes`: outlines for 96 characters, pure grader with specific reasons, brush ink, `WriteCast` (full ceremony) and `WritePad` (CR-03, no page around it).
- `src/learn/session.ts`: seeded lessons, brush, boss and recall. The research rules are property tests over every lesson, both languages, 25 seeds.
- CR-03 `WritePad`, CR-06 guardians as fights, CR-08 pale cards, CR-10 back to the moment and varied recall. B-001, B-002, B-003, B-008.
- `skillLevel(card)` 1 to 4, asked for by the shell.
- Played in Chromium with touch strokes: lessons w1-l1, w1-l2, w2-l3 (vi, 30% wrong), w3-l3 (keys only, reduced motion), all six guardians, brush w1-b1 with bad strokes, recall. Opening steps of w1-l3 at 320x568, 740x360, 820x1180 and 1280x800. No errors, no layout faults.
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

- The guardian's name and its colour sit in the top bar. A second progress bar said the same thing twice.
- The continue button after a miss is the normal one, not red. A miss is not an alarm.
- Two grammar cards go to the patterns with most sentences in the lesson. Ties go to the first one.

## What failed and why
- A boss in w6 seemed to hang. Only the test tool did: the writer that was leaving cleared the probe of the one arriving.
- Long lessons lost their variety first, because the match and missing-stroke rounds were the first to drop. Extra words drop first now, and some reading questions are glimpses.
- The stroke-count remark ("口 has 3 strokes") also came after listening questions, where it explains nothing. It is kept for look-alikes.
- Grader, first version: a zigzag scrubbed over the stroke passed 45% of the time, because resampling and smoothing removed the zigzag.
  Fixed by measuring how far the raw line strays from its smoothed self, and its length in steps of 30 units.
- Hooks: the first detector saw a hook in the short side of 中 and 要, and missed the one in 水. Now judged by the sharpest turn and the heading of the tip.
- Lesson order: a greedy scheduler left three listening questions in a row in some seeds (B-003). Now it tries several orders and then trades places until the rules hold.
- w2-l3 ran to 382 s (B-002). Optional rounds (match, extra word, missing stroke) now drop out above 315 s.

- The middle stroke of 日 drawn to the far side was refused as too long, because the outlines stop short of the side and the limit was 1.5 times their length. Box strokes written side to side were refused 13 to 15% of the time. Now 0.3% guided and 0.1% from memory. Strokes outside a box are judged as before, and so are parts standing free in a frame (玉 in 国, the small box in 回), which properly stop short of it.
- Open point: the normal length limit is 1.5 times the model, so it already lets some of those free parts reach the frame (国 stroke 6 from side to side about 8 times in 10). A stricter limit for them would be a new rule.

## Rules not fully met
- R-25: w2-l3, w3-l3 and w6-l3 still bring two or three new patterns each. At most two get a card. Only moving sentences between lessons can fix the rest.
- R-19: one voice per syllable unless the audio lane adds another.
- R-12: one direct contrast with a look-alike per lesson, not two.
- R-08: there is no "read first" setting yet.

## Requests
- Done since: `onExit(soFar)` hands over every answer given, also one whose feedback is still open. Checked for lesson, brush, fight and recall by `tools/check-pad.mjs`.
- Done since: on landscape phones the hint and skip buttons stand beside the square.
- Fixed: tracing over faint ink used to be recorded as writing without help. It is `hinted: true` now, like `WritePad` with an outline. Cards made before this fix may rate writing too high.
- Vietnamese learners see the note on pinyin marks once, before their first tone question.
- cards: `stagesOf` has no 'oracle' or 'seal' yet, so the time slider and the "which one did this become?" question stay hidden and fall back to plain forms.
- shell: the browser's back button closes a level without calling `onExit`, so please check that those answers are kept too.
- shell: CR-14, save the picture after a brush level, is not started.
- panel: a native speaker should read the Vietnamese strings in `src/i18n/strings/learn.ts`, and the grammar terms in `patternText`.
