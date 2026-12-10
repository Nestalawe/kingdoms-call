# R-270: Fellowship in a lair adds half the best companion's effective Melee, rounded up, within 9

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c1, 10 December 2026, question 219: Fellowship of the Table adds half the Melee of a Good hero's best companion when he fights a lair's guardians; which Melee, and how is it added? Answer: option 1, as recommended: the companion's effective Melee, items and auras included, half of it rounded up, added to the hero's Melee within Melee's ceiling of 9.
- **Enforced by:** [`fellowship-of-the-table-a-good-heros-best-companion-adds-half-his-melee-against-a-lairs-guardians`](../../tests/unit/fellowship-of-the-table-a-good-heros-best-companion-adds-half-his-melee-against-a-lairs-guardians.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts)

When a hero of a Good realm fights a lair's guardians, the companion beside him
([R-268](R-268-a-good-heros-companions-are-the-other-living-heroes-of-his-realm-and-its-allies-beside-him.md)) with
the best Melee lends him half of it, rounded up. The companion's Melee is the one he counts anywhere: his trained level,
his items and any aura on him. It is added to the hero's Melee as an item's bonus is, up to Melee's ceiling of 9. It
counts only against a lair's guardians, and only in Melee; Hunting Rumours' odds count it too. Example: Sir Aldric,
Melee 3, searches a lair with Dame Elin (Melee 3 and a +2 blade) beside him: half her 5, rounded up, is 3, so he fights
the guardian at Melee 6.

In the maintainer's words: "Go, as recommended"
