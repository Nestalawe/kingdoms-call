# R-542: A crusading Divine realm's heroes have 10 points more to catch their quarry, and fight at Melee +1 in holy wrath

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** The updates of 28 December 2026: the Hounds of God's bonus becomes only +1 Melee and only +10% chance to catch. Holy wrath, which holds the Melee bonus, also makes each blow 25% harder: does that stay? Answer: Holy wrath gives +1 Melee, and keeps the 25% extra harm.
- **Enforced by:** [`the-hounds-of-god-a-divine-realms-hero-catches-a-hero-of-the-realm-it-crusades-against-more-often`](../../tests/unit/the-hounds-of-god-a-divine-realms-hero-catches-a-hero-of-the-realm-it-crusades-against-more-often.test.ts), [`holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-higher-melee-and-harder-blows`](../../tests/unit/holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-higher-melee-and-harder-blows.test.ts), [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts), [`war-orders-in-a-whole-turn`](../../tests/scenario/war-orders-in-a-whole-turn.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

While a Divine realm crusades against a realm it is at war with, every hero serving it
([R-299](R-299-a-divine-hero-for-the-crusades-abilities-is-every-hero-serving-the-divine-realm.md)) has two bonuses
against the heroes of that realm:
1. **The Hounds of God.** When he chases or Encounters one, he adds 10 percentage points to his chance to catch him:
   80%, +5% per level of his Spy, −5% per level of the quarry's, between 5% and 100%
   ([R-204](R-204-catching-a-quarry-starts-at-70-percent.md)). The Hounds overrule nothing else: a quarry who Vanished
   leaves them no trail, and neither does one whose Invisibility, Veil or cloak hides him.
2. **Holy wrath.** In every fight between the two
   ([R-301](R-301-holy-wrath-counts-in-every-fight-between-two-heroes.md)) he fights at his Melee as he would without
   it, plus 1, up to 9, a hero trained past 5 too: an exception to
   [R-261](R-261-a-skill-that-counts-levels-higher-counts-as-an-items-bonus-does.md), by which such a bonus adds as an
   item's does, and so adds nothing past 5. His melee blows do 25% more harm, as before
   ([R-302](R-302-holy-wraths-more-harm-is-each-melee-blows-rounded-up-before-the-half-cap.md)).

Example: Brother Cael (Spy 1) hunts a Hollow Crown spy (Spy 5) for the crusade: 60% a phase, where another realm's
hunter would have 50%. Sir Bren, trained to Melee 7, meets a hero of the Hollow Crown: he fights at 8.

It supersedes [R-433](R-433-holy-wraths-melee-plus-2-is-always-2-higher-up-to-9.md) (Melee +2) and
[R-540](R-540-the-hounds-of-god-give-a-crusading-divine-realms-hero-25-points-more-to-catch-his-quarry.md) (25 points).

In the maintainers' words: "Holy Wrath +1 melee, keep the 25% extra harm"
