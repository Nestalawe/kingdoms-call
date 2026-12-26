# R-491: A Divine hero returns at the start of the second turn after his fall, and a Divine king at the next

- **Decided:** 2026-12-21, a maintainer
- **Status:** Superseded
- **Source:** Question 420 (PR #1117's plan, 21 December 2026): does a fallen Divine king miss the full turn too? Answer: 2, no: a king still rises at the next turn's start; only heroes wait. With it, question 422 (does Lichdom change too? Answer: 1, no) and question 424 (may his realm still Resurrect him during the turn he waits? Answer: 1, yes, as built).
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts), [`the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls`](../../tests/unit/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts), [`each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says`](../../tests/static/each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says.test.ts)

Superseded by [R-528](R-528-a-divine-hero-returns-at-the-start-of-the-next-turn-as-a-king-does-and-a-freed-soul-too.md) on 2026-12-26: a Divine hero, and a freed soul, returns at the start of the
next turn, as a king does. Its text below is the old rule.

A hero of a Divine realm who isn't its king, slain in one turn, returns by Divine Grace at the start of the second turn
after: he misses the whole of the next turn and gives no orders in it. Everything else about the return stands: the
nearest consecrated province his realm holds, spending it, half health, no companies or items, the longest dead first
([R-009](R-009-divine-return-needs-holy-ground.md), [R-296](R-296-divine-graces-return-still-spends-the-holy-ground-the-hero-rises-on.md)
to [R-298](R-298-a-hero-divine-grace-returns-comes-back-without-his-companies-and-items-a-king-too.md)). A Divine king
the divine promised a return still rises at the start of the next turn, and no heir is crowned while he waits. While a
hero waits, his realm's Resurrect still reaches him: he comes back at once, at full health, and the holy ground is kept.
Lichdom, the Undead king's rise, is unchanged: at the start of the next turn
([R-343](R-343-the-undead-king-rises-as-divine-grace-returns-a-hero-and-no-heir-is-crowned-while-he-waits.md)).

The two numbers are rows of Divine grace: `theTurnsUntilTheReturn` (2) for a hero and `theTurnsUntilAKingsReturn` (1)
for the king.

Example: Sir Aldo falls at Varn's Ford in turn 12. Turn 13 passes without him. At the start of turn 14 he rises at
holy Ashvale with half his health. King Odo, slain in the same battle, rose at the start of turn 13.

In the maintainer's words: "Go as recommended, with these changes: 420: 2"
