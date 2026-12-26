# R-520: No home offers a flying unit, and no king starts with one

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The owner's batch of 26 December 2026, item 2: flying units should be rarer; what changes for ordinary provinces and for homes? Answers: ordinary provinces stay exactly as they are (half of their flyer offers already give way to another unit); only homes lose their flyers; a king's two companies are never flyers.
- **Enforced by:** [`no-home-offers-a-flying-unit-and-no-king-starts-with-one`](../../tests/unit/no-home-offers-a-flying-unit-and-no-king-starts-with-one.test.ts)

A new world's home province never offers its race's flying unit (Noble Griffons, Eagle Riders, Gnomish Gyrocopters,
Wyvern Riders): its three land types ([R-519](R-519-a-home-offers-three-land-unit-types-of-its-race-drawn-at-random.md))
are drawn from the race's other land units. So no king starts with a company of flyers. An ordinary province of a
people offers a flyer as before: where its ground has one, and half the time another unit of the same ground takes its
place. A running game keeps its worlds, so a home there keeps the flyer it offers.

Example: a new Orcish home offers three of Warg Riders, Orc Berserkers, Goblin Horde and Black Arrows; to raise Wyvern
Riders its king must take a desert, forest, jungle or mountain province of his people that offers them.

In the maintainer's words: "make humanoid flying units half as less likely to be available than other unit types in
humanoid provinces, and never available to recruit in home provinces - I want less flyer units in the game"
