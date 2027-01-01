# Lane log: design

## Done
- `docs/GDD.md` and `docs/STORY.md`; `docs/design/story.json` (36 beats, 119 lines with boss lines, 6 guardian specs, en and vi); 7 P0 and 7 P1 in `docs/design/CHANGE-REQUESTS.md`; `docs/design/RED-TEAM.md`.

## Verified
- Script over `story.json` against content's draft: every Chinese character in every line is taught by that moment, every sentence id exists (one is new, `w6-s24`), longest line 81 characters.

## Decided, with the alternative
- **Theme "crooked is fine, missing is not".** It matches our grader (strict on order, kind on shape) and the antagonist's wound, so story, feedback and learning say one thing.
- The antagonist is taught, not beaten: the finishing move is 会 in his own sentence 我学会了. Alternative 月: fits the plot, but says nothing. The moon rises after.
- Chapters are linked by the four treasures of the study. Each gift lacks the next one. Alternative: six pieces of one object, which explains nothing.
- One ink meter for all charms. Choosing whom to call is the decision that needs the meaning.
- 大 is a modifier that makes real words, and it arrives with the inkstone in world 2. Alternative: a blast of its own.
- Gear depends on the world being played, not on the save, so the simulator can test every board.
- Bond is the spaced-repetition strength with another name. It gives no board strength, so nobody grinds.
- Story text is in the learner's language with real Chinese sentences inside. Alternative: scenes only in Chinese from taught characters. Too thin to carry a plot in the first worlds.
- The five phases are a family look for art and sound, not a taught system: 土 and 金 are not in the 72.

## Failed or dropped
- v1 (ink-drop companion, petals, no antagonist) was replaced before it was pushed, after two changes of direction from the owner.
- 不 as a power ("no more of this"): that is 没有, not 不.
- 明 firing on every fusion: on a four-tile board it clears half the board every other move. It is cast with ink instead.
- 家 as the world 2 finish: ten strokes too early.
- Rewriting content's boards. Theirs were already good; only `helpers` and one tile in w3-p3 change.

## Requests to other lanes
- All in `docs/design/CHANGE-REQUESTS.md`. The story check: taught = glyphs of lessons plus fusions of boards up to the beat's place; fail on any Chinese character in `text` or in the `zh` sentence outside that set.
