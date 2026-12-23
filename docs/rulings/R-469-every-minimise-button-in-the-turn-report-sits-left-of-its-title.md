# R-469: Every minimise button in the turn report sits left of its title

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** PR #1110's batch "the player report and map", item 16: every header bar in the player report should have its minimise button on the left, as the Orders section's do. Question 389 (that batch's plan, 20 December 2026): (1) every section's button left of its title, the Chronicle's "▸ all / ▾ all" buttons staying on the right, and the Orders section's own title with no button, as now; (2) as (1), and a button on the Orders title too. Answer: (1), as recommended.
- **Enforced by:** [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

In the turn report, each minimise button comes first in its bar, left of the title: each section's title (Chronicle,
Your Realm, Your Provinces, Other Armies & Heroes, Known Lairs, Diplomacy, Titles & Victory, Skill Mastery, Sage
Discoveries) and each bar in the Chronicle (each hero, Dispatches, Realm Events, Intelligence Reports), as each hero's
in the Orders column. The Chronicle's "▸ all / ▾ all" buttons stay at the right of its title, and the Orders section's
own title has no minimise button (each hero below it has his own).

Example: "▾ 🐉 Known Lairs" folds the lairs card from the button at its left.
