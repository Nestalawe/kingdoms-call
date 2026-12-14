# R-373: Favour lifts every company of a Pagan realm, and nothing a Pagan hero brings to another

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 317 (B-09j's plan, 14 December 2026): whose companies does Favour lift? Answer: option 1, every company of a Pagan realm, attacking or defending, a garrison with no hero included; a Pagan hero serving another realm brings nothing.
- **Enforced by:** [`favour-of-the-old-gods-lifts-every-company-of-a-pagan-realm-by-its-ritual-sites`](../../tests/unit/favour-of-the-old-gods-lifts-every-company-of-a-pagan-realm-by-its-ritual-sites.test.ts)

Every company of a Pagan realm fights at **×(1 + 10% × its Favour)**
([R-372](R-372-a-pagan-realms-favour-counts-its-ritual-site-provinces-and-those-woken-for-it.md)), with no cap,
attacking or defending, a host or a garrison with no hero, in the battle between heroes and in the battle against a
province's defenders. It is one of the side's whole-force factors, and multiplies with every other
([R-258](R-258-alignment-battle-bonuses-multiply-unless-their-rule-says-otherwise.md)). The bots weigh it in their estimates. A hero of the
Pagan creed leading another realm's host brings no Favour to it.

Example: Hollowmere's Favour is 5. Its unled Longbows garrison the Grey Ring at ×1.5; Seer Wenna's host attacks
Fernholm at ×1.5. Brackmoor's host fights at ×1, whoever leads it.

In the maintainer's words: "Go with all your recommendations".
