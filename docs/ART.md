# Art guide

Painted animation: matte poster paint, flat layered silhouettes, mist, tall lit clouds, calm expressive faces. Direction: `docs/ART-DIRECTION.md`.
Everything in `src/art` is original and drawn in code. Importing anything from `@/art` also loads `tokens.css`. Sheets to look at: `docs/art/*.jpg`.

## Rules of the picture
- Light always comes from the top left. Shade is one clean shape at the lower right. No gloss, no bevels, no sticker outlines.
- Faces only on people, animals and the mountain who is asleep. Never on tiles or objects.
- Healed land is saturated. Blank land is the same picture as pale paper.
- Backgrounds are painted stroke by stroke (`tools/art/paint/brushwork.mjs`): the drawing is a sketch, a wide brush lays it in, smaller ones return only where there is more to say. Edges are hard at the `focus` of a scene, soft on turning forms and lost in mist. Figures stay flat and crisp in front.
- Figures go under the same brush when they are baked (`figure()` in `brushwork.mjs`): two or three strokes to a fill, colour caught from sky and grass, the original edge cut clean again at the end. Wrap a face in `face()` and it stays finely drawn, in scenes too.
- Whatever glows lights the picture. `lit()` gives a figure the cast of its place, and a rim only where the form faces the light, swelling and dying along the edge. Keep `wash` under .3 or it bleaches faces and hair. Shadows start under the soles.
- A cast is the written character at work (`src/art/power.ts`). It stands still for about 190 ms so that it can be read, then its own strokes become the thing: the hook of 水 falls, the legs of 火 burn, the uprights of 山 rise, 日 and 月 wind into sun and moon, 口 in 喝 and 吃 becomes a bowl. Every stroke is opaque: three overlapping laps, then 12 to 34 hairs in broken tones, each ending in its own place, and paper grain that eats the paint away at the end. Never stack see-through shapes. Water everywhere uses the same hand. Centre lines come from `node tools/art/cast-strokes.mjs`.
- Each pose is its own drawing with its own head. Never one head on many bodies.
- Silhouettes that belong to one person: Mo has one sleeve far too long, slit open so that it flies as a sheet, with a turned edge and a torn hem soaked in ink, and one ink streak on the near cheekbone. Never a tail, never a tube. Bai has the long hat wings, one full beard, and a scraper that is Mo's brush with a blade.
- Guardians are one family: big plain silhouette, the place itself growing on them, one thing in the hand at most, no clothes on animals. Each wears a cinnabar cord with its own word (`tag()`). In trouble the strip is blank and a blade has gone over parts of the body: `lose()` lays long dry scrape marks with a ghost of the drawing in them.
- Animal heads (Dot, the forest cat) are egg shapes in space, turned by `rot(yaw, nod)` and melted into one outline by `reach()` in `otter.mjs`. New view or mood: change the angles, never draw a second skull. No eyebrows on animals: feeling sits in ears, lids, whiskers and mouth.
- Cloth is shadow shapes that hang from shoulder, elbow, belt and knee, not ruled lines. An arm leaves a sleeve in this order: dark mouth, arm, sleeve over both, hand.
- Buildings near the viewer are placed with a camera (`V(x, y, z)` in `scene-home.mjs`), so that every edge meets the horizon of the scene.
- A portrait mood is a new drawing from the shoulders up: `turn()` in `faces.mjs` moves the features round the head as a solid.

## Pictures
| Component | Use |
|---|---|
| `Hero({pose, size})` | Mo: idle, walk, cast, hurt, cheer, write (seen from behind) |
| `Companion({mood, size, running})` | Dot the otter. Moods: the usual five, and `sly` and `cross` |
| `Traveller({pose, pale, size})` | Mo and Dot together: walk, ready, write, cheer |
| `Villain({mood, size})` | Master Bai: calm, angry, hurt. He holds a paper scraper, never a weapon |
| `Portrait({who, mood, size, world})` | mo, dot, jing, bai, weaver, `guardian` with `world`, or `guardian-w3`. An unknown name gives an empty box |
| `Guardian({world, hp, mood, size})` | Colour returns as `hp` falls. 0 or `happy` is calm, `sleepy` is asleep (w1) |
| `Scene({world, dim, faded})` | Fills its parent. `dim` darkens a little, so text on it stays cream |
| `PowerFx({id, big, cells, cell, onEnd})` | A cast painted over the board, 680 or 700 ms. Put it beside the board in a box of the same size with visible overflow: paint spills up to 2 cells. `onEnd` is called once. Reduced motion shows one still for 420 ms |
| `MapArt({world})`, `Landmark({kind, state, world})` | The land with its road, 800 x 1320 units as in `src/shell/levels.ts`; places beside it |
| `TileArt({id, size})`, `tileColor(id)` | A flat painted stone, seal, leaf or paper cut with the character on it. Outline and pigment per id in `looks` (`src/art/tiles.ts`) |
| `Icon({name, size})` | One ink, takes the text colour |
| `Spirit`, `Evolution` | Thin wrappers over `Card` from the cards lane |
Pictures are decorative (`alt=""`): whoever places one supplies the words. Size 0 fills the parent.

## Repainting
Figures are joint tables and point lists in `tools/art/paint`, so every pose is the same person. `tools/art/paint/jobs.mjs` lists every picture.
`node tools/art/bake.mjs [name prefix]` paints what changed to `src/art/baked` and updates `baked.json`. Needs Chromium from Playwright. Icons: `node tools/art/icons.mjs`.
Quick look at one painter: `node tools/art/paint/look.mjs out.png mo.mjs "mo('cast')" 900 900`; a scene: `scene-look.mjs out.png w1`; pictures by name: `names-look.mjs out.png mo-,dot- 6 300`;
a cast as a film strip: `node tools/art/power-look.mjs out.png`; all of it in the running game: `node tools/art/app-look.mjs folder`.
Review sheets: `node tools/art/sheets.mjs [cast guardians scenes maps]`, laid out from the baked pictures.
To add a world: write `scene-wN.mjs`, a function in `map.mjs`, colours in `landmarks.mjs`, then add the scene to `jobs.mjs`.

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
| Radii | `--r-sm`, `--r-md`, `--r-lg`, `--r-xl`: 4 to 11 px and uneven, like cut paper. No pills |
| Spacing | `--sp-1 4`, `2 8`, `3 12`, `4 16`, `5 24`, `6 32` |
| Shadow | `--sh-1`, `--sh-2`, `--sh-3` |
| Motion | `--ease-pop`, `--ease-soft`, `--t-fast`, `--t-mid`, `--t-slow` |
| Type | `--font-display` (Alegreya), `--font-body` (Nunito), `--font-pinyin`, `--font-hanzi`; `--fs-xs` to `--fs-3xl` |

**Pinyin must use `--font-pinyin` or `.hl-pinyin`.** Nunito has no ǐ or ǒ and the display face is not made for tone marks, so both
look broken. The device font has all of them.

## Classes
| Class | Use |
|---|---|
| `.hl-title .hl-h1 .hl-h2 .hl-h3 .hl-body .hl-small .hl-label` | type scale |
| `.hl-hanzi`, `.hl-pinyin[data-tone]` | characters, pinyin |
| `.hl-onscene` | add to display text that sits directly on a painting |
| `.hl-btn` + `is-primary is-sun is-accent is-good is-bad is-quiet is-wide is-small is-round` | flat brush-cut shapes (48 px and up; small is 44). Pressed is darker and shifted; no lip, no shadow under it |
| `.hl-option` + `is-picked is-good is-bad is-used` | answers and word tiles; add an icon or text as well as the colour |
| `.hl-card` + `is-flat is-good is-bad is-hint`, `.hl-sheet`, `.hl-veil` | paper card, bottom sheet, translucent panel over a scene |
| `.hl-chip` + `is-accent is-night` | counters and labels |
| `.hl-progress > i` (+ `is-sun`) | ink rising in an inkstone; set the width of `i` |
| `.hl-desk` | the flat rock that paper lies on |
| `.hl-inkwash` | dark wash of ink under light text on a painting |
| `.hl-node` + `is-now is-locked is-boss` | map stepping stones |
| `.hl-stars[data-n]` | three star icons, n of them lit |
| `.hl-pop .hl-rise .hl-wiggle` | entrance and "not quite" motion; switched off by reduced motion |

## Pieces and surfaces
- Eight pigments only (`pigments` in `tiles.ts`). `node tools/art/pieces.mjs [characters]` paints each piece with the scenes' own brush (`paint/brushwork.mjs`) into `src/art/pieces`, pulls the mean back to its pigment and calms the strokes until the character reads at 4.5:1 everywhere. Run it after changing `looks`, `shapes` or `pigments`; a test tells you when you forgot. `tileSvg` is the flat stand-in.
- Nothing is drawn beside the character, and there is no gloss.
- Within a board every two pieces differ in hue, value and outline. `tests/unit/art/pieces.test.ts` checks the real boards at 48 px in normal, red-blind and green-blind sight. A new id needs a line in `looks`; a new board may need another pigment.
- Play screens stand in the painted place. A sheet is only as large as its work, low in the picture, and the board lets the land through its bed. Never cover the scene with a desk or a full card.
- Text on a picture needs the ink wash. `node tools/art/wash-check.mjs` measures it in every world, both languages and two sizes (after a build).
- Paper, slips, wood, rock, ink wash and brush-cut outlines are drawn by `tools/art/surfaces.mjs` into `src/art/generated/surfaces.css`. Change the script, run it, never edit the result.
- They are used with `border-image: var(--paint-paper) 24 fill / 26px`. A filled border image covers the background of its own element, so put lines and marks in `::before`.
- A hint is a slip of yellow paper with a red margin line, never a speech bubble, and never lies on the board.

## Seeing the work
`node tools/art/shoot.mjs out.png "sheet=ui"` photographs a contact sheet from `tools/art/gallery.tsx`.
