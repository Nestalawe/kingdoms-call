# R-236: A realm that already knows its picked research lead is told so

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): a realm that picks a research lead it already knows is told "No choice was sent", though it sent one: leave it, reword it, or let it pick again? Answer: option 2; the report says the realm knew that discovery already, and that its scholars turn to the other one; the maintainer's answer of 5 December.
- **Enforced by:** [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts), [`before-the-first-phase-in-a-whole-turn`](../../tests/scenario/before-the-first-phase-in-a-whole-turn.test.ts)

When a realm picks a research lead it already knows (two choices in one turn can share a lead), its scholars pursue
the other lead, as today, and its report says why: "<realm> already knows <lead>, so its scholars pursue <the other
lead>". It is never told that no choice was sent. Example: Lady Wren's made-up realm picks Steel Armour, which it
learned earlier this turn; her report reads that her realm already knows Steel Armour, so its scholars pursue the
other lead.
