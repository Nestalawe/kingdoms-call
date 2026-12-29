# The backlog: Later, B-31, the tests, the checks that can't fail, the tools and CI (part 2)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-31 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-287 | **The tours' running-account race still shows once in a while** (found 2026-11-12 building P1-16h2; the proof's tooling, nothing a player notices). `same-dom.ts` on one pair of sites (#538's base, #539's row, fixed stamps) differed on 1 of 183 screens in 1 of 3 runs: "the map, a rival's province seen now", `#orders-ledger` shown on one side and hidden on the other. The next two runs were 183 of 183 the same (again on P1-16k: 1 of 3 runs). P1-16a held the ledger's 120 ms and 300 ms timers in `tests/lib/screens.ts` (0 of 10 then). A third timer, or load on the machine, still lets it through. Fix: find the timer that redraws the ledger on that screen and hold it as the others are; prove with 10 runs of one site. | Maintainers: a screen comparison sometimes shows a false difference on one screen | Phase 1 | Small | – | ⬜ | | B-31's sweep |
