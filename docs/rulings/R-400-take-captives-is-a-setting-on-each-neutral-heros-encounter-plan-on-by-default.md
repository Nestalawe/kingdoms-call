# R-400: Take captives is a setting on each Neutral hero's encounter plan, on by default

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 349 (B-09l's plan, 15 December 2026): Take captives: where it is set, and its default? Answer: option 1.
- **Enforced by:** [`ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him`](../../tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts)

Each hero of a Neutral realm has a setting on his encounter plan, Take captives. It is on unless his realm turns it off: a hero with no setting takes captives.

Example: Brackmoor never touches the setting; its heroes take captives. It turns the setting off for its champion, who slays as before.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
