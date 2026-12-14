# R-391: An Embargo lasts this turn's Early Winter and the next two, and two Embargoes don't stack

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 340 (B-09k's plan, 14 December 2026): Embargo's timing and repeats? Answer: option 1.
- **Enforced by:** [`embargo-a-neutral-kings-order-cuts-a-realms-tax-and-doubles-its-beasts-price`](../../tests/unit/embargo-a-neutral-kings-order-cuts-a-realms-tax-and-doubles-its-beasts-price.test.ts)

An Embargo covers the Early Winter of the turn it is given and of the next two turns. A new Embargo on the same realm
starts the 3 turns again, and is paid again. Two Neutral realms' Embargoes on one realm don't stack: the realm pays 20%
less tax once and its Creatures and Monsters cost double once; each Neutral realm pays for its own, and the latest end
counts.

Example: Brackmoor (Neutral) embargoes Hollowmere on turn 5: Hollowmere's tax is cut at the Early Winters of turns 5, 6
and 7. Another Neutral realm's Embargo on Hollowmere on turn 6 runs it to turn 8, still one cut of 20%.

In the maintainer's words: "Yes good to go with your recommended answers"
