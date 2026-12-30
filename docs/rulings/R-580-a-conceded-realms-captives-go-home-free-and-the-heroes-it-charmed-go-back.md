# R-580: A conceded realm's captives go home free, and the heroes it charmed go back

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 2: what becomes of the heroes a realm holds for ransom when it concedes? Answer: they go back to their own realm, with no ransom, whatever the alignment of the realm that holds them.
- **Enforced by:** [`a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody`](../../tests/unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts)

When a realm leaves the world ([R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)), every hero it holds captive goes home free, to where a ransomed hero goes
([R-408](R-408-a-ransomed-hero-whose-realm-lost-its-home-province-goes-to-its-province-nearest-it.md)). If his own realm holds no land, he becomes a wandering
hero where he stands. Only Neutral realms take captives, but the rule asks nothing of the captor's alignment.

A ransom his realm sent that same turn isn't paid.

Another realm's hero it has charmed goes back to his own realm at once.

Example: Hollowmere (Neutral) holds Sir Bren of Thornwick for 14g, and concedes. Bren stands in Thornwick's capital before
Spring, and Thornwick keeps its gold.

In the maintainer's words: "If a Neutral alignment realm is holding any heroes ransom when they concede, then those heroes
should be returned to their original owner without having to pay any ransom."
