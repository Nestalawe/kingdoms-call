# R-239: The Wild Hunt's beasts count Druid mastery from their own need

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** Question 206: for the beasts the Wild Hunt binds, does the commander's Druid mastery count from 0, as for a beast a realm's creed waives, or from the beast's own need? Answer: option 1; the mastery counts from the beast's own need, as the game does today.
- **Enforced by:** [`the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it`](../../tests/unit/the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it.test.ts)

This narrows [R-214](R-214-the-wild-hunts-beasts-need-no-druid.md): the beasts the Wild Hunt binds lose nothing to a
Druid shortfall, but they gain no more than any beast would. Their commander's mastery bonus
([R-036](R-036-druid-mastery.md)) counts only the levels of Druid he has above the beast's own need, not above 0 as
for a beast a realm's creed waives. Example: Lady Brisa, a made-up Pagan with Druid 6, binds two Manticore Prides,
which need Druid 4. They fight 40% stronger, for her two levels above their need. Had they counted from 0, they would
reach the cap, 100%.
