# R-489: A hero of an Undead realm raises the fallen as Undead

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 425 (PR #1117's plan, 21 December 2026): which caster makes the risen hero Undead? Answer: option 1, any hero serving an Undead realm, whatever his own creed. Question 428 (PR #1117's plan, 21 December 2026): a Divine soul an Undead realm holds bound: may that realm raise it? Answer: option 1, no; R-345 stands.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`the-raising-realms-creed-decides-whether-and-as-what-a-fallen-hero-rises`](../../tests/unit/the-raising-realms-creed-decides-whether-and-as-what-a-fallen-hero-rises.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

A fallen hero raised by Resurrect cast by any hero serving an Undead realm (the realm's alignment, as
[R-260](R-260-a-good-hero-is-every-hero-serving-a-good-realm.md) reads a creed) rises Undead: his own creed becomes
Undead, even if he was Divine. He is undead in personal combat from then on
([R-322](R-322-the-risen-dead-follow-only-the-undead-and-an-undead-hero-is-undead-in-personal-combat.md)). A hero raised
from another realm, or from none, has the creed part of his wage worked out for his new creed
([R-486](R-486-a-realm-that-slew-a-hero-pays-him-double-while-he-serves-it.md)); one of the Undead realm's own fallen
keeps the creed part he had, as a realm's own fallen always do
([R-427](R-427-a-hero-keeps-the-alignment-part-of-his-wage-however-he-joined.md)). A caster of any other realm
leaves the risen hero's creed as it was. The spell's line, the Resurrect list and the Fallen Heroes card say when a
hero would rise Undead.

A soul an Undead realm holds bound still can't be raised, by the realm that binds it either
([R-345](R-345-a-bound-soul-blocks-divine-grace-and-every-realms-raising-of-the-dead.md)). So the change of creed
reaches Divine heroes who fell in other ways: to a lair's guardian, a neutral guard, or another realm's hero.

Example: Sir Aldo, a Divine hero of Esterhold, falls to a lair's guardian. Brother Kell of Grimholt, an Undead realm,
raises him: Sir Aldo rises Undead and serves Grimholt.

In the maintainer's words: "Go as recommended"
