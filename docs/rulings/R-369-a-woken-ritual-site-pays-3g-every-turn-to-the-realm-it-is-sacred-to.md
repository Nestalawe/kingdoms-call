# R-369: A woken ritual site pays 3g every turn to the realm it is sacred to

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 320 (B-09j's plan, 14 December 2026): what does a woken ritual site give its realm? Answer: option B, gold every turn.
- **Enforced by:** [`the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn`](../../tests/unit/the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn.test.ts), and its Early Winter case in [`early-winter-called-directly`](../../tests/unit/early-winter-called-directly.test.ts)

Each Early Winter, with the taxes, each woken ritual site pays **3g** to the realm it is sacred to, whoever holds its
province. The report counts the gold in the realm's tax income, as "woken ritual sites", and the turn's report has a
line for it.

Example: Hollowmere's sites at the Grey Ring and at Elder Howe are woken. Brackmoor takes Elder Howe. Hollowmere still
gains 6g each turn from the two.

In the maintainer's words: "Go with all your recommendations".
