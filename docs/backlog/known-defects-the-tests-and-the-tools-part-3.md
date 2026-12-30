# The backlog: known defects in the tests and the tools, part 3

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Parts 1 and 2: [the tests and the tools](known-defects-the-tests-and-the-tools.md),
[part 2](known-defects-the-tests-and-the-tools-part-2.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-968 | **Claude's turn tool can't choose which items a hero equips** (found 31 December 2026 playing three seeded games with `npm run claude-turn`; tooling, no player notices). The offered orders list Equip Items with nothing to choose from. An order that names the items is refused, and one with an empty choice sends the hero's present kit again. Example: Lady Wren wins a ring from a lair and can't put it on in place of the one she wears, though the order form in the player's page lets her. So a game Claude plays can't re-equip a hero. Fix: offer the hero's items as the order's choices, and accept a list of their names. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-969 | **The command a failed run prints to repeat it can't be run in Windows' own shells** (found 30 December 2026 while fixing the two test commands that set a variable; tooling, no player notices). `tests/setup/repro.ts` prints `KC_SEED=… npm test -- -t …`: PowerShell and the Windows command prompt read `KC_SEED=…` as a program's name. Git Bash, macOS and Linux run it. | Not yet assessed | – | – | – | ⬜ | | |
| KD-973 | **A static test of the rulebook's sentences runs past its 30 s on a busy Windows computer** (found 31 December 2026 running `tests/static` beside other work, on `main` too; tooling, no player notices). "slipping through a camp: 60% − 8% a unit, 20% behind five" in `tests/static/text-players-read-says-what-the-game-does-after-the-rulebook-review.test.ts` took 35 to 39 s three times and failed on its time; alone on a quiet computer it passes. Like KD-953, its work is too slow for its limit, not wrong | Not yet assessed | – | Small |  | ⬜ | | |
