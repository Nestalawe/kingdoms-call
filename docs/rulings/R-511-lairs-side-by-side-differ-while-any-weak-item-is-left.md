# R-511: Lairs side by side differ while any Weak item is left

- **Decided:** 2026-12-25, a maintainer
- **Status:** Confirmed
- **Source:** Question 445 (a sweep of new seeds, 22 December 2026): when the Weak items run low, may two lairs side by side give the same effect? Answer: 2, a Weak item of another kind comes first; lairs side by side differ while any Weak item is left.
- **Enforced by:** [`two-lairs-side-by-side-left-with-one-effect-trade-for-a-weak-item-of-another-kind`](../../tests/unit/two-lairs-side-by-side-left-with-one-effect-trade-for-a-weak-item-of-another-kind.test.ts), [`no-two-lairs-near-each-other-hold-an-item-with-the-same-effect-on-any-map-size`](../../tests/simulation/no-two-lairs-near-each-other-hold-an-item-with-the-same-effect-on-any-map-size.test.ts)

On the largest maps a world has more Weak lairs than the treasury has Weak items, so the last Weak lairs stocked can be
left with an effect a lair beside them already holds ([R-052](R-052-item-effects-spread.md)). An item of another kind
counts as "something else to give": when two lairs side by side, in one province or in two that touch, would hold Weak
items with the same effect, one of them trades its item with a lair further off that holds a Weak item with another
effect, of any kind (a ring for a cloak, say): the trade that leaves both effects furthest from their like. A lair of
the same region (the same nearest home) is asked first, so that each realm's country keeps its count of each kind; then
any lair.

The trade is between Weak items only, so no lair holds a stronger item than before
([R-051](R-051-item-tiers-by-role.md)). The effect repeats side by side only when no trade with a Weak item parts the
two. Lairs two or three provinces apart trade as before, for an item of the same kind only, and so do the items of the
other grades. Lairs are stocked when a world is made; a lair already stocked keeps its item.

Example: on a map of ten realms the Clockwork Ruin and the Wolf Den next door are both left with Thief +2, as gloves
under two names. The Wolf Den trades its gloves for the ring of a Weak lair six provinces away, and that lair holds the
gloves.

In the maintainer's words: "A Weak item of another kind comes first. Lairs side by side differ while any Weak item is
left."
