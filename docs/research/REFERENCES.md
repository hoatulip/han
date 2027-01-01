# What we took from the reference projects
Read: `alvations/melon-eight` (interactive fiction) and `alvations/numberics` (ten number games), both public and Apache-2.0. We copied
ideas and process, no code or text.

| Practice there | Here |
|---|---|
| One standing memory file every session reads first | `CLAUDE.md` |
| Every visible change traces to an owner request | `harness/OWNER-REQUESTS.md` |
| Reviewer personas; players wiped each round, one critic with memory | `harness/panel` |
| Each round triaged, decisions reversible by the owner | `harness/cycles/*/TRIAGE.md` |
| Pure, seeded engines; the client only draws | CLAUDE.md rules, `src/puzzle`, `src/learn` |
| Content is data; a new arc is a file | `src/content/data` |
| Every game offers a fixed demo state for screenshots | `?level=` routes and demo states |
| Translate meaning, score each line, then score composed text; keep every revision | `docs/LOCALIZATION.md`, `tools/content` |
| Procedural music and effects | `src/audio` |
| Collection and recall: touching and remembering things fills a ledger | Spirit Grove and daily recall |
| Device matrix in every QA round, measured at the visible browser area | `tests/emu` |
| Disprove a perceived bug with a deterministic harness before fixing it | `harness/PROCESS.md` |

Differences: we use a build step (larger app, types as the contract between parallel lanes), and we teach facts, so accuracy has its own gate.

## Second set (owner, 1 Jan 2027)
The pages themselves could not be opened from the build environment. These notes come from search results and were not checked against the originals.
| Reference | What we learned | What it means here |
|---|---|---|
| Viki Learn Mode, support article on its removal | Dual subtitles, tap a word, replay a line. Removed 31 July 2023 "to focus on other aspects of the platform". | A learning layer that sits beside the fun is the first thing to be cut. Learning has to be the core loop. (Our inference, not their stated reason.) |
| Viki drama vocabulary quiz | 30 questions, easy to hard, three choices, sound on each, new words every time, charts of what you missed. A missed word jumped to the exact drama moment where it is spoken. Users liked the fresh sets and the charts; one warned of ambiguous answers. | Missed word leads back to the story moment it lives in. Recall sets are never the same twice. Ambiguous answers are a blocker. |
| "AI based language learning tools", Rakuten Technology Conference 2017 | Covers the quiz and Learn Mode; reports that Korean Learn Mode users viewed 10% more than the average. | Same author as melon-eight and numberics. |
| Arch Chinese | Stroke animations to the national stroke order standard, radical tables, character structure, fill in the missing stroke, unscramble, worksheets. | Missing-stroke exercise; structure shown on every character; stroke order follows the mainland standard. |
| Interviews and talks on match-three level design | Difficulty works as a staircase with easy levels after hard ones, not a straight climb. One study found lower difficulty raised long-term retention. A catalogue of dark patterns criticises near-impossible levels that push purchases. | Difficulty waves, short hard levels, no manufactured near misses. |
| Interviews on the design of a famous beginner-friendly platformer | Be kind to beginners; layer depth through abilities you take from others. | Befriended spirits lend powers that match their meaning. |
