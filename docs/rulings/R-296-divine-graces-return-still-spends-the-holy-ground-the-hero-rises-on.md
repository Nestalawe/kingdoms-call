# R-296: Divine Grace's return still spends the holy ground the hero rises on

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 241 (B-09e's plan, 11 December 2026): when a fallen Divine hero returns, does the return still use up the holy ground he rises on? Answer: option 1.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts)

A fallen hero of a Divine realm rises on the realm's consecrated province nearest to where he fell, and his return
spends that province's consecration: it is ordinary ground again, and loses its Tithes and Holy defence until a hero
consecrates it anew. One holy province restores one fallen hero, the longest dead first; a hero left with no holy
ground loses the grace ([R-009](R-009-divine-return-needs-holy-ground.md)). Example: Sir Aldo falls at Varn's ford
in turn 6; at the start of turn 8 he rises at holy Ashvale, and Ashvale is holy ground no longer.

**Note:** PR #1117 (2026-12-21): a hero who isn't king returns at the start of the second turn after his fall, a king
at the next turn's start ([R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)).

In the maintainer's words: "Yes Grace should use up the holy ground they rise on"
