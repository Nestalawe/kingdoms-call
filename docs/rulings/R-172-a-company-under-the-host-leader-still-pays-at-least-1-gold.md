# R-172: A company the Host-Leader leads still pays at least 1 gold

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 64: the Host-Leader's perk says each company pays at least 1 gold, and the turn lets a 1-gold company cost nothing: which is right? Answer: option 2 (not the recommendation), the game follows the words.
- **Enforced by:** [`early-winter-called-directly`](../../tests/unit/early-winter-called-directly.test.ts) (its case of the Host-Leader's skeleton), [`realm-reports`](../../tests/unit/realm-reports.test.ts)

The Host-Leader's perk does what its words say, "−1 per unit (min 1)": each company the title's holder leads
pays 1g less, but never less than 1g. Example: a skeleton company (1g) under him still costs 1g, and a company of
Men-at-Arms (3g) costs 2g. The report's forecast and the order form's ledger follow the turn
([R-134](R-134-the-gold-ledger-and-the-practice-note-follow-the-turn.md)).

The question was: the perk's words and the turn disagree. Option 2: "the game follows the words: each company still
pays at least 1g" (not the recommendation).

In the maintainer's words: "(2)"
