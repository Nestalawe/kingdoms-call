# R-311: Spread Dread is given in any province the hero's realm doesn't hold

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 259 (B-09f's plan, 11 December 2026): where may a hero give Spread Dread? Answer: in any province the Evil realm giving the order doesn't hold.
- **Enforced by:** [`spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands`](../../tests/unit/spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands.test.ts), [`a-hero-spreads-dread-in-two-provinces-in-one-turn`](../../tests/scenario/a-hero-spreads-dread-in-two-provinces-in-one-turn.test.ts)

Spread Dread is an Evil realm's hero's order, free and not once a turn: the province he stands in gains one stack of
his realm's Terror, unless Terror already grips it. He may give it in any province his realm doesn't hold: an enemy's,
a realm's at peace, an ally's or one no realm holds. In a province of his own realm it is refused, with a line.
Example: Captain Mord of Grimholt stands in Fernwick, Esterhold's, while the two are at peace; Fernwick gains a stack
of Grimholt's Terror. In Grimholt's own Brackmoor he is refused.

In the maintainer's words: "in any province unowned by the Evil realm performing the order"

**Note:** Where Terror already grips the province the order is no longer refused: it adds no stack and starts every stack's three turns again ([R-534](R-534-spread-dread-where-terror-already-grips-adds-no-stack-and-starts-every-stacks-three-turns-again.md)).
