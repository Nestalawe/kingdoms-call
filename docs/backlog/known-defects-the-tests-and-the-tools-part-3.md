# The backlog: known defects in the tests and the tools, part 3

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Parts 1 and 2: [the tests and the tools](known-defects-the-tests-and-the-tools.md),
[part 2](known-defects-the-tests-and-the-tools-part-2.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-969 | **The command a failed run prints to repeat it can't be run in Windows' own shells** (found 30 December 2026 while fixing the two test commands that set a variable; tooling, no player notices). `tests/setup/repro.ts` prints `KC_SEED=… npm test -- -t …`: PowerShell and the Windows command prompt read `KC_SEED=…` as a program's name. Git Bash, macOS and Linux run it. | Not yet assessed | – | – | – | ⬜ | | |
| KD-981 | **On an overloaded computer, two tests of the mutant scorer's time limit fail with nothing wrong** (found 31 December 2026 while mending the same file's tests that started git; a test fault, no player notices; seen only on a Windows laptop running another session's heavy tests, never in a nightly). In `tests/unit/the-mutant-scorer-tells-caught-survived-and-broken-apart.test.ts`, group "a stage's time limit": "an ordinary stage is green, and one whose command fails is red, every command run" got "timed out" for "red", because starting two small Node programs took longer than the 2 s its stage is given; "what a command leaves running when it ends is stopped with it" took 8.9 s of its 5 s. Both must start programs, so the work can't move out of them as it did for the others. | Not yet assessed | – | – | – | ⬜ | | |
