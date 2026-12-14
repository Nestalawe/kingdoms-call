# R-393: Bands hired before Condottieri went live carry no mark

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 342 (B-09k's plan, 14 December 2026): Condottieri for bands hired before go-live? Answer: option 1.
- **Enforced by:** [`condottieri-a-company-a-neutral-realm-hires-fights-at-one-point-five-for-the-rest-of-the-game`](../../tests/unit/condottieri-a-company-a-neutral-realm-hires-fights-at-one-point-five-for-the-rest-of-the-game.test.ts)

A company carries the Condottieri mark only if a Neutral realm hired it from a mercenary band from the day Condottieri
went live. The game never recorded which companies were hired before, so those carry no mark.

Example: Brackmoor (Neutral) hired a band of Spearmen two turns before the change: they fight as before. A band it hires
after the change fights at ×1.5.

In the maintainer's words: "Yes good to go with your recommended answers"
