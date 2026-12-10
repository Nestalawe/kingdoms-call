# R-271: A Good hero's Rest with a companion heals double: the whole heal, after every other raise

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c1, 10 December 2026, question 220: Fellowship of the Table doubles a Good hero's Rest with a companion in his province; what doubles? Answer: option 1, as recommended: the whole heal, after Divine Rest's and every other raise.
- **Enforced by:** [`fellowship-of-the-table-a-good-hero-resting-with-a-companion-heals-double`](../../tests/unit/fellowship-of-the-table-a-good-hero-resting-with-a-companion-heals-double.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts)

When a hero of a Good realm Rests with a companion beside him
([R-268](R-268-a-good-heros-companions-are-the-other-living-heroes-of-his-realm-and-its-allies-beside-him.md)), his
whole heal is doubled: the Rest's 30% of his most HP (or Medical Arts' full heal), with every raise added first (a
realm's alignment, a title, the discoveries, an item), and the total doubled, rounded up. He still heals no higher than
his most HP. Two companions double it once. Example: Sir Aldric, 20 most HP and 2 HP left, rests beside Dame Elin:
30% of 20 is 6, doubled to 12, so he ends on 14 HP.

In the maintainer's words: "Go, as recommended"
