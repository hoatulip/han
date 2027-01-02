# The board

The rules for players are in `docs/GDD.md`. This file is for whoever changes the code or the numbers.

## Where things are
| File | Job |
|---|---|
| `src/puzzle/engine.ts` | All rules. Pure, seeded, plain JSON state. `apply(state, move)` and `cast(state, cast)` return a new state and the events to show |
| `src/puzzle/powers.ts` | What each character does when cast, ink, gear, `powersFor(level)`, `withParty` |
| `src/puzzle/players.ts` | `moveValue`, `bestMove`, `bestCast`. Shared by the hint, the test hook and the simulator |
| `src/puzzle/guide.ts` | One answer for what the hand points at and what the line says. Anything that shows a move with words goes through it |
| `src/puzzle/recall.ts` | How much each recipe card shows, and the review events |
| `src/puzzle/stage.tsx`, `fx.ts` | Draw events. They decide nothing. If picture and state ever differ, the stage redraws |
| `src/puzzle/index.tsx`, `panels.tsx`, `casting.tsx` | Input, goals, cards, charms, writing pad, endings |
| `src/puzzle/dev.html` | Workbench: `?level=w1-p1&lang=vi&less=1&ink=20&over={json}` |

`window.__hanPuzzle` has `state`, `busy`, `over`, `bestMove()`, `bestCast()` and `center(cell)` in every build.

## Rulings
- A swap means, in this order: fuse, combine specials, match, bounce. A fusion that also lines up three does both.
- Swapping two identical neighbours changes nothing, so it can only mean "join them". Three in a line still match.
- A preview never knows what will fall. Hints cannot foretell luck.
- A cast costs ink and no move. Its clears give no ink. At zero moves the game waits while a cast is possible.
- The Blank lies on cells, not tiles. One clear lifts one layer. 火 and 明 lift all. Only bare cells count.
- A sound is asked only where two things can be made. With one recipe the card stops at the meaning. New boards get two fusions.
- What the otter says has a band between board and charms, or lies on the recipe when the screen is short. Never on goals, moves, charms or tiles.
- Plain matches never make a review. Leaving halfway keeps what was made and never marks the rest as wrong.

## Simulator
`npm run sim -- --games 300 --from 9000`. Each turn the eyes rest on one patch of the board and estimates are up to 30% off.
| Player | Sees | Characters |
|---|---|---|
| random | any legal move, blindly | all |
| ignores | 4 by 4 | never fuses |
| novice | 3 by 3 | misses 6 in 10 |
| learner | 4 by 4 | misses 1 in 3 |
| knows | 4 by 4 | all |
| expert | everything | all |

Percent, 300 games each, on games the boards were not tuned on. "Without fusion goals": win rate of `knows` minus `ignores` when fusion goals are taken away and the limit is refitted.
| Level | moves | random | ignores | novice | learner | knows | lead without fusion goals | knows uses | best play uses | casts | 3 stars |
|---|---|---|---|---|---|---|---|---|---|---|---|
| w1-p1 | 12 | 60 | 0 | 94 | 100 | 100 | 85 | 42 | 42 | 0.9 | 94 |
| w1-p2 | 22 | 27 | 0 | 86 | 100 | 100 | 86 | 55 | 45 | 2.3 | 85 |
| w1-p3 | 19 | 21 | 0 | 67 | 99 | 100 | 79 | 53 | 42 | 2.1 | 80 |
| w2-p1 | 19 | 28 | 0 | 89 | 100 | 100 | 89 | 58 | 47 | 2.2 | 71 |
| w2-p2 | 18 | 3 | 0 | 64 | 99 | 100 | 86 | 67 | 56 | 1.7 | 40 |
| w2-p3 | 18 | 3 | 0 | 53 | 98 | 100 | 88 | 61 | 50 | 2.6 | 52 |
| w3-p1 | 21 | 29 | 0 | 76 | 100 | 100 | 88 | 62 | 48 | 2.7 | 65 |
| w3-p2 | 20 | 18 | 0 | 75 | 100 | 100 | 81 | 55 | 45 | 2.8 | 84 |
| w3-p3 | 19 | 15 | 0 | 56 | 100 | 100 | 85 | 58 | 53 | 1.0 | 87 |
| w4-p1 | 20 | 26 | 0 | 76 | 100 | 100 | 83 | 55 | 50 | 2.4 | 84 |
| w4-p2 | 24 | 11 | 0 | 62 | 100 | 100 | 86 | 54 | 42 | 3.7 | 78 |
| w4-p3 | 18 | 14 | 0 | 57 | 99 | 100 | 85 | 56 | 50 | 1.3 | 80 |
| w5-p1 | 20 | 19 | 0 | 77 | 100 | 100 | 86 | 55 | 45 | 2.6 | 83 |
| w5-p2 | 18 | 20 | 0 | 62 | 98 | 99 | 87 | 61 | 44 | 2.5 | 56 |
| w5-p3 | 18 | 9 | 0 | 50 | 99 | 100 | 92 | 61 | 56 | 1.7 | 66 |
| w6-p1 | 18 | 22 | 0 | 72 | 98 | 100 | 89 | 56 | 44 | 2.7 | 69 |
| w6-p2 | 20 | 4 | 0 | 52 | 96 | 100 | 81 | 70 | 65 | 3.8 | 38 |
| w6-p3 | 18 | 8 | 0 | 69 | 99 | 100 | 84 | 61 | 56 | 3.8 | 61 |

## Tuning a board
1. `npx tsx tools/sim-tune.mjs --only w3-p2 --out a.json` searches goals and moves.
2. `npx tsx tools/sim-tune.mjs --write a.json` puts moves, goals and mist into `worlds.json`.
3. `npx tsx tools/sim-tune.mjs --moves --only w3-p2 --out b.json`, then `--write b.json`, settles the limit with 400 real games a try.
4. Check on other games with `--from 9000`, and update `tools/sim-tuning.json`.

Choosing tiles: `tests/unit/art/pieces.test.ts` refuses a set whose colours are too close. Run it before tuning, not after.

Learned the hard way: a board with only fusion goals has no game in it for someone who knows the characters (one move a goal, and a cast cannot help). Give every board a collect goal or the Blank.
