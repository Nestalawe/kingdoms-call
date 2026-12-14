# R-375: Blood Harvest raises a Pagan victor's own company at an even chance for each foe destroyed

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 327 (B-09j's plan, 14 December 2026): which company does Blood Harvest's rise lift? Answer: option 1, a company drawn at random among the Pagan realm's own companies in the battle that can rise; an ally's companies never rise.
- **Enforced by:** [`blood-harvest-pays-2g-a-company-destroyed-and-may-raise-a-pagan-victors-own-company`](../../tests/unit/blood-harvest-pays-2g-a-company-destroyed-and-may-raise-a-pagan-victors-own-company.test.ts)

When a hero of a Pagan realm wins a battle, each enemy company destroyed pays his realm **2g** (a discovery such as
Skull Tithe adds its own). For each one destroyed there is also an **even chance** (the turn's dice) that one company of
his own host still standing, drawn by lot among those that can rise, rises **one quality tier**. A company that can't
rise: an Elite one, a bound beast of the Wild Hunt, a summoned or charmed company, and a risen skeleton
([R-133](R-133-the-blood-offerings-rows-follow-the-turn.md)'s rule for the Blood Offering). An ally's companies never
rise. The chance is drawn for every company destroyed, whether or not one can rise.

Example: Huntsman Odo's host destroys 3 of Sir Holt's companies. Hollowmere gains 6g; two of the three chances fall,
and the Ash Spears rise from Average to Veteran and the Fen Bows from Veteran to Crack. His Elite Old Guard never rise.

In the maintainer's words: "Go with all your recommendations".
