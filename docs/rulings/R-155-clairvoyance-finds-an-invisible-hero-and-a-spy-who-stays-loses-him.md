# R-155: Clairvoyance finds an invisible hero, and a spy who stays doesn't see what he does once he has vanished

- **Decided:** 2026-11-02, a maintainer
- **Status:** Confirmed
- **Source:** Question 29: three edges of Invisibility that R-119 left open: does Clairvoyance find him, how is his host seen and fought, and does a spy who stays see what he does once he has vanished? Answer: option 1, Clairvoyance finds him and the spy who stays doesn't see him, "but also, invisibility should have no effect on a hero leading armies" (R-158).
- **Enforced by:** [`phase-stages-called-directly`](../../tests/unit/phase-stages-called-directly.test.ts), [`realm-reports`](../../tests/unit/realm-reports.test.ts), [`the-gate-gives-each-realm-the-lines-it-reads-and-how-each-reaches-it`](../../tests/unit/the-gate-gives-each-realm-the-lines-it-reads-and-how-each-reaches-it.test.ts)

Two edges of Invisibility ([R-119](R-119-invisibility-hides-him-from-enemy-orders.md)):
- **Clairvoyance finds him.** It is the one answer to Invisibility ([R-110](R-110-heroes-sharing-a-province.md)): a
  Clairvoyance cast at a hero after he turned invisible lands.
- **A spy who stays doesn't see him.** A realm's spy who stays in a province doesn't see what an invisible hero does
  there after he vanished ([R-118](R-118-a-spy-who-stays-sees-deeds-not-news.md)). Example: Sigrun's spy looked over
  Wendmeadow in Spring and stays; Wystan, invisible, casts Curse there in Summer: her Spy Activity doesn't show it.

A hero who leads armies is seen and fought as if he had no spell: [R-158](R-158-invisibility-waits-while-a-hero-leads-armies.md).

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees". The maintainer's answer of 21 December 2026: the spy
loses him from the phase after he vanishes. Example: Wystan turns invisible in Spring; a Curse he casts later that
Spring still shows in Sigrun's Spy Activity, and nothing he does from Summer on does.

The question was: three edges R-119 left open. Option 1: "Clairvoyance finds him, his host is seen and fought as now,
and the spy who stays doesn't see what he does after he vanished".

In the maintainer's words: (1), "but also, invisibility should have no effect on a hero leading armies"
