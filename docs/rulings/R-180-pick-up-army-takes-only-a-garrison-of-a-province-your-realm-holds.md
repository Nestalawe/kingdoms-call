# R-180: Pick Up Army takes only a garrison of a province your realm holds

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 48: whose garrison may Pick Up Army take: only one in a province the hero's realm holds, or any garrison where he stands? Answer: option 1, only a garrison of a province his own realm holds.
- **Enforced by:** [`item-and-army-orders-called-directly`](../../tests/unit/item-and-army-orders-called-directly.test.ts) (the turn), [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts) (the form) and [`the-order-forms-forecasts-on-the-orders-handed-them`](../../tests/unit/the-order-forms-forecasts-on-the-orders-handed-them.test.ts) (its forecast)

A hero's Pick Up Army takes the unled (garrison) companies of the province he stands in only when his own realm holds
it, as Leave/Transfer Army lets him garrison troops only in a province his realm holds. The order form lists only
those garrisons, and the rulebook says so. Example: Sir Aldric walks alone into a province Lord Thorn's realm holds,
where three of its companies stand on garrison, and orders Pick Up Army: the turn refuses it, and the form doesn't
offer those companies.

The question was: Sir Aldric orders Pick Up Army where another realm's companies stand on garrison. Option 1: "Pick Up
takes only a garrison of a province his own realm holds; the form lists only those, and the rulebook says so".

In the maintainer's words: "(1)"
