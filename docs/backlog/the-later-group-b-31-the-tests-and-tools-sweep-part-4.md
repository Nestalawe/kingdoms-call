# The backlog: Later, B-31, the tests, the checks that can't fail, the tools and CI (part 4)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-31 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-349 | **CI runs 2 test files at once, a count not measured again since the tests that failed at 4 were staged lighter** (found 2026-11-06 building P1-01d, #432; reworded 25 December in B-31's sweep). At 4 at once on CI's 4-core runners (#432's first run, 42029296469), two cases of `tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts`, the Banner of the Realm case of `tests/scenario/the-battles-items-no-matrix-game-carries-keep-their-values.test.ts` and the rule registry's compile ran past their time limits, so a 4-core computer runs 2 (`tests/lib/the-test-files-at-once.mts`). Those tests are staged lighter now: on a 4-core Linux container, each file alone, a part of the Druid cases takes 1.9 s of 5 s at most (a half took up to 4.4 s), the Banner case 1.6 s (3.2 s), and no case of the registry's compile half its limit. Still to do: CI measured at 3 and at 4 files at once, three runs each, by each run's "Near its limit" footer; the count rises only if no test fails or comes near its limit (never a raised limit or a retry). Folds in KD-451 (the same fault, folded by the assessment of 5 December). | Maintainers: No player effect; CI at 2 files at once makes every PR's checks take longer | Phase 1 | Small | – | ⬜ | | B-31's sweep |
