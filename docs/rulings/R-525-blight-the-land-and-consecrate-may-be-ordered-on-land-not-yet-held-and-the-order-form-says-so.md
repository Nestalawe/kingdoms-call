# R-525: Blight the Land and Consecrate may be ordered on land not yet held, and the order form says so

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 7: may Blight the Land be ordered against a province the realm does not yet own? Answer: yes; the turn already checks who holds the province when the order resolves, so only the order form's warning changes, and Consecrate's with it.
- **Enforced by:** [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts)

A hero may be given Blight the Land or Consecrate for a province his realm does not hold when the orders are written:
a province he marches into and takes in an earlier phase, say. The turn checks who holds the province only when the
order resolves ([R-338](R-338-any-hero-of-an-undead-realm-the-king-too-may-blight-the-land.md),
[R-131](R-131-the-creed-orders-notes-follow-the-turn.md)). If his realm holds it then, the order goes ahead. If not, the order
is refused and no gold is spent.

The order form no longer warns that the province "is not yours this phase". It says: "Ashmere is not yours yet. If
your realm holds it when this order resolves, it is blighted for good, for 3g; if not, the order is refused and no
gold is spent." Consecrate's field says the same with its own price. A reason that would refuse the order whoever
held the province (a capital, land blighted already, an empty treasury, ground beside neither the capital nor holy
ground) is still shown as a warning.

Example: Captain Vesk of Grimholt (Undead) is ordered to march into Varn's Ford in phase 1 and to blight it in phase
2. The form shows the note above, not a warning. He takes Varn's Ford, and in phase 2 it is blighted for 3g. Had the
battle been lost, the phase 2 order would have been refused, and the 3g kept.
