# R-366: The Pagan rites are one order, Perform Rite, and one rite a province a turn covers them all

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 315 (B-09j's plan, 14 December 2026): is each Pagan rite an order of its own, or one order with its rites to choose? Answer: option 1, one order.
- **Enforced by:** [`the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn`](../../tests/unit/the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn.test.ts)

A Pagan realm's rites are one order, **Perform Rite**, and the hero chooses the rite: the Rite of Awakening, the Rite
of Supplanting, the Wild Hunt, the Rite of Blood (the Blood Offering) or the Rite of the Ley. [R-008](R-008-one-rite-per-province.md)'s
one rite a province a turn covers all five: once any of them has been performed in a province, another rite there that
turn is refused, whoever gives it.

Example: Seer Wenna wakes the Circle of the Old Gods in the Grey Ring. Later that turn Huntsman Odo makes a Blood
Offering there: the ritual site has already answered a rite this turn, and his offering is refused.

Built for the Rite of Awakening in B-09j (item 2); the other rites join the order in the batch's later items.

In the maintainer's words: "Go with all your recommendations".
