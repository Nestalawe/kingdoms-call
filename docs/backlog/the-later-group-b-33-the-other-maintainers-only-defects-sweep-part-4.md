# The backlog: Later, B-33, the other defects only the maintainers notice (the bots, the portal, sight, the rest) (part 4)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-33 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-325 | **The fix rows' staging lines name a GM tool to give a hero a skill or item, which doesn't exist** (found 2026-11-08 by the run's staging pass on #489; staging). Several of P1-11e's fix rows say, for their staging step, "give him … in the GM portal" (a Druid 6 or 8 hero, an item that gives Thief, Dreamstones, Thunderbirds), but the GM portal has no tool to edit a hero. So the click-list on #489 leans on normal play and says "skip, and note it" where the staging game lacks the setup: those screens are proved only by the rows' staged cases. Fix (the maintainer's answer of 24 December 2026): a staging seed (`supabase/seeds/`) with heroes set up for each such screen; its own database PR, outside B-33's stacks. | Maintainers: some staging checks are skipped because heroes can't be set up | Phase 1 | Medium | – | ⬜ | | B-33's sweep |
