# Shell lane log

## Done
- Saved progress: versioned, repaired on read, merged on import and between tabs, memory fallback.
- Router with the phone's back button. `?level=`, `?unlock=all`, `?lang=`.
- Title, first minute (write 日, colour returns), map as a painted place with landmarks and a walking hero, title cards, story player and replay,
  level sheet, results, scroll of character cards, recall, settings, shared `Dialogue`.
- CR-02: sun meets moon, beats from `@/content` with Skip and spoken sentences, the open road after two losses, gifts on the result and in the scroll.
  Accepted in Chromium on a build with every lane in it, in both languages, with pointer and with keyboard only.
- The phone's back button inside a level asks the level to leave (`data-exit`, then `data-leave`), keeps the answers, and a second press always leaves.
  Checked in Chromium by `src/shell/tools/check-back.mjs`. Before this, back closed a lesson without a question and lost the answers.
- Leaving a level halfway: `onExit(soFar)` is applied to the cards once. No level played, nobody met, no practice day.
- From CR-11: bond names, "Level n", "Would like a visit". Not yet: trading charms on the level sheet.
- Pages at `/han/`: worker scope, manifest, offline and hash routes checked. A push to main publishes only while `PAGES_LIVE` is "true".
- Offline worker and manifest (normal build only), placeholder icons, `docs/SHELL.md`, `docs/NATIVE.md`.

## Decided
- **Everything not delivered yet goes through `src/shell/parts`**, which switches from stand-in to real export by itself. No cross-lane edits on merge day.
- Native `<dialog>` for sheets: focus trap, Escape and inert background come free. Toasts are popovers so they show above sheets.
- The journey climbs from the bottom of the page: valley first, moon last.
- Only the story beat of the level just passed plays. Testers who jump ahead would otherwise sit through a queue.
- `after:` beats play on the map, not before the results: stars first, story second.
- A new card already shows 60% of its colour; the rest returns with practice. A nearly blank card right after learning felt like a punishment.
- Importing a file merges instead of replacing. Nothing earned can be lost by a wrong tap.
- Writing 日 stays the first act; bringing the sun to the moon is the second. Nothing is added to `met`: both are learned properly on the board and in lesson one.
- The first minute uses the paper pad. The dark "air" look is made for fights and looked like a hole in a pale world.
- Land colour comes from levels passed, card colour from practice. They used to be mixed, so a finished world still looked grey.
- A guardian's ending plays before its result. If the page closes in the middle, the map tells it next time.
- The lesson's first character is laid over the 日 painted on the pavilion's scroll (`.place-sign`). If art redraws the pavilion, check its position.

## What failed, and why
- First map: round 3D buttons on a scene. Owner direction asked for a place. Replaced by landmarks on a painting after one day of use in tests only.
- First opening: drag a sleeping sun spirit up the sky. Nice, but it taught dragging, not writing. Replaced by writing 日.
- Party of three spirits on the map was built and removed the same day, when face-spirits were dropped.
- Fading the map with saturation and contrast made worlds look dead grey. A paler wash over paper reads as "lost its ink".
- Unit tests that reload the store left earlier copies listening to `pagehide`, which then wrote during the next test. Flush before clearing.

- `.hl-veil` was defined twice, in `tokens.css` and later in `art.css`; the second one blew up the map's top bar. The shell now has its own `.plate`.
- "Losing twice" could not be counted from results alone: the board retries without leaving. See the request to puzzle.

## Requests
- **Puzzle** (needed to finish CR-02.3 on the board itself): call the optional prop `onLost?.()` once per loss. The shell already passes it and saves the loss at
  once. On the second loss show "Go on, come back later" (calls `onLeave`) next to "Again", in place of "Move on with 1 star" at the third.
  Until then the road opens when a learner leaves the board twice without winning. For CR-11: `powersFor(level)` and `party?: string[]`.
- **Puzzle**: pass the reviews so far to `onExit`, and mark "To map" on the lost sheet with `data-leave`, so the phone's back button does the same there.
- **Learn**: in 日 a middle stroke drawn all the way to the right wall (70% of the pad) is refused, 66% is accepted. Many people write it full width.
  "The Blank" is Khoảng Trắng in learn's Vietnamese and Màn Trắng everywhere else.
- **Cards**: `stagesOf` still says picture and modern for all, so the oracle bone and seal buttons never show.
- **Art**: remove the second `.hl-veil` from `art.css`. A pavilion with an empty scroll would be better than covering 日.
- **Cards**: the moment `hasCard(id)` is true the shell shows `Card` in the scroll, sheets, results and first minute, and the evolution buttons follow `stagesOf`.
- **Coordinator**: `onLost` and `party` belong in `ScreenProps`.
