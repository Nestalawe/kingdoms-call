# R-571: A failed practice helps only the next practice of the same skill

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 4: does a failed practice make the hero's next practice of any skill likelier? Answer: only of the same skill.
- **Enforced by:** [`research-and-practice-orders-called-directly`](../../tests/unit/research-and-practice-orders-called-directly.test.ts), [`the-books-and-the-order-form-say-research-has-perseverance`](../../tests/static/the-books-and-the-order-form-say-research-has-perseverance.test.ts)

Each practice of a skill that fails multiplies the hero's chance at his next practice of that same skill this turn by
1.2, cumulatively: two failures make the third ×1.44. Each skill keeps its own count. A failure or a success at another
skill in between neither adds to it nor resets it. A success resets the count of the skill he rose in, and a new turn
resets them all.

Before this ruling a hero kept one count: a failure at any skill helped the next practice of any other, and a success
at one reset it for all. Research's own perseverance is unchanged.

A running game's save holds the old single count, which was of a turn already over: it counts for nothing.

Example: Captain Bresk practises Spy and fails, practises Melee and fails, then practises Spy again. His second
practice of Spy is ×1.2 likelier, for his one failure at Spy. His failure at Melee waits for his next practice of Melee.
