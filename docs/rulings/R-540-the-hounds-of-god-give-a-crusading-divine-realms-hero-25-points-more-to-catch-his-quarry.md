# R-540: The Hounds of God give a crusading Divine realm's hero 25 points more to catch his quarry

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 28 December 2026, item 3: instead of finding their target every time, heroes of Divine realms have a 25% bonus to their chance to find it. Against whom, and does Vanish hide a quarry from them again? Answer: as recommended, only against heroes of a realm theirs crusades against, and yes.
- **Enforced by:** [`the-hounds-of-god-a-divine-realms-hero-catches-a-hero-of-the-realm-it-crusades-against-25-points-more-often`](../../tests/unit/the-hounds-of-god-a-divine-realms-hero-catches-a-hero-of-the-realm-it-crusades-against-25-points-more-often.test.ts), [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts), [`war-orders-in-a-whole-turn`](../../tests/scenario/war-orders-in-a-whole-turn.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

While a Divine realm crusades against a realm it is at war with, every hero serving it ([R-299](R-299-a-divine-hero-for-the-crusades-abilities-is-every-hero-serving-the-divine-realm.md))
who chases or Encounters a hero of that realm adds 25 percentage points to his chance to catch him: 95%, +5% per level
of his Spy, −5% per level of the quarry's, between 5% and 100% ([R-204](R-204-catching-a-quarry-starts-at-70-percent.md)). The catch can
fail. The Hounds overrule nothing else: a quarry who Vanished leaves them no trail, and neither does one whose
Invisibility, Veil or cloak hides him.

Example: Brother Cael (Spy 1) hunts a Hollow Crown spy (Spy 5) for the crusade: 75% a phase, where another realm's
hunter would have 50%. If the spy Vanishes that turn, Cael finds no trail.

It supersedes [R-300](R-300-the-hounds-of-god-overrule-only-the-catch-roll-and-the-quarrys-vanish.md) and [R-434](R-434-a-quarry-the-hounds-of-god-catch-after-his-vanish-can-die-in-that-fight.md).
