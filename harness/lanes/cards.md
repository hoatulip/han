# Cards lane log

## Done
- Painting engine, measures M1 to M4, contact sheet and baker in `tools/cards`.
- Round 1: first twelve cards, `docs/art/cards-round1.jpg`. Blind panel: 61% of 433 judgements, target 95%.
- Round 2: all twelve repainted as real places with the art lane's kit, `docs/art/cards-round2.jpg`. All pass M1 to M4 and the linguist's L1 to L4 (日 明 小 only after one repair; 人 passes L3 narrowly, so do not turn the figure further toward the viewer). Baked at 384 px.
- Round 2 blind panel: 72% of 520.
- Round 3: 76%. 日 月 明 小 口 大 林 redrawn, foam and mist of 水 repainted, `docs/art/cards-round3.jpg`. All twelve passed M1 to M4 and L1 to L4. Baked, except 日 (the round 2 bake stays until the round 4 painting replaces it).
- Oracle bone and small seal stages for all twelve: `src/cards/old.ts` (the linguist's lines) and `OldForm.tsx`. She compared all 24 with references and passed them.
- `src/cards` serves baked WebP files; a character without a drawing falls back to text.

## Decided
- The thing stands in a real place and lights it or touches it: fire on logs, river between rocks, sun over a sea of cloud.
- Concept first, in writing, with the linguist; then flat roughs shown to people who do not know the answer; then the painting.
- Old forms: only free ends taper, a line that meets another keeps its width. Line by line only where a line really continues (日 水 口 大 木 林), a fade for the rest.
- The people in the cards are Mo, built from the art lane's parts (D-032).
- A card may have its own view: 大 fills the card, small things are drawn small in a wide scene.
- Scenery can change a character: a waterline under 日 makes 旦, a bright sash on 大 makes 天, a dot between its feet makes 太.
- No contour line or glow band around strokes. If an edge is weak, change the value of the object or the ground.
- People share the art lane's rules: one line of action, two flat tones, light from the top left, no grain.
- Dark skin and deep cloth tones keep figures readable against a pale sky.
- Keep the turns, joints and feet of the true strokes even when the object would be rounder without them.
- A hook is the end of its stroke: nothing may continue past it.
- Compound cards are painted from their own strokes, not by moving a finished part.
- `stagesOf` lists no old forms until they are redrawn and checked.

## What failed, and why
- Strokes filled with a texture read as a costume on a letter; the object has to have its own shape.
- 山: lobed scales looked like asparagus; a foothill of little trees stopped being rock; long snow streaks read as icicles; full white caps lost the tips against the sky.
- 水: spiral ends read as painted wood; foam dashes as lace; large foam dots as popcorn.
- 火: thin curls read as worms; bright flames behind drowned the lower strokes.
- 木 林: forked trunk tops read as claws, pointed ones as spearheads; root prongs as extra strokes; bulbous feet as clubs.
- 人: a dark line along the face passed M4 and read as a beard. Darker skin in the hat's shade solved it.
- 大: a flat T-pose had no life; a flying sash read as a stroke; a few houses at the ankles were too few to show the size.
- 口: bright red square lips read as lipstick.
- 日: hair-thin rays vanished; many short even rays read as fur; a smooth oval rim read as the digit 0 with a bar, and hid where strokes 1, 2 and 4 begin and end.
- 日: long strokes along the rim read as carved wood, a highlight as a tube, bright streaks as glass, prominences as hairs; a dark rim before a second disc is a letter on a scene; one even dark tone is a window.
- 月: scalloped clouds read as combs, a streaked left stroke as a branch.
- 口: a close-up of a human mouth is frightening, whatever the lips look like.
- 小: no whole person fits three marks. The one leg and the loose sleeves read as a broken puppet. Goslings and otter pups turn into sticks.
- People: a dry-brush shadow on a face reads as stubble, a strong glaze as scratches.
- 林: banks that rise between the roots looked like a masking error.
- Baking twelve cards in one page runs out of memory and crawls: now one page per card, saved after each.
- 小: a seedling is not "small"; sand grains read as coffee beans; giant fingers stopped reading as fingers; a child standing on one leg turned the hook into a side branch.

## Open
- Round 4: 日 小 口 大 人 redrawn from new roughs, then the other 61 briefs in `docs/research/CARD-BRIEFS.md`.
- Oracle and seal stages.
