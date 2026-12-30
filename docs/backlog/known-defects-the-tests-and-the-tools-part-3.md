# The backlog: known defects in the tests and the tools, part 3

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Parts 1 and 2: [the tests and the tools](known-defects-the-tests-and-the-tools.md),
[part 2](known-defects-the-tests-and-the-tools-part-2.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-959 | **`npm run test:full` and `npm run test:quarantine` can't start on Windows** (found 29 December 2026 mending `npm run test:db`; tooling, no player notices). Their scripts in `package.json` set a variable in front of the command (`KC_FULL=1 vitest run`), which the shell npm uses on Windows reads as a program's name: "'KC_FULL' is not recognized". CI and the nightly run them on Linux. Fix: set the variable without a shell's own form, on any computer; a static case that no script of `package.json` starts that way. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-960 | **Three test files that each make a copy of `src/` failed whole, once, when run side by side, and why is not known** (found 27 December 2026 in B-30's sweep of the world's making; tooling, no player notices). `the-two-crowns-have-wild-country-…`, `the-world-each-creed-is-made-in-…` and `the-worlds-making-in-the-lines-no-matrix-game-reaches` (unit) failed outside their tests at `npm run proof:plants -- --jobs 3`. On 30 December 2026 they passed at 3 and at 6 copies at once, all three files in each. Suspected, not shown: their hooks' time limit on a busier computer (Vitest's report gives no reason for a hook in a `describe`). Next: when it comes back, the plant's log holds the reason. | Not yet assessed | – | – | – | ⬜ | | |
