# R-452: Every realm sees a claim's recorded bar and the share of its bloc

- **Decided:** 2026-12-22, a maintainer
- **Status:** Confirmed
- **Source:** A question (asked in a session on 21 December 2026): during a claim to the throne the Titles card quotes today's Reckoning bar and share, while the turn judges the claim by the bar and the bloc recorded when it was lodged ([R-444](R-444-the-reckonings-bloc-is-fixed-when-the-claim-is-made.md)). Who sees the recorded figures: only the claimant's bloc, or every realm? Answer: every realm, since the banner tells rivals to drive the claimant's bloc below the bar; the maintainer's answer of 22 December.
- **Enforced by:** [`realm-reports`](../../tests/unit/realm-reports.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

While a claim to the throne stands, every realm's Titles card shows the bar fixed when the claim was lodged and the
share of the world's tax base the claim's recorded bloc commands. Example: the Vale lodges a claim at a bar of 55%
with its ally Esterhold; Esterhold leaves the alliance; every realm's card still reads the bar of 55%, and the share
of the bloc the claim still counts.
