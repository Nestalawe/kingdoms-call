# R-048: A hero being hired is unknown until he joins

- **Decided:** 2026-09-24, a maintainer
- **Status:** Confirmed
- **Source:** DEV_LOG v2026.09.24-1319 §140 (item 8), v2026.09.24-1424 §143 (item 1), v2026.09.24-1453
- **Enforced by:** [`titles-at-the-turns-end-called-directly`](../../tests/unit/titles-at-the-turns-end-called-directly.test.ts)

A wandering hero's skill levels are not shown until he has joined (only his fame is). On the order card for a hero being hired, every order is offered without level-based odds, and the mastery orders (levels 7 and 9) are not offered at all. From the turn after he joins he is an ordinary character. A Spy on the hero still reads his skills, items and army before he joins (R-111).

A wandering hero charmed into service is treated the same in the turn of the charm: [R-181](R-181-a-wandering-hero-charmed-into-service-gives-no-mastery-orders-in-the-turn-of-the-charm.md).

**Note:** 21 December 2026, in PR #1101's batch "What a realm sees": the Archmage's line leaves out every hero who serves no
realm, the option the maintainer chose of three on 21 December 2026. It names the strongest mage of each school among
the realms its holder has met, outside its own, so a wandering mage's level is never given.
