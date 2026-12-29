# The backlog: known defects in the turn's rules, the orders, the items and the save, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1:
[the turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-955 | **An ally's hero held captive still counts as that ally's eyes** (found 29 December 2026 building batch 3 of the known defects; read in the code, not played; players could notice). A realm's own hero held captive shows it nothing (Ransom), but the sight an ally shares ([R-276](../rulings/R-276-a-good-realm-and-its-ally-share-their-sight-of-a-realm-both-are-at-war-with-and-have-met.md)) counts every living hero of the ally (`theSightEachAllyShares`, `src/engine/sight/the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts`), on the map and in the warnings. Example: Varn holds Sir Bren of Esterhold captive in Elder Howe; Esterhold sees nothing there, but its ally Wendmere sees Varn's heroes beside him. Fix: leave out a captive, as the realm's own sight does; a unit case first | Not yet assessed | – | Small | – | ⬜ | | |
