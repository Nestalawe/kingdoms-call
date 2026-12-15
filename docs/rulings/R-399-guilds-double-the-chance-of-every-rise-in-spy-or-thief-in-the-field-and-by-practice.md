# R-399: Guilds double the chance of every rise in Spy or Thief, in the field and by Practice

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 348 (B-09l's plan, 15 December 2026): Guilds' rise twice as fast: which rises? Answer: option 1.
- **Enforced by:** [`guilds-a-neutral-realms-heroes-count-spy-and-thief-a-level-higher-and-rise-in-them-twice-as-fast`](../../tests/unit/guilds-a-neutral-realms-heroes-count-spy-and-thief-a-level-higher-and-rise-in-them-twice-as-fast.test.ts), [`research-and-practice-orders-called-directly`](../../tests/unit/research-and-practice-orders-called-directly.test.ts)

For a hero serving a Neutral realm, the chance of each rise in Spy or Thief is doubled: a rise in the field (an order, a chase, a fight) and a Practice. The chance stays within today's caps: a rise in the field is never more likely than certain. A wandering hero serves no realm, so his rises are not doubled.

Example: a Brackmoor hero of Spy 0 who spies has a 40% chance his Spy rises, where another realm's hero has 20%; practising Spy 3 alone he has 20% where another has 10%.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
