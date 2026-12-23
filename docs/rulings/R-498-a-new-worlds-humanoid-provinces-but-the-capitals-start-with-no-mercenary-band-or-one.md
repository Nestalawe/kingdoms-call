# R-498: A new world's humanoid provinces, but the capitals, start with no mercenary band or one

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Questions 435, 436 and 437 (PR #1120's plan, 21 December 2026): what quality are the bands a world starts with, which provinces may start with one, and may a band be a fleet? Answer: 1, 1 and 1: Average; every humanoid province but the capitals; no fleets, and no garrisons.
- **Enforced by:** [`every-humanoid-province-but-the-capitals-is-made-with-no-mercenary-band-or-one-average-band-of-its-own`](../../tests/unit/every-humanoid-province-but-the-capitals-is-made-with-no-mercenary-band-or-one-average-band-of-its-own.test.ts)

When a world is made, every humanoid province but the capitals (every realm's home province) holds no mercenary band
or one, at even odds, by the world's dice. A band is an Average company of a kind drawn by lot from the land kinds the
province recruits: never a garrison kind and never a fleet. It is of the province's race, stands in the province, and
any realm may hire it there.
Builder's readings: new worlds only (a running game gains none); every world, whatever the realms' creeds;
"humanoid" is read as the graves read it (R-350): a land province of a people, not the wild's; the bands are seeded
after the graves, in the provinces' order.
Example: Fernwick, a free Human town recruiting Men-at-Arms and Longbowmen, begins the game with an Average band of
Longbowmen for hire; Ashvale beside it with none; no realm finds a band in its own capital.

In the maintainer's words: "Go as recommended"
