# The backlog: Later, B-31, the tests, the checks that can't fail, the tools and CI (part 5)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-31 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-127 | **The statistics give a death or a capture after the phases no phase; its line says 99** (found 2026-11-01 scoping P1-12d's last slice; data, nothing a player notices). A record's `ph` is `_logCtx.phase ?? _currentPhase`; `emit` falls back to 99 once the phases are over (`_currentPhase` is null then). So a record and its line disagree on when. Whether any game holds such a death or capture: not counted. P1-12d33 keeps it. Fix: a maintainer's choice (the records take 99, or stay empty), its own PR. | Maintainers: Statistics record a late death or capture with no phase while its line says 99; no player sees it | Phase 1 | Small | – | ⬜ | | B-31's sweep |
