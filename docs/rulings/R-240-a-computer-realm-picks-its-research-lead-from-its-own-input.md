# R-240: A computer realm picks its research lead from its own input

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** Question 204 (2026-12-07, #1034): when a computer realm picks a research lead at the turn's start, how is it held to what its realm knows? Answer: option 2, the turn makes that realm's input for the pick, and the pick keeps its place in the turn; the maintainer's answer of 7 December.
- **Enforced by:** [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts)

A computer realm that found a pair of research leads last turn picks one as the next turn begins. For that pick the
turn makes the realm's own input, the same kind the bots' plan reads (its view of the world as the last turn ended,
its own record, its heroes and its door for orders), and the pick reads through that input alone. The pick keeps its
place at the turn's start, so the computer realms play as they did. The turn's research choice is then a third place
that makes a computer realm's input, beside the bots' plan of the turn and the bots' diplomacy, and the check B-17ck
adds allows those three. The pick stays within [R-043](R-043-bots-know-what-a-player-knows.md). Example: Ashmere, a
made-up computer realm, holds a spy-network lead and a trade-road lead. Its report shows no other crown met yet, so
its pick weighs the spy network lower and keeps the trade road, read from Ashmere's own input.

**Note:** The turn's research choice (its first step, `engine/turn/before-the-first-phase-…`) makes each computer
realm's input once, for its picks, and hands it to `botResearchPick`; the input's file names the third maker. The
pick's helpers (at war, has met) still reach the saved game through the input's field, as B-17cg's row lists.
