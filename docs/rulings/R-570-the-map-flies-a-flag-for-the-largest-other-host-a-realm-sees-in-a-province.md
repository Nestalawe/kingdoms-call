# R-570: The map flies a flag for the largest other host a realm sees in a province

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates of 30 December 2026, item 11, and the answers given with the go for their plan: a chieftain's flag is grey; the player's own flag always shows, plus at most one other, the largest other host's. Three questions on the pull request, the same day: does an unmet realm's flag keep its colour (yes); are the hosts of one realm's heroes added (yes); does a wandering hero who leads units have a flag (yes, a chieftain's grey).
- **Enforced by:** [`a-province-of-the-map-flies-your-flag-and-the-largest-other-hosts-by-the-sizes-you-see`](../../tests/unit/a-province-of-the-map-flies-your-flag-and-the-largest-other-hosts-by-the-sizes-you-see.test.ts), [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts)

A province of a realm's map flies the realm's own flag wherever a hero of its own leads units, and at most one other:
that of the largest other host its report shows there. A fleet at sea counts as an army.

- **Whose:** another realm's heroes leading units, a local chieftain leading his, or a wandering hero
  leading his.
- **Sight:** the flag follows sight exactly: it is drawn from the heroes the map already shows there, so it tells
  nothing new ([R-259](R-259-another-realms-hero-leading-armies-next-to-your-land-is-seen-with-his-hosts-rough-size.md),
  [R-477](R-477-a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size.md)).
- **Colour:** the realm's, as its hero's marker has it, met or not. A chieftain's or a wandering hero's is
  grey, as he serves no realm.
- **The largest:** by the rough size the realm sees, never the true number
  ([R-507](R-507-a-rival-host-in-a-realms-own-land-is-known-only-roughly.md)). Of two alike, the realm in the earlier
  seat flies its flag, and a hero of no realm comes last. The hosts of one realm's heroes are
  added, each reckoned at the middle of its rough size, as the computer realms reckon a host (R-507).

Example: Lord Kestrel of Grimholt leads a sizeable host into Fernmoor, where Lady Orla of Vesk leads a modest band and
your own king stands with six companies. Your map flies your flag there and Grimholt's beside it.

In the maintainer's words: "if a player can see another realms hero leading units in a province (or a local chieftain
leading units) then they should be able to see a flag (of that realms colour) to represent that hero and army, just like
they see flags of where their own armies are"; and "only the realm with the largest army needs to be represented by a
flag"; and, of a wandering hero, "yes give him a flag the same colour as local chieftains"
