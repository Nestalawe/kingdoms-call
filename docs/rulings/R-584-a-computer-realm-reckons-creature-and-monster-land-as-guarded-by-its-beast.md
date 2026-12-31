# R-584: A computer realm reckons Creature and Monster land as guarded by its beast

- **Decided:** 2026-12-31, a maintainer
- **Status:** Confirmed
- **Source:** Batch 2026-12-31, question 2: should the map show the guard of Creature and Monster land, or should the computer realms guess it? Answer: leave the map; the computer realms know what a player knows of such land.
- **Enforced by:** [`a-computer-realm-reckons-the-guard-of-creature-and-monster-land-by-the-beast-its-map-shows`](../../tests/unit/a-computer-realm-reckons-the-guard-of-creature-and-monster-land-by-the-beast-its-map-shows.test.ts)

A player knows that Creature and Monster land, and a sea of beasts, start with defenders garrisoned in them
([R-521](R-521-seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain.md)), though the map shows
none. A computer realm knows it too. Where it can't see the defenders of such land no realm holds
([R-043](R-043-bots-know-what-a-player-knows.md)), it reckons each as a company of the beast its map shows there (the
land's race and the one unit it raises), of average quality, defending on that land with no commander. It counts as
many as its report gives where a hero of its own has been, else the middle of the band the land's wealth deals. A
people's land stays at the average unit. The map is unchanged.

Example: Grimfen, a jungle of Cave Trolls, lies beside a made-up computer realm, Duskmarch. Duskmarch's king has four
companies of Swordsmen. He once marched in, taking three unseen defenders for three average companies, and lost. Now
he reckons three companies of Cave Trolls, and waits until his host can beat them.

**Note:** One weight sets how far the beast counts (`theShareOfItsBeastsStrengthADefenderOfWildLandItCantSeeIsReckonedAt`,
1: wholly). Before it, two in three of the computer realms' lost attacks were fought below 0.8 to 1, most of them on
such land.

In the maintainer's words: "units garrisoned in provinces are not automatically seen, and human players know that creature and monster provinces start with defending units garrisoned in them. bot players should know this as well"
