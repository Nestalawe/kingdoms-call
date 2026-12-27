# R-535: Discover Lost Ruin may name barrows

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** Asked in a session on 27 December 2026, checking that barrows and ritual sites are found as lairs are ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)): should Discover Lost Ruin be able to name barrows too, or is leaving them out deliberate? Answer: let it name barrows.
- **Enforced by:** [`explore-and-search-orders-called-directly`](../../tests/unit/explore-and-search-orders-called-directly.test.ts), [`explore-and-search-orders-in-a-whole-turn`](../../tests/scenario/explore-and-search-orders-in-a-whole-turn.test.ts), [`the-order-form-offers-discover-lost-ruin-every-class-the-turn-reads`](../../tests/unit/the-order-form-offers-discover-lost-ruin-every-class-the-turn-reads.test.ts)

Discover Lost Ruin (Explorer 9) names one class of site: Weak, Moderate, Powerful or Legendary lairs, ritual sites, or
barrows. It lays bare every site of that class in the hero's province and in each province bordering it. Barrows are
found only when barrows are named, and one under a rival's Hide Lairs stays hidden.

A hero of any realm may name barrows. The order form offers them in every world, one with no Undead realm (and so no
barrow) too.

In the maintainer's words: "Let it name barrows"

Example: Captain Vesk stands in Barrowmere and names barrows. He finds the barrow there and the one in Moundmere next
door; the Weak lair in Barrowmere stays unfound.
