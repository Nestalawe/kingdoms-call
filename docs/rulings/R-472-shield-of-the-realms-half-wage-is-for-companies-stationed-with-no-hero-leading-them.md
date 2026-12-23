# R-472: Shield of the Realm's half wage is for companies stationed with no hero leading them

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Building PR #1112's batch "Good alignment", 20 December 2026, question 391: which companies does Shield of the Realm's half wage cover? Answer: option 1, as recommended: only companies stationed in a province of the Good realm with no hero leading them.
- **Enforced by:** [`early-winter-called-directly`](../../tests/unit/early-winter-called-directly.test.ts), [`the-player-portals-copies-agree-with-the-engine`](../../tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts)

A Good realm's companies stationed in a province it owns with no hero leading them (the province's garrison, of any
type) draw half wages under Shield of the Realm: the halves added up across them and rounded down, never below the
least wage. A company a hero leads pays its full wage wherever he stands, in the realm's own province too, and on any
order, Defend included. The order form's ledger halves a company recruited into the province's garrison, not one that
joins a hero's host. Shield of the Realm's ×1.5 for the realm's defenders of a province it owns is unchanged.
Example: Highmoor's three stationed Spearmen pay half their wages; Sir Aldric's host standing beside them in Highmoor
pays in full.

In the maintainer's words: "Go as recommended"
