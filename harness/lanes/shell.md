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
- CR-11: bond names, "Level n", "Would like a visit", and trading charms on the level sheet (`src/shell/party.ts`). Every offer is one the board accepts.
- After the first playtest: won colour stays and grows on map, results and lessons; fast taps no longer fall through (`src/shell/settle.ts`);
  a setting shows story lines at once; the boss sheet says whose bar it is; the opening's 日 is saved as `written`; a board asks before it is left.
- After art round 4: title and map keep figures and landmarks clear of the controls, from 320 px to desktop. Warm light walks with Mo.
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

- Colour is never drained again. The light spreads from where the sun was written, so what is still pale is a place not yet reached, not a loss.
  The opening says so: "This light stays. The Blank still covers the rest of the valley."
- Music changes once per story beat, not per line: switching with each speaker would chop it into pieces.
- No sound before the first touch is enforced in one place, as "muted", because some browsers allow sound at once. Checked in Chromium with autoplay allowed.
- Taps are held for 0.4 s after a story ends, and until the tapping pauses, never more than 1.5 s. Keys and screen readers are never held.
- A board asks before leaving only once it has been touched.

## What failed, and why
- The opening lit the whole valley and the next screen used the real progress, 0 of 8, so the first thing a player learned was that colour does not last.
- `.lit` was already the star icon's class; reusing it for the light made the star on the map disappear. Look at the whole screen, not at the part changed.
- `tests/emu` reads `dist/`. With builds going elsewhere it tested a build from long before and reported five false problems. Run `npm run build` first.
- First map: round 3D buttons on a scene. Owner direction asked for a place. Replaced by landmarks on a painting after one day of use in tests only.
- First opening: drag a sleeping sun spirit up the sky. Nice, but it taught dragging, not writing. Replaced by writing 日.
- Party of three spirits on the map was built and removed the same day, when face-spirits were dropped.
- Fading the map with saturation and contrast made worlds look dead grey. A paler wash over paper reads as "lost its ink".
- Unit tests that reload the store left earlier copies listening to `pagehide`, which then wrote during the next test. Flush before clearing.

- `.hl-veil` was defined twice, in `tokens.css` and later in `art.css`; the second one blew up the map's top bar. The shell now has its own `.plate`.
- "Losing twice" could not be counted from results alone: the board retries without leaving. See the request to puzzle.

## Requests
- **Learn**: `LessonScreen` now receives `written?: string[]`, the characters already written in the opening (日, or nothing if it was skipped).
  Please begin those with "you know this one" instead of teaching them from zero. Until then w1-l1 still teaches 日 twice.
- **Learn**: the guardian's bar itself (`Life` in `ui/Boss.tsx`) needs a visible label, such as "Memory". The shell only explains it on the sheet before.
- **Learn**: in w4 and w5 the guardian on the phase card (`.lr-turnart`, `top: 7%` in `learn.css`) floats in the sky with its shadow. Stand it just above
  `.lr-turncard`. The shell's own story scenes are fine.
- **Puzzle**: the board still draws `Scene` from `@/art`, so it is always in full colour. `Scene` from `@/shell/parts` follows the land by itself.
- **Learn**: in 日 a middle stroke drawn all the way to the right wall (70% of the pad) is refused, 66% is accepted. Many people write it full width.
  "The Blank" is Khoảng Trắng in learn's Vietnamese and Màn Trắng everywhere else.
- **Cards**: `stagesOf` still says picture and modern for all, so the oracle bone and seal buttons never show.
- **Art**: remove the second `.hl-veil` from `art.css`. A pavilion with an empty scroll would be better than covering 日.
- **Cards**: the moment `hasCard(id)` is true the shell shows `Card` in the scroll, sheets, results and first minute, and the evolution buttons follow `stagesOf`.
