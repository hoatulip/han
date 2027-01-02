# How we coordinate, and how that improves
Each entry: what went wrong or slowly, what changed, and whether it helped. Reviewed at the end of every cycle.

## Standing rules
1. The contract and the stubs come first, so every lane compiles on day one.
2. One folder, one owner. Requests cross lanes through the coordinator.
3. Shared things other lanes wait for are pushed first (tokens, characters, scheduling).
4. Design change requests are reviewed by the coordinator before any lane sees them.
5. The rubric is frozen during a cycle.
6. The ledger is regenerated at each merge, gate run and panel. A "verified" feature or a "fixed" bug must carry its proof or the tool fails.
7. Every push carries its own record: lane log, research with sources, plans and decisions. The merge script warns when a lane's log did not change.

## Log
| Cycle | Observation | Change | Did it help |
|---|---|---|---|
| 0 | The first puzzle had no fusion under the teaching rule. The content lane asked instead of guessing. | D-010, sent to the three affected lanes at once | Open |
| 0 | The design lane started after the building lanes, so designs arrive as changes instead of plans. | Design requests capped at 14, and checked against existing code first. Next project: design before fan-out | Open |
| 0 | The hand-written ledger could not keep up with eight lanes. | Generated ledger with validation | Open |
| 0 | Art was specified in words, and the first drawings came back in a different style from the one intended. | The coordinator looks at rendered sheets after the first dozen pieces of any visual set, before the rest are made | Yes: the owner rejected the style at 12 of 72 drawings |
| 0 | Describing a style in words failed twice. | The coordinator draws a benchmark in the real medium, and lanes match it | Open |
| 0 | One art lane had cast, 73 cards, scenes, map and icons. | Split in two, with a separate judge | Open |
| 0 | Lanes tested against small seed data. Real content broke three learning tests the moment they met. | Merge content first and early; every lane merges `main` daily and before reporting | Open |
| 0 | A usage limit stopped nine lanes at once. Seven had work that existed only in the container. | Automatic snapshots to `wip/<lane>`, an hourly restart check, `harness/RESUME.md` | Yes: resumed within minutes of the reset, nothing lost |
| 0 | Nine lanes at full speed used a five-hour allowance in about one hour. | Design lane retired, lanes told to work economically, priority order for short capacity | Open |
| 0 | The coordinator gave drawing notes before the panel had seen anything, and one of them (cloth grain on figures) made the work worse. | The coordinator checks facts, rules and gaps. Taste notes come from the panel | Yes, from art round 2 |
| 0 | The content lane scored its own Vietnamese at 94. An outside reader found 3 blockers and 8 major faults. | No lane scores its own work for a gate. Language, art and play are judged by fresh reviewers | Yes |
| 0 | A reviewer cleaned up with a wildcard in the shared scratch folder and could have removed another agent's files. | Every reviewer gets a private folder and deletes only what it listed | Yes, from the next round |
| 1 | The audio lane twice pushed clips while its generator was still running, so the list and the files did not match. | Generated sets move in together with their list, and every push comes after npm run check | Yes, from now on |
| 1 | The coordinator pushed a merge to main although two gates were red, because the push did not wait for the result. Nothing was deployed. | tools/integrate.sh merges, runs every gate and pushes only on green; otherwise it takes the merge back | Yes, from now on |
