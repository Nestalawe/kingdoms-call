# R-374: Ground of the Old Gods: the higher of ×1.5 and Favour, defending a ritual-site province

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 318 and follow-up 5 (B-09j's plan, 14 December 2026): defending a ritual-site province it holds, does a Pagan realm take the higher of ×1.5 and its Favour, or both? Answer: option 1, the higher, in place of Favour there; the ability is named Ground of the Old Gods.
- **Enforced by:** [`ground-of-the-old-gods-lifts-a-pagan-realm-defending-a-ritual-site-province-it-holds`](../../tests/unit/ground-of-the-old-gods-lifts-a-pagan-realm-defending-a-ritual-site-province-it-holds.test.ts)

Defending a province it holds that holds a ritual site, woken or not, every company of a Pagan realm (a host or a
garrison with no hero) fights at **×1.5 or at its Favour's factor**
([R-373](R-373-favour-lifts-every-company-of-a-pagan-realm-and-nothing-a-pagan-hero-brings-to-another.md)),
whichever is higher. It stands in Favour's place there: the two never multiply. Every other factor still multiplies
([R-258](R-258-alignment-battle-bonuses-multiply-unless-their-rule-says-otherwise.md)). Attacking, or defending land
with no ritual site, Favour alone counts. Both battles give it, and the bots weigh it.

Example: Hollowmere's Favour is 2 (×1.2). Its garrison in the Grey Ring, a ritual-site province, fights at ×1.5 when
Brackmoor attacks; in Fernholm, with no ritual site, at ×1.2. With Favour 7, it fights at ×1.7 in both.

**Note:** since 2026-12-26 the ritual site must be one the defending realm has found ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)).

In the maintainer's words: "Go with all your recommendations".
