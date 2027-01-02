# Character cards

The strokes of the real character are the object: 木 is a tree whose trunk, bough and roots are its four strokes. Nothing is drawn beside the character to explain it.

## Layers, back to front
1. `bg`: a real place, painted quietly: sky, hills, cloud, water, ground. The object lights it or touches it.
2. `fl`: flourish that springs from the strokes (leaves, sparks, rays, cloth in the wind). Behind the strokes.
3. `fig`: the strokes as the object. The only layer that is measured as the character.
4. `fr`: small front bits past stroke ends (grass at a root). At most 5% of any one stroke may be covered.

## Measures
| | Meaning | Gate |
|---|---|---|
| M1 | true stroke area covered by the figure | at least 95% |
| M2 | figure area beyond the true strokes plus 24 units | at most 30% |
| M3 | same number of separate parts and holes as the true character | equal |
| M4 | stroke edge samples with contrast of 2.5:1 or more | at least 95% |

`render.mjs` also prints the coverage of the weakest single stroke. It is not a gate, but a low number means a learner could copy that stroke wrongly.

The numbers say the character is true and legible. They say nothing about beauty; people judge that.

## Commands
- `node tools/cards/glyphs.mjs 山水 out.png`: true strokes on a grid, numbered from 0.
- `node tools/cards/render.mjs 山水 --px 700 --cols 2 --out f.png [--small] [--fig]`: look and measure. `--fig` shows the true outline in magenta and weak edges in red.
- `node tools/cards/bake.mjs [chars]`: writes `src/cards/generated/<hex>.webp` (384 px) and `manifest.json`. It refuses a card that fails a gate.

## Adding a card
Add `window.Draw.字 = async (K) => {...}` to a file in `tools/cards/draw/`, and paint with `K.on(layer, fn)`. Glyph space has y down, about 1024 wide. Start from `K.limb(strokeIndex)`, which grows an organic outline from the true stroke. Look at it large, then at 64 px, then bake.

## Sharing with the art lane
`tools/cards/art.mjs` bundles the art lane's kit as `window.Art`: shapes (`form`, `rib`, `ink`), `Art.land` (clouds, ranges, mist, pines, houses, grass) and `Art.hero` (faces). `await K.svg(layer, svg)` paints such a drawing onto a card layer, and `K.sky([[offset, colour], ...])` fills the sky. People are flat two-tone forms lit from the top left, with no grain and no contour line.

## API
`Card({ id, size, title })`, `hasCard(id)`, `stagesOf(id)`. `stagesOf` adds the oracle bone and small seal stages for characters in `src/cards/old.ts`, which holds only forms the linguist has checked (`docs/research/OLD-FORMS.md`). `OldForm({ id, k, size })` draws them (k 0 oracle, 1 seal), `Evolve({ id, progress, size, modern })` walks from picture to today's character (0 to 3). Never ship or trace a reference font.
