# The backlog: Later, B-33, the other defects only the maintainers notice (the bots, the portal, sight, the rest) (part 1)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-33 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-501 | **The GM page's known list still lets a garrison's battle cuts through** (found 2026-11-27 in #841's review; nothing a player notices). Since #841 the new turn wipes them, but a save written before it may hold one, so the list's two entries for a garrison company's `_tempStrReduction` and `_archeryRed` stay. Not every running game has played a turn on a build with #841, but those that haven't will be archived (a maintainer, 24 December 2026). The same list also lets through a garrison company a battle marked fallen (`_died`), which the new turn now drops; a save written before that may hold one, and a maintainer agreed (24 December 2026) that its entry goes with these. Fix: the three entries leave the list once those games are archived. | Maintainers: None in play: the GM save check still allows two old battle marks until the games without a turn since #841 are archived | Phase 1 | Small | – | ⬜ | | B-33's sweep |
