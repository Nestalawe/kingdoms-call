# The backlog: known defects in the player portal and the GM page, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)), after [part 1](known-defects-the-player-portal-and-the-gm-page.md).
Each row is a known defect as it was recorded, not checked again against `main`: whoever works it checks it first. It
moves to Next or Later once its impact is assessed, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-564 | **The order form's placeholder for a hero hired this turn shows 14 as his maximum of hit points** (found 2026-11-30 building P1-23bo, R-194). The placeholder (`src/ui/player/pre-orders.ts`) writes 14 where R-194 keeps no default for a hero's maximum; it waits on the maintainers | Not yet assessed | – | – | – | ⬜ | | |
