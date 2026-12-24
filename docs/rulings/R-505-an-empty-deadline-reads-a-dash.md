# R-505: An empty deadline reads "—"

- **Decided:** 2026-12-24, a maintainer
- **Status:** Confirmed
- **Source:** Question 4 (B-33's plan, 24 December 2026): what should an empty deadline read? Answer: 1, "—" on both the GM page and the player page.
- **Enforced by:** [`an-empty-deadline-reads-a-dash-on-the-player-page-as-on-the-gm-page`](../../tests/unit/an-empty-deadline-reads-a-dash-on-the-player-page-as-on-the-gm-page.test.ts)

Where a turn has no deadline set, the words for its deadline read "—" on the GM page and on the player page alike.
Both pages write a deadline with one shared function, so they can't differ again.

Example: a game run by hand has no deadline. Should either page ask for its deadline's words, they read "—", not a blank.

In the maintainer's words: "go as recommended"
