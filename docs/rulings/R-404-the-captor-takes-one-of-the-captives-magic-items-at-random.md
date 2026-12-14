# R-404: The captor takes one of the captive's magic items at random

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 353 (B-09l's plan, 15 December 2026): The captive's magic items? Answer: option 2.
- **Enforced by:** [`ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him`](../../tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts)

A hero who takes a captive takes one of the captive's magic items at random, as R-269's carried-off hero loses one: a Mithril relic never passes, and a captive with none loses nothing.

Example: a captive carrying a magic sword and a Mithril relic loses the sword to his captor; the relic stays with him.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
