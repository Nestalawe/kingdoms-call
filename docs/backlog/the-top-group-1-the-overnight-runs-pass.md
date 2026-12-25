# The backlog: the top's group 1, the overnight runs pass

Part of [the top, in order](README.md#the-top-in-order) of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)); its heading there says why it comes first. Each row is a known
defect as it was recorded: whoever works it checks it first, at the seed it names. Each row is one pull request,
titled `[KD-NNN] …`, built as one stack in this order; the pull request that fixes a defect deletes its row.

The rows are in the order of how many nights each turns red, measured at the full run's size (`KC_FULL=1`). One row
is left: KD-692, a slow test that turns no night red.

Each fix makes its cases set up what they read, so that they hold on any world and on any computer. Every case keeps
its check as strict as it is: none goes, and none is pinned to a seed, run again or given more time ([the same
answer every time](../../tests/README.md#the-same-answer-every-time)). A row is proved when the seeds that found it
turn its cases from red to green at the full run's size, and the default seed keeps them green.

**The group is done** when every test is green at the full run's size on 30 seeds no sweep has used. A case red on the
way gets its `KD-` row here, placed by how many of those seeds it turns red.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-692 | **The home placement's 10-realm case takes up to a third of its time limit in a full run** (found 2026-12-08 making new worlds a quarter wild, when it ran past the limit on a busy computer; a slow test). In `tests/unit/the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing.test.ts`, 200 layouts of 10 realms on a 16×11 map take 2.2 s alone, 2.6 to 5.3 s in a full `npm test` on a laptop and 5.1 s in the overnight run on Windows, of 15 s. Nearly all of it is the game's own code: for each cell it tries for a king, the placement measures every pair of capitals again, about 11 ms a layout. So the test can do less work only by checking fewer layouts, which would check less. Fix: the placement (`src/engine/world/the-worlds-making/s01-the-capitals-placed-as-far-apart-as-the-map-allows.ts`) measures again only the king it moves: a refactor of the engine, the same layouts for the same dice, in a pull request of its own | Maintainers: a full run on a busy computer, or on Windows, ends in time | Phase 1 | Small | – | ⬜ | | Not red on the last nights; it keeps a busy night green |
