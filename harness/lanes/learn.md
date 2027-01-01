# Learn lane log

## Done
- `src/learn/srs.ts`: FSRS scheduling per item and skill, pure. API: `applyReview`, `dueItems`, `mastery`, `schedule`, `due`, `gradeOf`, `cardKey`.

## Decided
- FSRS runs on day steps only, without fuzz. A lesson already repeats items within minutes.
- Within one sitting (12 h) extra right answers do not move a card; a miss does. Otherwise cramming looks like memory.
- "Easy" needs a quick answer on a later day, and only for reading and listening.
- Mastery is the weakest practised skill. One skill alone stops at 3 of 4.
- Skipped writing creates no review event: nothing was shown either way.
