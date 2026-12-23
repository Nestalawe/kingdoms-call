# R-228: Naval counts to level 5, so it lifts a commander's fleets ×2.0 at most

- **Decided:** 2026-12-05, a maintainer; rewritten 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): the full rulebook caps Naval's lift at ×2.0, and the battles were believed not to cap it: which is the rule? The answer of 5 December was "no cap", believing an admiral of Naval 7 fought at ×2.4. Read again on 19 December (P1-23ab's review): the battles count Naval to level 5, items included, as most skills, so he fights at ×2.0. Asked again as question 379 (to level 5 as built, or on to level 9?); answer: "only to level 5 as built", the maintainer's answer of 20 December 2026.
- **Enforced by:** the case "Naval counts to 5, items included, so it lifts his fleets ×2.0 at most (R-228)" of [`the-level-a-heros-skill-counts-at-and-his-items-each-name-once`](../../tests/unit/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.test.ts)

Each level of Naval lifts the fleets and sea beasts a commander leads by 20% of their strength, in both kinds of
battle, and the same figure picks who leads a pooled host. Naval counts to level 5, items included, as most skills
do, so the lift is ×2.0 at most. Example: Admiral Corrin, a made-up hero with Naval 5 and a +2 item, fights his
fleets at ×2.0. The full rulebook says "capped at ×2.0", and the short rulebook "(×2.0 at level 5)", as it does for
Tactical.
