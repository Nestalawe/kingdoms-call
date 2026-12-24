# R-504: Features a hero finds don't count toward the Loremaster

- **Decided:** 2026-12-24, a maintainer
- **Status:** Confirmed
- **Source:** Question 1 (B-33's plan, 24 December 2026): should features a hero finds count toward the Loremaster? Answer: 2, no: the counting is dead code for the dead-code sweep (B-30), and the save keeps the field.
- **Enforced by:** [`the-imperial-titles-measures-find-each-holder-as-the-engine-did`](../../tests/unit/the-imperial-titles-measures-find-each-holder-as-the-engine-did.test.ts)

The Loremaster goes to the hero with the highest Sage skill plus one point for each discovery he makes himself (the
title's row in the content). The features a hero finds while exploring or on the march (ruins, shrines and the like)
add nothing to it. The game already works this way: the explore and move orders add to a hero's `featuresFound`, but
no title reads it. That counting is dead code, for B-30 to remove; the saved game keeps the field, so older saves still
load.

Example: Sir Aldric, Sage 2, has made three discoveries and found six ancient ruins. His Loremaster merit is 5, not 11.

In the maintainer's words: "go as recommended"
