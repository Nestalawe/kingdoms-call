# R-258: Alignment battle bonuses multiply unless their rule says otherwise

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** The re-planning of the new alignment abilities (B-09), 8 December 2026, question 5: when two of the new alignment abilities' battle bonuses apply to one host and their rules don't say how they combine, do they multiply, or does only the best count? Answer: option 1, they multiply, as battle factors do today.
- **Enforced by:** [`the-sides-and-the-defenders-of-a-battle-against-a-province-in-the-lines-no-matrix-game-reaches`](../../tests/unit/the-sides-and-the-defenders-of-a-battle-against-a-province-in-the-lines-no-matrix-game-reaches.test.ts)

When two or more battle bonuses of the new alignment abilities apply to the same host, they multiply together, as
the battle's other factors do. A rule that says otherwise wins: "the best one that applies is used" (Smite the
Unholy), "whichever is higher" (the Old Stones). Example: a Good host defending its ally's land, in a war the enemy
declared, fights at ×1.25 for the defence and ×1.25 for the just war, ×1.5625 in all.

**Note:** Built by B-09b: Shield of the Realm's ×1.5 multiplies with the defender's ×1.25 and a realm's own-ground
discoveries (a Good garrison with a 10% discovery fights ×1.25 × 1.5 × 1.1, written ×2.063), in both battles.

**Note:** B-09d: Smite the Unholy and a crusade's ×1.5 are one group where only the better counts (R-285); Holy defence
multiplies with that group (R-284).

**Note:** B-09g: the dead fear nothing's ×1.5 on a skeletal company multiplies with the rest ([R-325](R-325-the-dead-fear-nothing-lifts-only-the-skeletal-companies-of-a-led-host.md)).

**Note:** B-09k: a Neutral realm's Open ranks (×1.2 on each humanoid company, in place of its kin:
[R-387](R-387-a-neutral-realms-heroes-lead-any-humanoid-race-at-full-strength-with-no-druid-needed.md)) multiplies with the rest, and so does Condottieri (×1.5, or ×1.75 against a side with a Creature or Monster company,
on each company a Neutral realm hired from a band: [R-393](R-393-bands-hired-before-condottieri-went-live-carry-no-mark.md)).

In the maintainer's words: "Yes, as recommended"
