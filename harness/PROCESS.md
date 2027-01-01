# How this project runs

Adapted from two public references by alvations, `melon-eight` and `numberics` (see `docs/research/REFERENCES.md`).

## The cycle
1. **Plan.** Coordinator turns owner requests and the last triage into lane briefs.
2. **Build.** Lanes work in parallel, each in its own git worktree on `lane/<name>`, only in folders it owns.
3. **Integrate.** Coordinator merges to `main` and runs every gate: types, unit tests, content validation, browser checks.
4. **Panel.** Reviewer personas play the built game and score the rubric (`harness/panel`).
5. **Triage.** Every finding gets a decision: fix now, later, or decline with a reason. Written to `harness/cycles/cycle-N/TRIAGE.md`.
6. Repeat until the beta gate in `harness/panel/RUBRIC.md` passes.

## Lane rules
- Commit small, push at least at every working milestone. Unpushed work does not exist.
- Keep `harness/lanes/<lane>.md` current: what was done, what was decided, **what failed and why**, open requests to other lanes.
- Before pushing, `npm run check` passes.
- Git allows two network operations at once here. On HTTP 429 wait a few seconds and retry.

## Records
| File | Holds |
|---|---|
| `harness/OWNER-REQUESTS.md` | what was asked |
| `harness/DECISIONS.md` | each decision, the alternatives, the reason, how to reverse it |
| `harness/LEDGER.md` | cycle by cycle: what merged, gate results, scores |
| `harness/lanes/*.md` | each lane's log, including failures |
| `harness/cycles/cycle-N/` | panel reviews, scores, triage |

## What the panel is, and is not
The panel is made of AI agents playing roles. It finds friction, bugs and weak ideas quickly. It is **not** evidence that
real people learn from or enjoy the game. Passing the gate means "ready to put in front of real beta users", nothing more.
