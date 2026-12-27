# R-541: A lingering harm first bites at the end of the round after it lands

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 28 December 2026, item 6: lingering damage, such as a guardian's draining power, should start in the round after it lands. When in that round? Answer: as recommended, at its end, so the fighter always acts first; its damage and its number of bites stay the same.
- **Enforced by:** [`a-lingering-harm-first-bites-at-the-end-of-the-round-after-it-lands`](../../tests/unit/a-lingering-harm-first-bites-at-the-end-of-the-round-after-it-lands.test.ts)

In a personal combat, every harm that lingers (a guardian's festering or draining power, a Fireball's burn, an impaling
arrow's bleed, a combat item's fire or poison) bites as a round ends, first at the end of the round after the one it
lands in. The fighter who bears it always acts once before it first bites. How hard it bites and how many times stay as
they were, at most three.

- The same harm laid again while it lasts starts its rounds again, after that round's bite.
- It bites only while both fighters still stand and neither has left the fight.
- An item that sloughs off lingering harms does so as a round starts, so before a bite.

Example: in round 1 a Blood Leech Cluster's Sanguine Drain festers on Captain Orrin, 2 damage a round for two rounds. He
fights on through round 2 and loses 2 HP as it ends, then 2 more as round 3 ends.
