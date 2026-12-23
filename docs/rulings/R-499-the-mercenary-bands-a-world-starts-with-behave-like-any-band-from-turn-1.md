# R-499: The mercenary bands a world starts with behave like any band from turn 1

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 438 (PR #1120's plan, 21 December 2026): do the bands a world starts with behave like any band from turn 1? Answer: 1, yes: each turn a quarter retire, and the rest march to the nearest League capital, if any (R-390).
- **Enforced by:** [`every-humanoid-province-but-the-capitals-is-made-with-no-mercenary-band-or-one-average-band-of-its-own`](../../tests/unit/every-humanoid-province-but-the-capitals-is-made-with-no-mercenary-band-or-one-average-band-of-its-own.test.ts), [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts)

The bands a world starts with (R-498) carry nothing a band made in play doesn't. From the end of turn 1 each may retire
(a quarter a turn, everywhere, R-390), and a band that stays takes its step toward the nearest capital a Neutral realm
holds, if there is one, as any band does.
Example: a band of Dwarven Axemen begins the game in a free hill town; at the end of turn 1 it sets out for the Neutral
capital, and by turn 4 it has most likely retired or arrived.

In the maintainer's words: "Go as recommended"
