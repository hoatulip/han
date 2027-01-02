# Shell

The app around the levels: title, first minute, map, level sheet, results, scroll, recall, settings, story, saved progress, routing, offline.

## Where things are
| File | Holds |
|---|---|
| `src/shell/store.ts` | Saved progress. The only code that touches storage |
| `src/shell/router.ts` | Screens and the back button |
| `src/shell/boot.ts` | Reads the address, picks the first screen, test helpers |
| `src/shell/parts/index.tsx` | Adapter for things other lanes are still making, with stand-ins |
| `src/shell/Dialogue.tsx` | The talking box every lane uses |
| `src/shell/levels.ts`, `growth.ts`, `story.ts` | Pure rules: map geometry, results, growth, which story beat is due |
| `src/shell/screens/*` | One file for each screen |
| `public/sw.js`, `src/shell/pwa.ts` | Offline play, normal build only |

## Address options (every build)
| Option | Does |
|---|---|
| `?level=w1-p1` | Opens that level at once. Back goes to the map |
| `?unlock=all` | Every level is open. Never saved |
| `?lang=vi` or `en` | Language for this visit |
| `#/map`, `#/map/w1-p1`, `#/play/w1-p1`, `#/scroll/日`, `#/write/日`, `#/recall`, `#/story/w1`, `#/settings` | Screens. Used only after the first minute is done, or with `unlock=all` |

## For the browser checks
`window.__hanErrors` is a list of every error, rejection, failed chunk and caught crash. Empty means clean.
`window.__han`: `save()`, `route()`, `go(route)`, `levels()`, `finish(id, stars)`, `passUntil(id)`, `patch({...})`.
On the map, title cards and story beats cover the screen the first time. To skip them:
`__han.patch({ welcomed: true, arrived: ['w1','w2','w3','w4','w5','w6'], story: [...ids] })`.

## First minute
Language (one tap, guessed from the device). Write 日 on a blank world: colour spreads from it. Bring 日 to 月 (drag, tap or Enter): 明, and the light crosses
the valley. Then the title card (2.6 s or a tap), the arrival beat, and level one. No account, no form, no menu. "Just show me" skips the writing.

## The open road
A level opens when the one before is passed, or is a board with two losses (`plays >= 2`). The hero walks on past such a board and its sheet offers
"Go on, come back later". `PuzzleScreen` gets an optional `onLost`, called once per loss; the shell saves it at once. Land colour follows levels passed only.

## Colour of the land

`fadedness(save, levels)` runs from 1, all pale, to 0. Only passed levels lower it, and nothing raises it. World 1 starts at 0.5, the light of the opening.
`Scene` from `src/shell/parts` lays the coloured painting over the pale one and lets light spread from the middle; `from` makes it grow. The map lights the road
up to the next place. Lessons take the value of their land from `LandLight`.

## Taps between screens

Call `settle()` when a tap replaces what is under the finger. See `src/shell/settle.ts`.

## Charms

`src/shell/party.ts` keeps trades until the page closes. What can be traded in comes from `powersFor` and must pass `withParty`, both in `src/puzzle/powers.ts`.

## Music

Screens call `playHere(track)` and story beats `playScene(track)` from `src/shell/tune.ts`, never `music.play`. A beat lies over the place, which comes back by
itself. `title` runs through the first strokes until the sun rises. `scholar` starts when Master Bai first speaks in a beat and lasts to its end. `ending` starts
with the Moon Weaver's words in the last beat and goes on under the result. The fight with Bai keeps `boss`.
`touched` in `prefs.ts` keeps all sound muted until the first touch or key.

## Map geometry
The map is one painting for each world, stacked from the bottom up. Units: 400 wide, 1320 tall with eight levels. x is measured from the centre
line, y up from the bottom edge. `spotsFor(8)` gives the eight stones where the hero stands. Even worlds (w2, w4, w6) are mirrored in x.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| x | 0 | 62 | 78 | 26 | -42 | -78 | -54 | 0 |
| y | 260 | 390 | 520 | 650 | 780 | 910 | 1040 | 1170 |

- `MapArt({ world })` fills a box 800 x 1320 units with the centre line in the middle. Phones show the middle 400, tablets and desktops the rest.
- The shell draws the road over it, unless `MapArt.paintsRoad = true`. The road enters at x 0 on the bottom edge and leaves at x 0 on the top edge.
- Landmarks are 104 wide, centred 46 units outside the stone, standing 12 above it. The boss is 148 wide, centred 6 from the road, 34 above it.
- The name sign covers about x -130 to 130, y 30 to 150.
- Colour loss is a filter the shell puts on `MapArt`, so the art lane paints only the full-colour version.

## Saved progress
One versioned object under `hanling.save`. Rules: read through `readSave`, which repairs bad fields and runs migrations; change only through `update`;
writes are batched for 400 ms and flushed when the page is hidden. An unreadable save is kept under `hanling.save.broken`. Importing a file and a second
open tab both merge: nothing earned is ever lost. To change the shape, raise `VERSION` and add one migration step.

A level opens when the one before it is passed with any stars. A passed level never closes.

## Story beats
Data: `storyBeats` in `@/content`. `beat.when` is `arrive`, `boss-intro`, `boss-outro` or `after:<levelId>`. Order over the map: the beat after the level just
passed, the walk, the title card of a new world, its arrival beat. The walk always lies between two beats. Only the level just passed counts, so skipping ahead
never brings a queue. A beat is saved as seen when it ends or is skipped, so a reload in the middle starts that beat again. Replay: the sign of each world.
Names: `castNames` in `src/shell/parts`; guardians are named by their world.

## Dialogue
```tsx
import { Dialogue } from '@/shell/Dialogue';
<Dialogue lines={[{ who: 'Dot', portrait: <Portrait who="dot" size={96} />, text: '...', zh: 'w2-s01' }]} onDone={next} />
```
`zh` is a sentence id: it is shown large with its pinyin and a play button, and spoken once. The box sits at the bottom of the nearest positioned parent. First tap
completes the line, the next one moves on. Two short sentences at most.

## Publishing
`npm run build` uses relative addresses, so it runs under `/han/` or any other folder. The worker and the manifest stay inside that folder.
`.github/workflows/pages.yml` runs by hand, and on a push to main only while the repository variable `PAGES_LIVE` is `true`.

## Comfort settings on the page
`html[data-motion]` is always `less` or `full` (already resolved from the device and the setting). `html[data-text]` is `normal`, `large` or `largest`: it
raises the `--fs-*` tokens, so text sized with them grows everywhere.
