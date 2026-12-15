# R-395: A Neutral hero may buy a humanoid province of any other realm, allies too, and no war starts

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 344 (B-09l's plan, 15 December 2026): Trade Pact on another realm's land: whose land may the League buy? Answer: option 3.
- **Enforced by:** [`trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold`](../../tests/unit/trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold.test.ts)

A hero of a Neutral realm may make a Trade Pact for a humanoid province held by any other realm: one it is at war with, at peace with, or allied to. The pact starts no war and breaks no alliance.

Example: Brackmoor (Neutral) is allied to Hollowmere. A Brackmoor hero standing in an ungarrisoned Hollowmere province of tax 4 buys it for 12g; the two realms stay allies.

**Note (B-09l review):** the pact meets the two realms, and the realm that sold reads the pact's line alone, not a capture's. No pact is made where a battle is still undecided.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
