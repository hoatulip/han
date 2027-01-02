# Lane log: adventure
## 2027-01-02 14:01 UTC, first design page
- Read the brief, GDD, story, art direction, art guide, cycle 1 results. Searched for sources on gentle action games, touch controls, learning inside the action; notes follow in `docs/research/ACTION-GAMES.md`.
- **Decided: side view with painted layers.** Reasons in `docs/design/ADVENTURE.md`. Measured for the comparison: three.js 0.188 with a model loader is 168 KB compressed (built and gzipped in a scratch folder; MIT licence; not added).
- **Decided: no game engine.** The stage needs a few rectangles, one body and some large pictures. PixiJS 8.24 is 257 KB compressed, KAPLAY 69 KB (both MIT, measured from their packages); neither gives us the feel, which is in our own numbers.
- **Decided: not in the beta.**
- Most websites cannot be opened from this container, only searched. The study will say which sources were read as search extracts only.
- Next: prototype in `src/adventure/`.
