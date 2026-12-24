# The backlog: Later, B-33, the other defects only the maintainers notice (the bots, the portal, sight, the rest) (part 2)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-33 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-022 | **Every save keeps `_nameRepairs: 0`** (found 2026-11-07 scoping the saves tranche; nothing a player notices). The turn-start repair of the "(wandering)" tag stashes its count on the save (`G._nameRepairs`), the turn's end tells it and sets it to 0, so every save holds the key. P1-15f2 keeps it (a refactor). Fix: its own row, Maintainer ✓ (a change to what every save holds): the count kept on the turn's context, as P1-15a did for its two counts; the schema's field stays optional for older saves. The maintainer's answer (24 December 2026): yes, it may leave every save. Dropping it changes every game's saved state, so it needs new balance baselines, in B-33's second stack. | Maintainers: No player effect; every save carries a useless counter | Phase 1 | Small | – | ⬜ | | B-33's sweep |
