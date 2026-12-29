# The backlog: Later, B-31, the tests, the checks that can't fail, the tools and CI (part 1)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-31 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-369 | **The turn's orders are typed as a save holds them, not as a turn fills them** (found 2026-10-30 in P1-10b15, freeing the order dispatch; a type gap, no bug). `GameState.turnOrders` is typed with the save's nulls; the dispatch reads it through a local view. Fix: one order type for the turn, in its own PR (a maintainer settles its fields' forms). Waits for a maintainer to settle the forms of the turn's order fields (a maintainer's answer of 21 December). | Maintainers: No player effect; the turn's orders have no proper type of their own | Phase 1 | Medium | – | ⏸ | | B-31's sweep |
