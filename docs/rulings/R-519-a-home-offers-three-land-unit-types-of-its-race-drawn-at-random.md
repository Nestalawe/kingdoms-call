# R-519: A home offers three land unit types of its race, drawn at random

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The owner's batch of 26 December 2026, item 1: how many unit types does a home province offer, and what of ordinary provinces, running games and the king's first companies? Answers: a home offers three types drawn at random from its race's whole list, plus its garrison, plus its fleet as today; ordinary provinces stay as built (two or three); homes in running games stay as they are; the king's two companies are drawn from his home's three.
- **Enforced by:** [`a-home-offers-three-land-unit-types-of-its-race-its-garrison-and-on-a-coast-its-fleet`](../../tests/unit/a-home-offers-three-land-unit-types-of-its-race-its-garrison-and-on-a-coast-its-fleet.test.ts), [`the-gm-and-player-pages-type-druid-strike-and-home-roster-rules-answer-as-the-rosters-decide`](../../tests/page/the-gm-and-player-pages-type-druid-strike-and-home-roster-rules-answer-as-the-rosters-decide.test.ts)

A new world's home province offers three land unit types of its king's race, drawn at random from every land unit of
that race, whatever the home's terrain. It also offers the race's garrison and, on a coast (or for a king with Naval),
the race's fleet, as before. The king's two starting companies of his race are of two of his home's three types, so he
never starts with a unit his home can't raise. An ordinary province of a people still offers two or three types that
suit its terrain.

A running game keeps its worlds: a home keeps the types it holds, the whole list in a world made before this ruling.
The turn's start no longer adds a missing land type to a home, so a unit added to the game later reaches only worlds
made afterwards. This replaces [R-094](R-094-new-units-in-running-games.md). A coastal home with no fleet is still
given its race's.

Example: a new Elven home on a plain offers Forest Wardens, Stag Riders and Shadow Archers, the Elven Garrison and,
beside the sea, Elven Galleys; its king leads a company of Forest Wardens and one of Stag Riders.

In the maintainer's words: "make home provinces and humanoid provinces have only a max of three unit types, plus
garrisons and fleets. These three unit types should be randomly chosen from those available to the race of the home
province"
