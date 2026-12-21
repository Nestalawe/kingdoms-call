# The backlog: the top's group 1, the overnight runs pass

Part of [the top, in order](README.md#the-top-in-order) of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)); its heading there says why it comes first. The one row left is a
slow test: whoever works it measures it first. It is one pull request from `main`, titled `[KD-692] …`, which deletes
the row.

The fix is to the engine, a refactor: the same worlds for the same dice. The test keeps its check as strict as it is:
no layout goes, and it isn't given more time ([the same answer every
time](../../tests/README.md#the-same-answer-every-time)).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-692 | **The home placement's 10-realm case takes up to a third of its time limit in a full run** (found 2026-12-08 making new worlds a quarter wild, when it ran past the limit on a busy computer; a slow test). In `tests/unit/the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing.test.ts`, 200 layouts of 10 realms on a 16×11 map take 2.2 s alone, 2.6 to 5.3 s in a full `npm test` on a laptop and 5.1 s in the overnight run on Windows, of 15 s. Nearly all of it is the game's own code: for each cell it tries for a king, the placement measures every pair of capitals again, about 11 ms a layout. So the test can do less work only by checking fewer layouts, which would check less. Fix: the placement (`src/engine/world/the-worlds-making/s01-the-capitals-placed-as-far-apart-as-the-map-allows.ts`) measures again only the king it moves: a refactor of the engine, the same layouts for the same dice, in a pull request of its own | Maintainers: a full run on a busy computer, or on Windows, ends in time | Phase 1 | Small | – | ⬜ | | Not red on the last nights; it keeps a busy night green. Last |
