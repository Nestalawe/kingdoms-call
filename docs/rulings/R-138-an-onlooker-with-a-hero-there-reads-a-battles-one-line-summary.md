# R-138: A realm with a hero where two other realms fight reads the battle's one-line summary

- **Decided:** 2026-10-31, a maintainer
- **Status:** Confirmed
- **Source:** Question 2: does a realm with a hero beside a battle between two other realms read anything of it? Answer: option 1, it reads the battle's one-line summary, as the code's comments promise.
- **Enforced by:** [`the-gate-gives-each-realm-the-lines-it-reads-and-how-each-reaches-it`](../../tests/unit/the-gate-gives-each-realm-the-lines-it-reads-and-how-each-reaches-it.test.ts)

When two realms fight a battle in a province, a third realm with a hero standing there at the battle's phase
reads the battle's one-line summary in its report, and nothing else of it. The same holds for a battle between a
realm and a province's own defenders. Example: Sir Aldric camps
in Wendmeadow while two rival hosts fight there; his realm's report gives the battle's one-line summary. A realm with
no hero there reads nothing of it.

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees". The maintainer's answer of 21 December 2026: an
onlooker reads any battle, one against a province's own defenders too. A realm whose hero stood there in another
season, or that only holds the province, reads nothing of it.

The question was: an onlooker's report said nothing of a battle fought beside his hero. Option 1: "onlookers read the
one-line summary, as the code's comments promise".

In the maintainer's words: "(1)"
