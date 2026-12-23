# R-008: One rite per ritual site per turn

- **Decided:** 2026-09-19, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn`](../../tests/unit/the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn.test.ts)

Perform Rite can be done once per province per turn, by anyone. A rite that fails before it takes place (unaffordable Wild Hunt, too few units) does not use up the site for the turn.

Since B-09j ([R-366](R-366-the-pagan-rites-are-one-order-perform-rite-and-one-rite-a-province-a-turn-covers-them-all.md)), the one rite covers every rite of Perform Rite, the Rite of Awakening included.
