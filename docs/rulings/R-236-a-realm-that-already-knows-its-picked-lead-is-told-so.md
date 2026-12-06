# R-236: A realm that already knows its picked research lead is told so

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-122 (asked in a session on 5 December, after #1018): a realm that picks a research lead it already knows is told "No choice was sent", though it sent one: leave it, reword it, or let it pick again? Answer: option 2; the report says the realm knew that discovery already, and that its scholars turn to the other one; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

When a realm picks a research lead it already knows (two choices in one turn can share a lead), its scholars pursue
the other lead, as today, and its report says why: "<realm> already knows <lead>, so its scholars pursue <the other
lead>". It is never told that no choice was sent. Example: Lady Wren's made-up realm picks Steel Armour, which it
learned earlier this turn; her report reads that her realm already knows Steel Armour, so its scholars pursue the
other lead. Today it reads "No choice was sent, so … scholars choose for themselves".

**Note:** Decided, not yet built: nothing changes in play. Left: the research choice's line (in the turn's first
step, `engine/turn/before-the-first-phase-…`) says the realm already knows its lead; P1-08k8's case changes to say so.
