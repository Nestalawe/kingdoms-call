# R-563: An Undead computer realm makes for the nearest barrow first

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's strategy for the Undead computer realms (30 December 2026): what do they go for? Answer: the closest barrow as soon as they can, then every other they find.
- **Enforced by:** [`a-computer-undead-realms-host-makes-for-the-nearest-barrow-it-knows-of-and-its-scout-explores-its-own-land-for-one`](../../tests/unit/a-computer-undead-realms-host-makes-for-the-nearest-barrow-it-knows-of-and-its-scout-explores-its-own-land-for-one.test.ts)

A host of a computer Undead realm that can win a province where its realm knows of a barrow goes there before richer land,
the nearest first. With none in its reach this turn, it goes for land that brings it nearer to one. Every barrow it finds
after that draws it in the same way. It attacks no more boldly than before: it must expect to win.

The realm uses only the barrows on its own map: the one near its capital, known from the start ([R-334](R-334-the-barrow-near-the-undead-capital-lies-one-or-two-hexes-from-it.md)), and those its
heroes have found ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)). So its scouts also explore the realm's own unexplored land, where an unfound barrow would
give it nothing.

Example: King Morth knows of a barrow in Fenwick, taxed 3, and could also take Ashmere, taxed 9. He takes Fenwick.

In the maintainer's words: "their overarching strategy is to find the closest barrow asap and capture the province it is in so they can raise the maximum skeletal armies from it each turn, and then do the same for every other barrow they find."
