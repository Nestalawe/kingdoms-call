# R-245: The Recruit Armies list shows each unit's move in your realm

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 1: which move should the Recruit Armies order's list of units show, the roster's base speed or that speed with the realm's move discoveries? Answer: option 2, with the realm's discoveries; the maintainer's answer of 7 December.
- **Enforced by:** [`the-order-forms-recruit-list-gives-each-units-move-in-the-realm`](../../tests/unit/the-order-forms-recruit-list-gives-each-units-move-in-the-realm.test.ts), [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts)

Each unit the Recruit Armies order offers shows its move beside its cost: the roster's base speed plus what the
realm's move discoveries add to it (Road Network and the race or class discoveries), the pace the unit marches at
with no hero leading it. A hero's March bonus is not counted: the unit may muster to another hero or to the garrison.
Flyers are marked "(air)" and fleets and sea beasts "(sea)". A mercenary's line shows its move too. Example: a realm
holding Road Network recruits Spearmen; the line reads "1× Spearmen (2g, move 3)".
