# R-255: In a game of three realms or fewer, war is declared and never ended

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 12: in two- and three-realm games, which diplomacy remains, given that realms start neutral and neutral realms cannot fight? Answer: option 2, "Declare war" only, no peace and no alliance; computer realms count; a game that shrinks keeps its count; Safe Start still protects; only new games; the maintainer's answers of 7 December.
- **Enforced by:** [`a-game-begun-with-three-realms-or-fewer-may-only-declare-war`](../../tests/unit/a-game-begun-with-three-realms-or-fewer-may-only-declare-war.test.ts), [`the-player-portals-order-form-in-a-war-only-game-offers-only-declare-war`](../../tests/page/the-player-portals-order-form-in-a-war-only-game-offers-only-declare-war.test.ts)

In a game begun with three realms or fewer (computer realms counted), a realm may declare war on a realm it has met,
and nothing else: no peace and no alliance. A pair at war stays at war. The order form offers "Declare war" against
each realm met and not yet at war, beside the Reckoning and Concede; it has no "Diplomacy — declarations this turn"
section. The turn refuses any other declaration in such a game, whoever sends it (a computer realm, an old draft).
A game begun with four realms or more keeps its diplomacy, however many realms remain in it. Safe Start still
refuses every declaration during its protected turns. Games already running when this is built keep their
diplomacy. Example: in a three-realm game, Fernholt declares war on Duskmarch; neither can ever propose peace.
