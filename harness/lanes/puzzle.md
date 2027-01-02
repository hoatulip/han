# Lane log: puzzle

## Done
- Engine, recall, reviews (R-14, R-27, R-28), board UI with drag, tap, arrow keys and reduced motion.
- CR-04 ink, charms, nine powers and 大, aiming, `WritePad`, Cast button, charm card on hold or "?".
- CR-05 and B-004, B-006: all 18 boards tuned. CR-09 the Blank on third boards of worlds 1 to 5.
- PowerFx on casts. `onLost` once per loss, answers kept on leaving, "Go on, come back later" from the second loss.
- Puzzle half of CR-11: `powersFor(level)` and the `party` prop. The shell half is open.

## Decided
- Keep the first brief's "move on with 1 star" out: two losses open the road, so a star nobody earned is not needed.
- Three stars at 35% of moves to spare, two at 12% (D-026).
- PowerFx is painted at 1.2 pixels to the point and scaled up.

## Balance: what was tried
| Try | Result |
|---|---|
| Start: mostly fusion goals | `knows` wins 100%, uses 25 to 75% of the moves, 0.1 to 2.4 casts a game |
| Players who see one patch and misjudge | `knows` still 98 to 100%. Eyesight was not the cause |
| Collect goal or the Blank on every board | 50 to 70% of the moves, 1.7 to 3.8 casts on 16 of 18 boards |
| `knows` at 85 to 95% and novice at 50% together | Not possible: a novice needs 1.7 times the moves, the spread within a player is about 20%. Target changed (D-026) |

## Failed, and why
- Tuning on 80 to 100 games: six boards were 8 to 14 points off on a bigger sample. Use 400 and check on other games.
- Tuning without a move limit: it never sees the last brushful, so win rates came out too low.
- Invented powers for every fusion (好 gives a move): taught wrong meanings. Replaced by the design powers.
- `expect()` for every tile in property tests: slow. A plain comparison that throws does the same.

## Known weak points
- w3-p3 and w4-p3 invite only 1.0 and 1.3 casts a game, under the target of 2.
- Counts are large (up to 80 山 on the first board). Watch whether that scares beginners.
- Slow phones: with the CPU slowed 4 times and no graphics chip, a cast runs at 15 to 30 frames a second. The machine was busy with other lanes, so measure again on a real phone.
- Simulated players are not people. Real first-try rates decide.

## Requests
- shell: `LevelSheet` has no line for the goal kind `mist`, so third boards show an empty row. `party` and `powersFor` are ready for CR-11.
- art: a cheaper PowerFx for slow devices (script alone took 10 to 20 ms a frame at 4 times slowdown, one frame in ten).
