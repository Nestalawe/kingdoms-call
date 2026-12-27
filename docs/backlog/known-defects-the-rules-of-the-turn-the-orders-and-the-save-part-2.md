# The backlog: known defects in the turn's rules, the orders, the items and the save, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1:
[the turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-924 | **A conceded realm's heroes can be recorded as "Defend", not "Hold (conceded)"** (found 2026-10-20 in P1-08k7, read in the code; only the record's wording differs). The merge (`turn/set-up-the-turns-start-…`) writes the Hold orders while it reads a realm's orders, after it has refused stale ones. If the last orders it reads are the conceded realm's own and are stale, or no realm sends any, its heroes keep empty phases, and the stage before the first phase fills them with "Defend". Fix: write the Hold orders once, after every realm's orders are read. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-925 | **A claim to the throne can collapse with the wrong reason told** (found 27 December 2026 in B-30's sweep of diplomacy and victory, read in the code, not staged; players could notice). When a claimant has no land and no living hero left but his allies still hold the bar, the claim ends, rightly, with the line for a bloc that falls below the bar, and its figures contradict it. Example: King Aldric is wiped out while his ally Tarn holds 60% against a bar of 50%; the report says his bloc "no longer commands the world (60% < 50%)". The test is in `turn/diplomacy-resolution-…` (`!claimantAlive \|\| share < thr`). Fix: check that an alliance outlasts a realm's end, then give a fallen claimant his own line. | Not yet assessed | – | Small | – | ⬜ | | |
