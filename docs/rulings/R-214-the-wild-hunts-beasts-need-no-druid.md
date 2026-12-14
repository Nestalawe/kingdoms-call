# R-214: The Wild Hunt's beasts need no Druid

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect found in B-17am's acceptance (asked in a session on 5 December, after #1018): the rulebook says the Pagan Wild Hunt binds Creatures or Monsters without Druid, and the battles make them fight short of it: which is right? Answer: the rulebook; the beasts the Wild Hunt binds need no Druid, in the battles, the bots' estimate and the army card; the maintainer's answer of 5 December.
- **Enforced by:** [`the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it`](../../tests/unit/the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it.test.ts)

While the Wild Hunt holds them, the Creatures and Monsters a Pagan realm binds lose no strength to a Druid
shortfall, whatever their commander's Druid. The battles, the computer realms' estimate of a host's strength and the
army card all count them so. Example: Lady Brisa, a made-up Pagan hero with Druid 0, binds two Manticore Prides at a
ritual site and charges the province's guard. They fight at full strength. Their commander's Druid mastery
([R-036](R-036-druid-mastery.md)) still counts from each beast's own need, not from 0:
[R-239](R-239-the-wild-hunts-beasts-count-druid-mastery-from-their-own-need.md).
