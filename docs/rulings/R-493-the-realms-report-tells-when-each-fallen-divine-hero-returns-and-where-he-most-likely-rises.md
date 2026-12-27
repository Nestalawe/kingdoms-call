# R-493: The realm's report tells when each fallen Divine hero returns, and where he most likely rises

- **Decided:** 2026-12-21, a maintainer
- **Status:** Superseded
- **Source:** Question 423 (PR #1117's plan, 21 December 2026): "most likely to come back": how is the province chosen? Answer: 1, as the return would choose if the turn began now: the longest dead take the nearest held holy ground first, each spending one; the card says this can change; with no holy ground held, it says he won't return unless his realm consecrates a province first.
- **Enforced by:** [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

Superseded by [R-537](R-537-the-report-foresees-no-divine-heros-return-and-tells-it-once-it-happens.md) on 2026-12-27: the report foresees no
return, since a fallen Divine hero is back before the report is written. Its text below is the old rule.

In a Divine realm's own turn report, the Fallen Heroes card shows, for each of its fallen heroes Divine Grace waits to
return, the turn at whose start he returns, and the holy province he would rise on if the turn began now. That
province is found as the return finds it: the longest dead first, each taking the consecrated province his realm holds
nearest his body, so the next takes the next nearest. The card says this may change if the realm wins, loses or
consecrates holy ground before then. With no holy ground left for him, the card says he won't return unless the realm
consecrates a province first. A hero whose soul is bound, or whose grace is lost, gets no such line.

Only his own realm sees this: no other realm's view or report holds it, even one that knows where his body lies.

Example: "Sir Aldo returns by Divine Grace at the start of turn 14, most likely at Ashvale. This may change if your
realm wins, loses or consecrates holy ground before then."

In the maintainer's words: "Go as recommended"
