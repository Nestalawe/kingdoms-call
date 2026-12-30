# R-551: An Evil realm sees another's Terror only where it sees the province, in skulls of that realm's colour

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** The builder's reading in R-531, put to a maintainer on 28 December 2026: does an Evil realm see every other Evil realm's Terror? Answer: only in the provinces it could normally see; with a skull for each stack, in the colour of the realm whose Terror it is. Asked then: does it always see its own Terror (yes), and what colour is an unmet realm's (red)?
- **Enforced by:** [`an-evil-realms-report-reads-the-terror-gripping-each-province`](../../tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts), [`a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades`](../../tests/unit/a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades.test.ts), [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts)

**Who sees it.** An Evil realm sees another Evil realm's Terror only on a province it can see now: its own, one next to
its own, one where a hero of its realm stands, one it has spied out this turn or next to that, or one where it watches
a hero by Clairvoyance. It always sees its own Terror, however far away: its heroes laid it, and it collects the
tribute. A realm that is not Evil sees the Terror on the provinces it holds, as before.

**What the map shows.** One small skull for each stack, one to three in a row, in place of one skull and a number. The
skulls take the colour of the realm whose Terror it is. The Terror of a realm the viewer has not met has red skulls,
since its colour could tell which realm it is
([R-046](R-046-unmet-realms-are-nameless.md)). No skull covers another icon of the hex.

The computer realms plan from what their realm sees, so this holds for them too.

This changes [R-102](R-102-terror.md) and
[R-531](R-531-a-realm-sees-the-terror-on-the-provinces-it-holds-and-whose-it-is-once-met.md), by which an Evil realm saw every province's Terror.

**Note:** since [R-572](R-572-only-the-realm-whose-terror-it-is-knows-when-it-fades.md) (30 December 2026) an Evil realm is told when a stack fades only for its own
Terror, not for another realm's that it sees.

Example: Vesk's Terror lies on Brackmoor, next to Grimholt's land, and on the far coast. Both realms are Evil, and have
met. Grimholt's map shows two skulls in Vesk's colour on Brackmoor, and nothing on the coast.

In the maintainer's words: "yes evil realms should see other evil realms terror stacks, but only in provinces they would normally be able to see (i.e. their own provinces, provinces adjacent to their own provinces, provinces their heroes are in etc)"; "make the terror skull icons the colour of the evil realm whose terror it is"; and "show, one, two or three red skulls in a row, depending on the number of stacks of terror"
