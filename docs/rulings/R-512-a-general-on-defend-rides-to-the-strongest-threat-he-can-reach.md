# R-512: A general on Defend rides to the strongest threat he can reach

- **Decided:** 2026-12-25, a maintainer
- **Status:** Confirmed
- **Source:** Question 444 (PR #1127, reading the Defend rules for the tests of the ride, 21 December 2026): a Good general on Defend can't reach the strongest column in his watch: does he ride to a weaker one he can? Answer: 1, he rides to the strongest he can reach; he saves what he can.
- **Enforced by:** [`defend-watches`](../../tests/unit/defend-watches.test.ts)

When several enemy hosts threaten the provinces of a general's watch in one phase, he answers the strongest of those he
can reach. A host he can't reach never holds him where he stands: one beyond the points he has left, or one with no
open way to it ([R-470](R-470-a-good-host-on-defend-rides-out-up-to-two-provinces-to-a-host-marching-in-or-raised-in-place.md),
[R-471](R-471-a-good-realm-and-its-ally-defend-each-others-land-at-the-full-reach.md)). He rides to a weaker one he
can reach, and stays only when he can reach none. The same holds for columns marching in and for hosts raised,
summoned or standing in his watch. The rest of the Defend order is as before: if his own province is marched on he
holds it and rides nowhere, and he rides once a phase.

Example: Sir Aldric of a Good realm keeps watch with one point left. Six companies march on Fernwick, two provinces
away; two march on Highmoor, next door. He can't reach Fernwick, so he rides to Highmoor and gives battle there.

In the maintainer's words: "He rides to the strongest he can reach (as built). He saves what he can."
