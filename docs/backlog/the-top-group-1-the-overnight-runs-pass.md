# The backlog: the top's group 1, the overnight runs pass

Part of [the top, in order](README.md#the-top-in-order) of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)); its heading there says why it comes first. Each row is a known
defect as it was recorded: whoever works it checks it first, at the seed it names. Each row is one pull request,
titled `[KD-NNN] …`, built as one stack in this order; the pull request that fixes a defect deletes its row.

The rows are in the order of how many nights each turns red, measured at the full run's size (`KC_FULL=1`). No row
is left: each defect found is fixed, and the 30 seeds below are still to run.

Each fix makes its cases set up what they read, so that they hold on any world and on any computer. Every case keeps
its check as strict as it is: none goes, and none is pinned to a seed, run again or given more time ([the same
answer every time](../../tests/README.md#the-same-answer-every-time)). A row is proved when the seeds that found it
turn its cases from red to green at the full run's size, and the default seed keeps them green.

**The group is done** when every test is green at the full run's size on 30 seeds no sweep has used. A case red on the
way gets its `KD-` row here, placed by how many of those seeds it turns red.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
