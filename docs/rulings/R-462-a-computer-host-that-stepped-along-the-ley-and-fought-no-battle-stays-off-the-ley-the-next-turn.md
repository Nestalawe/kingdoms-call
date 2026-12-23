# R-462: A computer host that stepped along the ley and fought no battle stays off the ley the next turn

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** The plan of PR #1109's batch "the computer realms' weaknesses" (20 December 2026), question 5: how does a Pagan host that steps along the ley to a fight it then declines stop stepping again? (a) a host that stepped last turn and didn't fight stays off the ley this turn, remembered on its realm's record of the turn; (b) the realm scouts the far land first. Answer: (a), as recommended.
- **Enforced by:** [`a-computer-pagan-host-that-stepped-along-the-ley-and-fought-no-battle-stays-off-the-ley-the-next-turn`](../../tests/unit/a-computer-pagan-host-that-stepped-along-the-ley-and-fought-no-battle-stays-off-the-ley-the-next-turn.test.ts), [`the-rite-of-the-ley-steps-a-hero-and-his-host-to-another-usable-ritual-site-and-arrives-as-a-march`](../../tests/unit/the-rite-of-the-ley-steps-a-hero-and-his-host-to-another-usable-ritual-site-and-arrives-as-a-march.test.ts)

A computer realm's hero who stepped along the ley in the turn just played, and led no battle in it, gives no Rite of the
Ley this turn, home or anywhere: from afar its view showed a fight beside the far site, and once there it found none to
win. A hero who stepped and fought, or who never stepped, steps as
[R-425](R-425-a-pagan-computer-realm-calls-the-mist-and-steps-the-ley-only-for-a-fight.md) says. The realm knows it from its
own report, kept on its record of the turn just played (the steps its heroes took, beside the battles they led). What
the rite does is unchanged ([R-380](R-380-the-ley-steps-from-a-usable-site-to-any-other-usable-site-whoever-holds-it.md)).

Example: Huntsman Odo's ten companies step from the Grey Ring to Elder Howe, where Brackmoor's garrison proves too strong,
and he declines. Next turn he marches on from Elder Howe, or holds; he does not step again.

In the maintainer's words: "Go as recommended"
