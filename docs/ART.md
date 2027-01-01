# Art guide

One hand-made world: painted countryside light, soft paper grounds, small round-eyed character spirits, candy-bright tiles.
Everything in `src/art` is original and drawn in code. Importing anything from `@/art` also loads `tokens.css`.

## Rules of the picture
- Light always comes from the top left. Shade sits bottom right, shadows are warm brown, never grey.
- Outlines are dark versions of the fill colour, thicker at the lower right, never pure black.
- The learner should see the character first and the creature second.
- No picture is presented as history. Stage 1 and 2 drawings are "redrawn, simplified" (see Evolution).

## Using the tokens
Put `class="hl"` on the app root, and `data-world="w1"` (to `w6`) on a screen to tint everything in it.
**Preact 11 does not add `px` to numbers in `style`.** Write `'12px'`, not `12`.

| Need | Token |
|---|---|
| Ground | `--paper`, `--paper-2`, `--paper-3` |
| Text | `--ink`, `--ink-2`, `--ink-3` (all at least 4.5:1 on paper and paper-2) |
| Pigments | `--moss --jade --sky --dusk --lantern --sun --cinnabar --blossom`, each with a `-d` dark twin for text, or for cream text on top |
| Night | `--night`, `--night-2` |
| Feedback | `--good --good-bg --bad --bad-bg --hint --hint-bg` |
| World tint | `--accent`, `--accent-d` (carries cream text), `--accent-soft` |
| Tones | `--tone-1` to `--tone-4`, `--tone-0`; always with the tone mark or a contour as well |
| Radii | `--r-sm 10`, `--r-md 16`, `--r-lg 24`, `--r-xl 32`, `--r-pill` |
| Spacing | `--sp-1 4`, `2 8`, `3 12`, `4 16`, `5 24`, `6 32` |
| Shadow | `--sh-1`, `--sh-2`, `--sh-3` |
| Motion | `--ease-pop`, `--ease-soft`, `--t-fast`, `--t-mid`, `--t-slow` |
| Type | `--font-display` (Baloo 2), `--font-body` (Nunito), `--font-pinyin`, `--font-hanzi`; `--fs-xs` to `--fs-3xl` |

**Pinyin must use `--font-pinyin` or `.hl-pinyin`.** Nunito has no ǐ or ǒ and Baloo 2 misplaces the macron in ā and ī, so both
look broken. The device font has all of them.

## Classes
| Class | Use |
|---|---|
| `.hl-title .hl-h1 .hl-h2 .hl-h3 .hl-body .hl-small .hl-label` | type scale |
| `.hl-hanzi`, `.hl-pinyin[data-tone]` | characters, pinyin |
| `.hl-onscene` | add to display text that sits directly on a painting |
| `.hl-btn` + `is-primary is-sun is-accent is-good is-bad is-quiet is-wide is-small is-round` | buttons (48 px and up; small is 44) |
| `.hl-option` + `is-picked is-good is-bad is-used` | answers and word tiles; add an icon or text as well as the colour |
| `.hl-card` + `is-flat is-good is-bad is-hint`, `.hl-sheet`, `.hl-veil` | paper card, bottom sheet, translucent panel over a scene |
| `.hl-chip` + `is-accent is-night` | counters and labels |
| `.hl-progress > i` (+ `is-sun`) | progress; set the width of `i` |
| `.hl-node` + `is-now is-locked is-boss` | map stepping stones |
| `.hl-stars[data-n]` | three star icons, n of them lit |
| `.hl-pop .hl-rise .hl-wiggle` | entrance and "not quite" motion; switched off by reduced motion |

## Seeing the work
`node tools/art/shoot.mjs out.png "sheet=ui"` photographs a contact sheet from `tools/art/gallery.tsx`.
