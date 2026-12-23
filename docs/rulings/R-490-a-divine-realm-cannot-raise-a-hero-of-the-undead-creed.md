# R-490: A Divine realm cannot raise a hero of the Undead creed

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Questions 426 and 427 (PR #1117's plan, 21 December 2026): "a Divine hero resurrects an Undead hero": whose creed is read, and may the wanderer such a raising made be hired? Answer: the maintainer replaced both: a Divine realm cannot raise any hero of the Undead creed.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`the-raising-realms-creed-decides-whether-and-as-what-a-fallen-hero-rises`](../../tests/unit/the-raising-realms-creed-decides-whether-and-as-what-a-fallen-hero-rises.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

A hero serving a Divine realm cannot raise a fallen hero whose own creed is Undead, of any realm, his own realm's
too. The spell is refused with its own line, and the body stays where it lies. No wanderer is made. The Resurrect list
greys such a body out with the reason, the Fallen Heroes card says the realm's Resurrect cannot raise him, and the
Divine computer realms leave him. It is the hiring gulf read for raising: no Undead hero serves a Divine crown for hire,
and none can be raised into its service. An Undead realm raises a Divine hero as Undead
([R-489](R-489-a-hero-of-an-undead-realm-raises-the-fallen-as-undead.md)), so the bar falls on Divine realms alone.

Example: Mordric, an Undead hero, lies at Varn's Ford. Brother Kell of a Divine realm casts Resurrect on him; the
spirit does not answer, and the spell is not worked.

In the maintainer's words: "change the divine ruling of item 8 to be that divine realms are unable to resurrect any
undead creed heroes instead. This makes more sense as they cannot hire them anyway."
