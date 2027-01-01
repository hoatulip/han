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
