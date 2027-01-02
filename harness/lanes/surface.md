# Surface lane log

Look at `docs/art/pieces.jpg` (all pieces, the 18 real boards, the same boards as a green-blind player sees them) and `docs/art/screens.jpg` (eight screens at 375x629).

## Done
1. Pieces: `src/art/tiles.ts` holds outline and pigment, `tools/art/pieces.mjs` paints them stroke by stroke (94 pictures, about 490 KB). `tests/unit/art/pieces.test.ts` checks every real board.
2. Board: wooden tray per world, goals on a slip, moves on a river stone, recipe on a handscroll, charms as hung paper. Hints lie over the goals for a moment and never on tiles or charms .
3. Lesson, writing, boss, recall, results: small sheets of paper standing in the full painted scene. Everywhere: ink in an inkstone for progress, margin notes, brush-cut buttons. After an answer only the chosen and the right answer stay, above the slip. Tabs stand on a plank.
4. Title tagline and arrival: cream text on one dry brush stroke, the place card small and at the top. Weakest measured contrast 5.2:1 (`tools/art/wash-check.mjs`).

## Decided
- Display type is Alegreya (open licence, in `src/art/fonts`), a book face with calligraphic cuts and full Vietnamese. Baloo 2 was a large part of the candy look.
- No pills, no lower lips, no gloss. Radii are 4 to 11 px and uneven.
- Surfaces are generated into one CSS file as 9-slice pictures (`tools/art/surfaces.mjs`), so no screen needs extra markup.

## Failed, and why
- A second tone that follows the outline reads as a bevel. One brush pass across the foot does not.
- An inner border on seals made 口 look like 回. Nothing is drawn beside a character.
- The first palette was fine in normal sight but gold and grass were the same to a green-blind player. Values now form a ladder.
- `border-image ... fill` hides the background of its own element; red margin lines had to move to `::before`.
- Lumpy slip edges looked torn when a slip became wide: side edges are now nearly straight.

- The stone desk: it looked right alone, but reviewers said the painting disappears once you play. Gone, with the tools that lay on it.
- Flat two-tone pieces looked like another hand next to the brushed scenes. Darkening a whole piece to win contrast brought vermilion too near to pine; calming the strokes did not.

## Weak spots
- On the 7-column boards a piece is about 45 px, and dense characters (喝, 想) are small in it.
- While a wrong answer is explained, paper covers about two thirds of a 629 px screen.
- Blossom pieces (豕, 心, 的) are still the palest hue in green-blind sight; outline and value carry them.
- With large text and a three-line hint the slip also touches the "Calling you" tag for a moment.
