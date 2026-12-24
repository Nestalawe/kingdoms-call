# The backlog: Later, B-33, the other defects only the maintainers notice (the bots, the portal, sight, the rest) (part 3)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-33 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-380 | **The leak check can't tell a one-realm line by its kind when the caller gives its audience, or when the line is still held as words** (found 2026-10-23 building P1-12a3; tooling, nothing a player notices). Each kind of line has its audience written once, in its area's table, and the leak check reads the one-realm kinds from it (`engine/turn/events-and-their-audiences.ts` ~371, `THE_KINDS_WHOSE_AUDIENCE_IS_ONE_REALMS_ALONE`; `tests/lib/report-leaks.ts`). What is left: a line of a kind whose audience is "its event's" (the caller gives it), or a line still held as words, is checked only by the leak check's short list of private texts, so a new one-realm line of either sort, written for everyone, would leave it silent. Fix: a test of those lines' audiences (tests only). `emit` refuses words now, so only the lines whose audience the caller gives are left (891 kinds). A maintainer chose the test (25 December 2026): a pinned table of every kind's audience as seeded games show it, so a new kind fails until it is pinned. | Maintainers: A new one-realm line whose audience its caller gives, or held as words, shown to everyone, would pass the leak check | Phase 1 | Small | – | ⬜ | | B-33's sweep |
