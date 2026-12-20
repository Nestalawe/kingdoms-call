# R-480: Invisibility may be cast on a hero of your realm or an ally's in your province; an item hides its wearer only

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 406: the Ring of Vanishing and the Hood of No-Face cast Invisibility; may they name another hero too? Answer: option 2, no: they still work on the wearer only. The owner's item: "invisibility should be able to be cast on another hero in the same province (of the same realm or an allied realm)".
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`spells-the-order-form-offers-and-where-their-marks-must-stand`](../../tests/unit/spells-the-order-form-offers-and-where-their-marks-must-stand.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts), [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts), [`the-player-portals-copies-agree-with-the-engine`](../../tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts)

The Invisibility action spell names its mark: the caster himself, or another hero of his realm or of an allied realm
who stands in his province (his companions, R-268). An order that names no one hides the caster, as an older order
does. The spell then works on the hero named as it works on a caster: 80% to hold, and while that hero leads armies it
waits (R-158). A mark who has left the province, is already hidden from the caster (R-119) or is held captive is refused
before the roll, and costs no casting slot. A rival realm's hero or a wanderer is refused after the roll: it hides no
one. A cast on an ally's hero is a friend's spell: a Vanish or a Veil on him never turns it aside. When the mark is an
ally's hero, his realm is told who hid him. The Ring of Vanishing and the Hood of No-Face (Use Item) still hide their
wearer only, whatever hero the order names; their order form names no one.

Example: Lady Ysolde, an illusionist, stands in Fernmoor with her king and with Sir Bram of the allied realm of Highmoor.
She may hide herself, her king or Sir Bram; Highmoor reads that she hid Sir Bram. Her Hood of No-Face hides only her.

In the maintainer's words: "406: 2"
