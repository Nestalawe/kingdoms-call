# The backlog: known defects in the tests and the tools

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-640 | **A property test of the turn's dice fails on a busy machine** (found 6 December 2026 while building #1023 to #1029; no player notices). In `tests/unit/the-turns-own-dice-from-its-seed.test.ts`, "for any seed and any dice in use, the turn is the seed's…" works out three turns for each of the cases it draws, inside the unit tests' 5 s limit. Twice, with two test runs sharing one computer, it took 10.6 s and 10.8 s and failed, though nothing it checks had changed; alone, it passes. Its outcome depends on the computer's load. Fix: a time limit fitted to the work it does, or fewer cases, measured on CI's runner; never a retry. | Not yet assessed | – | – | – | ⬜ | | |
| KD-641 | **A property test of Early Winter timed out on CI with nothing it checks changed** (found 6 December 2026 on #1033, a pull request of docs and one tool; no player notices). In `tests/unit/early-winter-called-directly.test.ts`, "Orcish war-spoils: a host pays half its 2g-and-up wages…" took 5.2 s of its 5 s on CI's second half of the unit and scenario tests, with three other tests near their limits in that job; alone on a maintainer's computer it takes about 0.1 s. Its outcome depends on the runner's load. Fix: a limit sized to its work from `tests/lib/time-limits.ts`, measured on CI's runner, or less work a run; never a retry. | Not yet assessed | – | – | – | ⬜ | | |
