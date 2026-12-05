# The backlog: known defects in the tests and the tools

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-639 | **The guides' link check passes on one computer and fails in CI for a git-ignored path** (found 6 December 2026 by #1022; no player notices). `tests/static/every-link-anchor-and-path-the-guides-name-is-there.test.ts` checks that a backticked path exists on the disk, so a git-ignored file that only a maintainer's computer holds (the local settings file in `.claude/`) passed there and failed in CI. Its own fix PR: check the path against the files git tracks, with a static test that a git-ignored path fails on any computer. | Not yet assessed | – | – | – | ⬜ | | |
