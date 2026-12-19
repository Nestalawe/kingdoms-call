# R-448: A wanderer's slip past a realm's watch is not kept for its computer realm

- **Decided:** 2026-12-04, a maintainer (first on 2026-11-30; recorded as a ruling on 2026-12-21)
- **Status:** Confirmed
- **Source:** The maintainer's answers of 30 November and 4 December 2026, recorded until now only in two backlog rows:
  both left the bots' read as it is. On 21 December 2026 the maintainer chose to record them as this ruling and close
  the two rows.
- **Enforced by:** [`a-computer-realm-plans-from-a-copy-of-the-world-kept-before-the-turns-start-acts`](../../tests/scenario/a-computer-realm-plans-from-a-copy-of-the-world-kept-before-the-turns-start-acts.test.ts)

An exception to [R-043](R-043-bots-know-what-a-player-knows.md) (a computer realm knows what a player in its seat
knows). A wandering hero or a guard's chieftain with Spy or the Shimmer may slip past a realm's watch, on a roll made
as the reports are built. That roll is not saved, so the world a computer realm plans its next turn from doesn't hold
it: the computer realm may still see the wanderer its report left out, and plan around him.

Example: a wandering swordsman with Spy 3 slips past Esterhold's report, so a player in Esterhold's seat never reads of
him. Esterhold's computer realm may still see him, and try to hire him.

It comes up about twice a game, and changes nothing a player reads.
