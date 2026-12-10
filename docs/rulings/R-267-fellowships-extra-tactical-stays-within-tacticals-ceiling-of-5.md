# R-267: Fellowship's extra Tactical stays within Tactical's ceiling of 5

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c1, 10 December 2026, question 216: Fellowship of the Table adds 1 to a Good commander's Tactical for each companion with Tactical; may it go above Tactical's usual ceiling of 5? Answer: option 1, as recommended: no, it stays within the ceiling of 5.
- **Enforced by:** [`fellowship-of-the-table-a-good-commanders-companions-add-to-his-tactical-in-a-battle`](../../tests/unit/fellowship-of-the-table-a-good-commanders-companions-add-to-his-tactical-in-a-battle.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts)

In a battle, each companion of a Good commander (R-268) who has Tactical 1 or more adds 1 to the commander's Tactical,
as an item's bonus counts (R-261): within Tactical's usual ceiling of 5. Example: Sir Aldric of a Good realm, Tactical
4, leads a host with two companions of Tactical 2 beside him; his Tactical counts 5, not 6.

In the maintainer's words: "Go, as recommended"
