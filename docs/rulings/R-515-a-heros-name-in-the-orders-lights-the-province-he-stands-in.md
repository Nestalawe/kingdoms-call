# R-515: A hero's name in the Orders lights the province he stands in

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), item 9: in the orders section of the turn report, the province a hero is in should flash when you hover over his name, as it now does in the Chronicle. The plan's question: hover only, or a click or tap too, and on which cards? Answer: hover lights it and a click or a tap locates it, as in the Chronicle ([R-467](R-467-a-heros-name-in-his-chronicle-heading-lights-the-province-he-stands-in.md)); the cards of a hero to be raised, charmed or hired too.
- **Enforced by:** [`the-player-portals-pre-order-cards-and-heir-fields-on-the-values-handed-them`](../../tests/page/the-player-portals-pre-order-cards-and-heir-fields-on-the-values-handed-them.test.ts)

A hero's name in the heading of his block of the Orders works as it does in the Chronicle (R-467): hovering it lights
the hex of the province he stands in, and a click or a tap brings the map into view with that hex lit (on a phone, the
Map tab). The cards the order form adds for a hero not yet the realm's do the same: a hero to be raised lights where
he fell (or where his caster stands, when the report doesn't name it), a wanderer to be charmed where he was seen, and
a hero to be hired where he waits. A hero whose province the report doesn't name shows his name alone.

Example: in Thornmere's Orders, hovering "Sir Calder" lights Redford, where he stands; tapping it on a phone opens the
map on Redford.

In the maintainer's words: "in the orders section of the turn report, the province they are in should flash when you
hover over their name like it now does in the Chronicle section of the player report"
