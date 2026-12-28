# R-194: A hero always has a maximum of hit points

- **Decided:** 2026-11-29, a maintainer
- **Status:** Confirmed
- **Source:** Question 178 (2026-11-28): what hit points does a hero have when no maximum is written on him? Answer: neither default: a hero always has a maximum of hit points, enforced by the types; the maintainer's answer of 29 November.
- **Enforced by:** [`a-hero-and-his-grave-always-have-a-maximum-of-hit-points`](../../tests/unit/a-hero-and-his-grave-always-have-a-maximum-of-hit-points.test.ts)

Every hero, and every grave, has a maximum of hit points: the saved game's schema requires one, so the game keeps no
default for a hero without one. A save with a missing maximum, or one of 0, is refused. The engine's hero shapes
require the maximum, so code that builds a hero without one doesn't compile. Example: Sir Aldric of the made-up
Eastmark realm is hired with 15 hit points as his maximum; a rest, a heal and the bots' plans all read 15. Where a
view of the player portal leaves the maximum out on purpose, it stays optional there.

**Note:** The bots and the engine read a hero's maximum as it is written, and a grave copies his. A personal
combat's shapes still allow a hero with none, but the save's check lets none reach a fight, so they stay as they are
(a maintainer's answer of 29 December 2026).

In the maintainer's words: "a hero always has a maximum of hit points", enforced by typing.
