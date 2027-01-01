# Art lane log

## Done
- Tokens and shared classes (`src/art/tokens.css`), documented in `docs/ART.md`, contrast tested in `tests/unit/art`.
- Contact sheet page and camera (`tools/art/gallery.tsx`, `tools/art/shoot.mjs`).

## Decided
- Load only the latin and vietnamese font subsets (about 100 KB, not 300 KB).
- Pinyin uses the device font.

## Failed, and why
- Pinyin in Nunito or Baloo 2: ǐ and ǒ are missing, ā and ī draw the macron in the wrong place. Seen in a screenshot, not guessed.
- Numeric style values: Preact 11 does not append `px`, so `gap: 16` silently does nothing.

## Requests to other lanes
- Everyone: use `.hl-pinyin` for pinyin, and strings with `px` in `style`.
