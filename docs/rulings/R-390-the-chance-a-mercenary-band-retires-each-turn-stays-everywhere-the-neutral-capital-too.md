# R-390: The chance a mercenary band retires each turn stays everywhere, the Neutral capital too

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 339 (B-09k's plan, 14 December 2026): The bands come to the League: does a band waiting in a Neutral capital still retire? Answer: option 1.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts)

Each turn a mercenary band has its 25% chance to retire, wherever it stands, a band waiting in a Neutral realm's capital
included. A band that does not retire takes its step toward the nearest Neutral capital.

Example: a band waiting at Brackmoor's (Neutral) capital may retire this turn, 25 times in 100, as a band in the wild
may.

In the maintainer's words: "Yes good to go with your recommended answers"
