# R-579: A realm that conceded leaves the world once, and in a running game at its next turn

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 8: which concessions does it cover, and what of realms that conceded before it? Answer: a player's, a realm the GM removes and a computer realm that concedes; realms already conceded in running games change too, on their next turn.
- **Enforced by:** [`a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody`](../../tests/unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts), [`a-realm-that-concedes-leaves-the-world-before-any-hero-moves`](../../tests/scenario/a-realm-that-concedes-leaves-the-world-before-any-hero-moves.test.ts)

A realm leaves the world ([R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)) however it conceded: with its player's orders, removed by the GM, or a computer
realm with no province left. A realm that conceded before this rule, in a running game, leaves at the start of the game's
next turn. It happens once for each realm.

Realms that leave in the same turn leave together. Neither fights on for the other's land, and a
hero of one held captive by the other becomes a wandering hero.

Example: Thornwick conceded on turn 12 and has only defended since. As turn 20 runs, its six provinces turn neutral and its
heroes leave its service. Turn 21 changes nothing more of it.

**Note:** a maintainer confirmed on 30 December 2026 the reading on realms that leave in the same turn.
