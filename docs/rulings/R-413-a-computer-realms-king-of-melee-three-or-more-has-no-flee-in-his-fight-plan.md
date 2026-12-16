# R-413: A computer realm's king of Melee 3 or more has no Flee in his fight plan

- **Decided:** 2026-12-17, a maintainer
- **Status:** Confirmed
- **Source:** Question 360 (B-50j, 17 December 2026): What of a strong king's fight plan changes: only the fleeing, or his answer to challenges too? Answer: option 1, only the fleeing.
- **Enforced by:** [`a-computer-realms-king-of-melee-three-or-more-has-no-flee-in-his-fight-plan`](../../tests/unit/a-computer-realms-king-of-melee-three-or-more-has-no-flee-in-his-fight-plan.test.ts)

The plan the game writes a hero with no orders ends in Flee when his temper is wary (Cautious or Cowardly). A computer
realm whose king has Melee 3 or more, his items counted, sends that plan with a blow in place of the Flee. It holds in
every personal combat of his: a duel, a lair, an ambush.

His temper may still break him when he is badly hurt. Whether he challenges, accepts or refuses a duel is chosen as
before, and a king still refuses a chieftain's challenge. A king of Melee 2 or less, a computer realm's other heroes and
every hero of a player's realm keep the plans they have.

Example: King Oswin is Cautious, with Melee 4, and is winning his duel with Sir Aldo. On his sixth action he strikes,
where he used to run.

In the maintainer's words: "Go, as recommended"
