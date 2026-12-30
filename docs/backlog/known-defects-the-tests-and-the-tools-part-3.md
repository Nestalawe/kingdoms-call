# The backlog: known defects in the tests and the tools, part 3

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Parts 1 and 2: [the tests and the tools](known-defects-the-tests-and-the-tools.md),
[part 2](known-defects-the-tests-and-the-tools-part-2.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-967 | **The command a failed run prints to repeat it can't be run in Windows' own shells** (found 30 December 2026 while fixing the two test commands that set a variable; tooling, no player notices). `tests/setup/repro.ts` prints `KC_SEED=… npm test -- -t …`: PowerShell and the Windows command prompt read `KC_SEED=…` as a program's name. Git Bash, macOS and Linux run it. | Not yet assessed | – | – | – | ⬜ | | |
