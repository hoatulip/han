# Cards lane log

## Done
- Painting engine, measures M1 to M4, contact sheet and baker in `tools/cards`.
- First twelve cards: 山 水 火 木 人 大 日 月 口 小 林 明. Sheet: `docs/art/cards-round1.jpg`.
- `src/cards` serves baked WebP files; a character without a drawing falls back to text.

## Decided
- One outline per object, one colour family per object, and a ground that stays quiet.
- Compound cards are painted from their own strokes, not by moving a finished part: moved parts left doubled edges in 明.
- If an edge is weak, change the value of the object or the ground. Do not add an outline.
- `stagesOf` lists no old forms until they are redrawn and checked.

## What failed, and why
- 山: lobed scales looked like asparagus; a foothill of little trees or draped folds stopped being rock; long snow streaks read as icicles; full white caps lost the tips against the sky.
- 水: spiral ends on dark blue read as painted wood; foam dashes as lace.
- 火: thin curls read as worms; bright flames behind drowned the lower strokes.
- 木 林: forked trunk tops read as claws; root prongs as extra strokes; bulbous feet as clubs.
- 人: a dark line along the face passed M4 and read as a beard. Tanned skin in the hat's shade solved it.
- 大: a flat T-pose had no life; a flying sash read as a stroke.
- 口: bright red square lips read as lipstick.
- 日: hair-thin rays vanished; flames in the measured layer became a picture frame.
- 小: a seedling is not "small"; an ant beside the sand made the grains look large; smooth grains read as coffee beans.

## Open
- Blind panel verdict on the first twelve, then the other 61 briefs in `docs/research/CARD-BRIEFS.md`.
- Oracle and seal stages.
