# Resuming after a stop
Written so that any agent can pick up any lane. Lane branches hold finished work, `wip/<lane>` branches hold automatic snapshots of unfinished work
(`tools/snapshot.sh`, every ten minutes while it runs, needs no AI). Nothing is more than about ten minutes from safe.

Nobody here can read how much of the usage limit is left. So instead of stopping at 98 percent, we behave as if the limit could hit at any moment:
commit at every working step, snapshot on a timer, keep the lane log current, and check hourly whether work should restart.

## Priority when capacity is short
| Order | Lane | Needed for the beta |
|---|---|---|
| 1 | learn | CR-03 writing pad, B-001 to B-003, CR-06 guardians as fights, CR-08 pale cards |
| 2 | puzzle | CR-04 with the writing pad, CR-05 tuning with the simulator |
| 3 | content | CR-01 story polish and validator, CR-05 helpers, Vietnamese audit trail |
| 4 | art | tiles without faces, icons, w1 scene and map, portraits, guardians, other worlds |
| 5 | cards, with the linguist (research) | first 12 cards, blind panel, remaining 61, evolutions |
| 6 | shell | CR-02, card book, Pages base path |
| 7 | audio | voice set with measurements, CR-13 |
| later | design | retired unless the panel finds a design fault; wave tuning belongs to puzzle |

## To restart a lane from nothing
Create a worktree from `origin/lane/<lane>`, compare with `origin/wip/<lane>`, take the newer work, read CLAUDE.md, `harness/lanes/<lane>.md`,
`docs/design/CHANGE-REQUESTS.md` and this table, then continue.
