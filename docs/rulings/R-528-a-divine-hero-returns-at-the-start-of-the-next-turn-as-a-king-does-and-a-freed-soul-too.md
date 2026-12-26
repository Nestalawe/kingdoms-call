# R-528: A Divine hero returns at the start of the next turn, as a king does, and a freed soul too

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 19: should a fallen Divine hero still miss a whole turn? Answer: no; Divine heroes return the next turn, as kings do, and freed souls also return the next turn.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts), [`the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls`](../../tests/unit/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts), [`each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says`](../../tests/static/each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says.test.ts)

A hero of a Divine realm slain in one turn returns by Divine Grace at the start of the next turn, and gives orders in
it. Its king returns at the same time, as before. A soul an Undead realm's hero bound, freed when that realm's king
falls ([R-347](R-347-any-death-of-the-undead-king-frees-every-soul-he-bound.md)), returns as if he had fallen in the
turn he was freed: at the start of the next turn. A freed king returns as a hero of his realm, not its king
([R-348](R-348-a-divine-king-whose-soul-is-bound-is-succeeded-and-freed-returns-as-a-hero.md)).

Everything else about the return stands: the nearest consecrated province his realm holds, spending it, half health,
no companies or items, the longest dead first ([R-009](R-009-divine-return-needs-holy-ground.md),
[R-296](R-296-divine-graces-return-still-spends-the-holy-ground-the-hero-rises-on.md) to
[R-298](R-298-a-hero-divine-grace-returns-comes-back-without-his-companies-and-items-a-king-too.md)). The realm's
report still tells when and where each fallen hero returns
([R-493](R-493-the-realms-report-tells-when-each-fallen-divine-hero-returns-and-where-he-most-likely-rises.md)). A
hero already dead when this timing took effect returns by it: at the next turn's start.

The number is one row of Divine grace, `theTurnsUntilTheReturn` (1), for a hero and a king alike.

This supersedes [R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)
and [R-492](R-492-freed-souls-wait-the-full-turn-too-counted-from-their-freeing.md), under which a hero and a freed
soul missed a whole turn.

Example: Sir Aldo falls at Varn's Ford in turn 12. At the start of turn 13 he rises at holy Ashvale with half his
health, beside King Odo, slain in the same battle.
