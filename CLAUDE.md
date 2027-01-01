# CLAUDE.md: standing memory for Hanling 汉灵

Read this first, every session. It holds the rules; `harness/PROCESS.md` holds the way of working.

## What this is
A mobile-first web game that teaches reading, writing, listening and sentence building in Chinese. Every character is a
small spirit (灵). Learners meet spirits, write them stroke by stroke, fuse their parts on a match-three board, and build
sentences with them. First audience: English speakers. Second: Vietnamese speakers. Third: Japanese and Korean targets.

## Stack
Vite, TypeScript, Preact, Vitest, Playwright. No backend, no tracking, no external requests at run time.
`npm run dev` (8070), `npm run check` (types and unit tests), `npm run build`, `npm run build:single` (one HTML file),
`npm run emu` (browser checks on the device matrix).

## Ownership by folder (this is what makes lanes parallel)
| Folder | Lane |
|---|---|
| `src/contract`, `harness`, `CLAUDE.md`, root config, `tests/emu` | coordinator |
| `docs/research` | research |
| `src/content`, `docs/LOCALIZATION.md`, `tools/content` | content |
| `src/art`, `tools/art`, `docs/ART.md` | art |
| `src/cards`, `tools/cards`, `docs/CARDS.md` | cards |
| `src/audio`, `tools/audio`, `public/voice`, `docs/AUDIO.md` | audio |
| `src/puzzle`, `tools/sim*`, `docs/PUZZLE.md` | puzzle |
| `src/learn`, `docs/LEARN.md` | learn |
| `src/shell`, `src/main.tsx`, `src/i18n/index.ts` | shell |
Each lane owns `src/i18n/strings/<lane>.ts` and `tests/unit/<lane>/`. Never edit another lane's folder: write the
request in your lane log and the coordinator routes it.

## Rules (keep it this way)
- **Content is data.** A new character, word, sentence or level is a JSON edit, never an engine change.
- **Engines are pure and seeded.** No DOM, clock, storage or `Math.random` in engine files. Same seed, same inputs, same game.
- **Stroke order is never wrong and never skipped.** Writing is taught from real stroke data, in order, with direction.
- **Origin and story are different things.** `origin` is what scholarship supports, with a confidence label. `story` is play.
  Never present an invented picture as the historical source of a character.
- **One look.** Anything visual follows `docs/ART-DIRECTION.md`: matte paint, natural materials, an adventure in a place.
- **Original art only.** Hand-painted, warm, storybook feeling. Never copy or name another studio's or product's characters,
  logos, illustrations or music anywhere in the product.
- **No dark patterns.** No paid moves, no lives that lock learning, no guilt notifications. Children play this.
- **Every user-facing string exists in `en` and `vi`.** No hard-coded interface text in components.
- **Vietnamese is written for Vietnamese speakers**, using Sino-Vietnamese (Hán Việt) links, not translated English lessons.
- **Storage access is always in try/catch** and degrades to memory. Sandboxed pages throw.
- **Reduced motion is respected**; touch targets are at least 44 px; text contrast is at least 4.5:1.
- **Colour is never the only signal** (tones also have a mark and a contour; tiles also have a glyph).
- **Small screens first**: 375 x 629 must work without horizontal scrolling or hidden controls.
- The repo is public: no personal details, keys or private notes.
- No em dashes in interface text. Short sentences.
- Say what was verified and how. "Done" comes with a passing check and a screenshot looked at.
