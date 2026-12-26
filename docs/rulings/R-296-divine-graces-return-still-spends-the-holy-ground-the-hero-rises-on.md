# R-296: Divine Grace's return still spends the holy ground the hero rises on

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 241 (B-09e's plan, 11 December 2026): when a fallen Divine hero returns, does the return still use up the holy ground he rises on? Answer: option 1.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts)

A fallen hero of a Divine realm rises on the realm's consecrated province nearest to where he fell, and his return
spends that province's consecration: it is ordinary ground again, and loses its Tithes and Holy defence until a hero
consecrates it anew. One holy province restores one fallen hero, the longest dead first; a hero left with no holy
ground loses the grace ([R-009](R-009-divine-return-needs-holy-ground.md)). Example: Sir Aldo falls at Varn's ford
in turn 6; at the start of turn 7 he rises at holy Ashvale, and Ashvale is holy ground no longer.

**Note:** a hero returns at the next turn's start, as a king does ([R-528](R-528-a-divine-hero-returns-at-the-start-of-the-next-turn-as-a-king-does-and-a-freed-soul-too.md)).

In the maintainer's words: "Yes Grace should use up the holy ground they rise on"
