# R-219: A column that is itself pinned pins no other

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-043 (asked in a session on 5 December, after #1018): whether a column is pinned can depend on the order of the heroes in the save: does a column pinned in place still pin another? Answer: no; once pinned, a column holds no one else in place, in any order of the heroes; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

A column marching out is pinned when a hostile column arriving in its province gets there first. A column that is
pinned in place never arrives anywhere, so it pins no other column, whichever hero comes first in the save. Example:
Bresk's made-up column marches into Fenwatch and pins Sir Aldric's, which was marching from Fenwatch into Highmoor.
Lady Wren's column in Highmoor, marching out, is not pinned by Sir Aldric: she marches. Today she is pinned when her
hero comes before his in the save's list, and marches when he comes first.

**Note:** Decided, not yet built. Left: the move interlocks (`applyMoveInterlocks`) settle the pins so that a pinned
column pins no one, in any order of heroes; a unit case that swaps the heroes' order first, and its balance report.
