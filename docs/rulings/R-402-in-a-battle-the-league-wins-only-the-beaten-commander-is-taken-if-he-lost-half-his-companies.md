# R-402: In a battle the League wins, only the beaten commander is taken, if he lost half his companies

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 351 (B-09l's plan, 15 December 2026): In a won battle, who is taken? Answer: option 2.
- **Enforced by:** [`ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him`](../../tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts)

When a battle is won by a side whose commander is a Neutral hero set to take captives, the beaten side's commander is taken captive (never a king), and only if he lost half or more of the companies he led into the battle. No other hero of the beaten side is taken.

Example: a Brackmoor general beats a Hollowmere host of six companies whose commander lost four: the commander is taken. Had he lost two, he would retreat as before.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
