# Surface lane log

Look at `docs/art/pieces.jpg` (all pieces, the 18 real boards, the same boards as a green-blind player sees them) and `docs/art/screens.jpg` (eight screens at 375x629).

## Done
1. Pieces: `src/art/tiles.ts`. Eight pigments, two brush tones, about 50 painted outlines, no bevel. `tests/unit/art/pieces.test.ts` checks every real board.
2. Board: wooden tray per world, goals on a slip, moves on a river stone, recipe on a handscroll, charms as hung paper. Hints lie over the goals for a moment and never on tiles or charms (with large text it also covers the moves for those seconds).
3. Lesson, writing, boss, recall, results, sheets, settings: paper on a stone desk, ink in an inkstone for progress, margin notes, brush-cut buttons. Tabs stand on a plank.
4. Title tagline and arrival: cream text on a dark ink wash.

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

## Weak spots
- 口 is pink paper and turns plain grey in green-blind sight; only its value and square outline carry it.
- On the 7-column boards a piece is about 45 px, and dense characters (喝, 想) are small in it.
- Feedback covers part of the answers on a 629 px screen.
- At 1280x800 the desk is a large quiet area. It could hold painted tools.

## Requests
- Coordinator: `@fontsource-variable/baloo-2` in `package.json` is unused and can go.
- Puzzle strings: Vietnamese `guideFuse` starts its second sentence with a lower-case meaning ("mặt trăng với ..."). Reword so that no sentence starts with `{am}`.
