# R-172: A company the Host-Leader leads still pays at least 1 gold

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 64: the Host-Leader's perk says each company pays at least 1 gold, and the turn lets a 1-gold company cost nothing: which is right? Answer: option 2 (not the recommendation), the game follows the words.
- **Enforced by:** [`early-winter-called-directly`](../../tests/unit/early-winter-called-directly.test.ts), [`realm-reports`](../../tests/unit/realm-reports.test.ts), [`the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts`](../../tests/unit/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.test.ts), [`the-economys-registry-a-companys-wage-and-a-realms-company-wages`](../../tests/unit/the-economys-registry-a-companys-wage-and-a-realms-company-wages.test.ts), [`the-order-forms-forecasts-agree-with-the-turn`](../../tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts)

The Host-Leader's perk does what its words say, "−1 per unit (min 1)": each company the title's holder leads
pays 1g less, but never less than 1g. Example: a skeleton company (1g) under him still costs 1g. His cut comes after
each company's other cuts (the Druid's half, Shield of the Realm, the upkeep discoveries): a company those leave at 1g
pays 1g. The report's forecast and the order form's ledger follow the turn
([R-134](R-134-the-gold-ledger-and-the-practice-note-follow-the-turn.md)).

The question was: the perk's words and the turn disagree. Option 2: "the game follows the words: each company still
pays at least 1g" (not the recommendation).

**Note:** Confirmed on 2026-12-19, in PR #1100: his cut stays the last of a company's wage cuts. Example: Supply
Depots cut a 2g company of Shieldwall Levies to 1g first, so he saves nothing on it, and the depots' room is spent
there. In the maintainer's words: "Keep him last".

In the maintainer's words: "(2)"
