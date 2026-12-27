# The backlog: known defects in the tests and the tools, part 3

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Parts 1 and 2: [the tests and the tools](known-defects-the-tests-and-the-tools.md),
[part 2](known-defects-the-tests-and-the-tools-part-2.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-920 | **The planted-faults tool calls a plant red when a test file fails with no failed assertion** (found 27 December 2026 in B-30's sweep of the world's making; a false red, no player notices). At `npm run proof:plants -- --jobs 3`, three unit files that each plant a copy of `src/` themselves (`the-two-crowns-have-wild-country-…`, `the-world-each-creed-is-made-in-…`, `the-worlds-making-in-the-lines-no-matrix-game-reaches`) failed as whole files, and the tool called nine plants red; run one at a time, all were green. Fix: find why the files fail side by side; the tool tells a file that failed to run from a failed assertion. | Not yet assessed | – | – | – | ⬜ | | |
| KD-921 | **No test holds the least tax of a land province to 2** (found 27 December 2026 in B-30's sweep of the world's making; a gap in the tests, no player notices today). The rulebook's "no land province is worth less than 2" rests on content's roll figures alone, since no stage of the world's making lifts a tax. Fix: a unit case on `THE_TAX_BANDS` and the land rows of `EACH_PROVINCE.theTaxOfEachTerrain`. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-922 | **A label in the races' static test names a constant its stage no longer reads** (found 27 December 2026 in B-30's sweep of the world's making; a stale label, no player notices). `tests/static/the-code-the-race-rows-have-taken-names-no-race.test.ts` labels S5's entry "the fleet of a coast of no race, from the content's constant"; S5 reads no such constant. The entry holds: S5 names no race. Fix: the label says what S5 does. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-923 | **The worlds' proof keeps an anchor for a stage that is gone** (found 27 December 2026 in B-30's sweep of the world's making; tooling, no player notices). `tools/proof/the-worlds-makings-stages.ts` (~42) holds `S12: '// ── MINIMUM TAX FLOOR'`, which finds the tax floor in a base from before the stages had files; no list holds S12 now. Fix: drop it once no base that old is compared. | Not yet assessed | – | Small | – | ⬜ | | |
