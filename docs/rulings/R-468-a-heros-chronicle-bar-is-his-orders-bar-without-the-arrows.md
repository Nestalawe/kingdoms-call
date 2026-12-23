# R-468: A hero's Chronicle bar is his Orders bar without the arrows

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** PR #1110's batch "the player report and map", item 16: each hero's header bar in the Chronicle should be formatted as his bar in the Orders section. Question 388 (that batch's plan, 20 December 2026): what carries over? (1) the Orders look with the province only; (2) everything but the ▲ ▼ arrows: the province, the land and sea speeds and the Hired badge too; (3) keep the crimson and green, and only move the button. Answer: (2).
- **Enforced by:** [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts)

A hero's header bar in the Chronicle is drawn by the same code as his bar in the Orders section, in the Orders bar's
dark colours: the minimise button, the crown (the king) or the sword (a hero), his name, the Hired badge for a hero
hired during the turn, then on the right 📍 the province he stands in (lit on the map as any province's name), his
speed by land and, when he has one, by sea. The ▲ ▼ arrows that order the Orders column are not on it, as the
Chronicle keeps no order of its own. His name lights his province too
([R-467](R-467-a-heros-name-in-his-chronicle-heading-lights-the-province-he-stands-in.md)). The other bars of the
Chronicle (Dispatches, Realm Events, Intelligence Reports) keep their own colours.

Example: Thornmere's Chronicle opens with "▾ 👑 King Aldric … 📍 Fernholt · Land: 4/turn (March 1)", in the same dark
bar as his block in the Orders column, without its arrows.
