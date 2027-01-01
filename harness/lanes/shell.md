# Shell lane log

## Done
- Saved progress: versioned, repaired on read, merged on import and between tabs, memory fallback.
- Router with the phone's back button. `?level=`, `?unlock=all`, `?lang=`.
- Title, first minute (write 日, colour returns), map as a painted place with landmarks and a walking hero, title cards, story player and replay,
  level sheet, results, scroll of character cards, recall, settings, shared `Dialogue`.
- Offline worker and manifest (normal build only), manual Pages workflow, placeholder icons, `docs/SHELL.md`, `docs/NATIVE.md`.

## Decided
- **Everything not delivered yet goes through `src/shell/parts`**, which switches from stand-in to real export by itself. No cross-lane edits on merge day.
- Native `<dialog>` for sheets: focus trap, Escape and inert background come free. Toasts are popovers so they show above sheets.
- The journey climbs from the bottom of the page: valley first, moon last.
- Only the story beat of the level just passed plays. Testers who jump ahead would otherwise sit through a queue.
- `after:` beats play on the map, not before the results: stars first, story second.
- A new card already shows 60% of its colour; the rest returns with practice. A nearly blank card right after learning felt like a punishment.
- Importing a file merges instead of replacing. Nothing earned can be lost by a wrong tap.
- Companion name is "Otter" until the story lane names it.

## What failed, and why
- First map: round 3D buttons on a scene. Owner direction asked for a place. Replaced by landmarks on a painting after one day of use in tests only.
- First opening: drag a sleeping sun spirit up the sky. Nice, but it taught dragging, not writing. Replaced by writing 日.
- Party of three spirits on the map was built and removed the same day, when face-spirits were dropped.
- Fading the map with saturation and contrast made worlds look dead grey. A paler wash over paper reads as "lost its ink".
- Unit tests that reload the store left earlier copies listening to `pagehide`, which then wrote during the next test. Flush before clearing.

## Requests
- **Art**: map numbers are in `docs/SHELL.md` (Map geometry). Exports the shell looks for: `MapArt({world})`, `Landmark({kind, state, world})` with kind
  lesson/puzzle/brush/boss and state locked/open/done, `Hero({pose: stand|walk|cast, mood, size})`, `Portrait({who, mood, size})`, `CharCard({id, size, faded})`,
  `Scene({world, dim, faded})`, `Companion` (the otter). In `Scene('title')` keep the top 30% calm for the logo and the bottom 30% for buttons.
- **Learn**: `WriteCast({char, mode, onDone})` from `@/learn`, filling a square box, with keyboard or "show me" help inside.
  Please export `skillLevel(card): 1..4`: `mastery` caps a single skill at 3, so a skill can never show its seal.
- **Content or design**: `story` and, if possible, `cast: Record<who, {en, vi}>` exported from `@/content`. World blurb still says "spirits".
