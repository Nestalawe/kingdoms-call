# R-163: Whale Cohorts may sink hulls on every side

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 54: a guard's Whale Cohorts never sink an attacker's hull: may they? Answer: option 1, every side's whales may sink the other side's hulls, in both kinds of battle, at one moment. Built in PR #907.
- **Enforced by:** [`breach-and-swamp-sinks-a-hull-below-its-chance-and-not-at-it`](../../tests/unit/breach-and-swamp-sinks-a-hull-below-its-chance-and-not-at-it.test.ts)

Every side's Whale Cohorts may roll the other side's hulls over, in a battle between heroes and against a
province's guards, at one moment in both. Example: Sir Aldric's fleet sails into a sea province whose guards include
Whale Cohorts; the guards' whales may sink his hulls, as Lady Wren's would.

**Open:** two points the ruling doesn't settle, built one way meanwhile: the moment (built after both sides' volleys,
as the battle between heroes rolls them; [question 180](../questions-for-the-maintainers.md#180-whale-cohorts-roll-at-one-moment-in-both-battles-after-both-sides-volleys-or-before-the-attackers)),
and a realm's garrison fought with no hero (built: its whales sink too, as it fights the guards' battle;
[question 181](../questions-for-the-maintainers.md#181-does-r-163-cover-a-realms-garrison-fought-with-no-hero-its-whales-sinking-an-attackers-ships)).

The question was: a guard's whales never sink an attacker's hull. Option 1: "every side's whales may sink the other
side's hulls in both battles, at one moment".

In the maintainer's words: "(1)"
