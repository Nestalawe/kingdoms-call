# The backlog: the top's group 1, the overnight runs pass

Part of [the top, in order](README.md#the-top-in-order) of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)); its heading there says why it comes first. Each row is a known
defect as it was recorded: whoever works it checks it first, at the seed it names. Each row is one pull request from
`main`, titled `[KD-NNN] …`, unless its Why here pairs it with another; the pull request that fixes a defect deletes its
row.

Each fix makes its cases set up what they read, so that they hold on any world and on any computer. Every case keeps
its check as strict as it is: none goes, and none is pinned to a seed, run again or given more time ([the same
answer every time](../../tests/README.md#the-same-answer-every-time)). A row is proved when the seed that found it
turns its cases from red to green, and the default seed keeps them green.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-692 | **Six tests pass alone and run past their time limit under a full run's load** (found 2026-12-08 making new worlds a quarter wild; slow tests). The home placement's 10-realm case, the syntax-tree helpers, the planted-fault copy, the mutant scorer's run over eight patches, and the save check's setup (`a-save-the-check-finds-a-place-in-stops-its-turn-but-for-a-known-leak`, at its 60 s limit) time out in a full `npm test` on a busy computer; so do the faults planted in a copy of `src/` (`engine-purity`: 1.8 s each alone, past 5 s in a full run on a Windows computer, 15 December). Fix: the same checks on less work each. | Maintainers: a full run on a busy computer, or on Windows, ends in time | Phase 1 | Medium | – | ⬜ | | Not red on the last nights; it keeps a busy night green. Last |
