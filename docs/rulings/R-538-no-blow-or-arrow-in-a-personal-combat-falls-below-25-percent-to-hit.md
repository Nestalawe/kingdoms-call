# R-538: No blow or arrow in a personal combat falls below 25% to hit

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 28 December 2026, item 1: no combatant's melee or archery chance to hit can be lowered past 25%, by any means.
- **Enforced by:** [`personal-combat-odds`](../../tests/unit/personal-combat-odds.test.ts), [`personal-combats-to-hit-a-hit-taken-the-lingering-harms-and-the-duels-read-their-rows-where-no-game-reaches`](../../tests/unit/personal-combats-to-hit-a-hit-taken-the-lingering-harms-and-the-duels-read-their-rows-where-no-game-reaches.test.ts)

In a personal combat a melee blow or an arrow lands at least 25% of the time. The floor is applied last, after every
penalty, aura, ward, guard, temper and Invisibility, and holds for heroes and guardians alike, free strikes and
counterattacks included. The most stays as it was: 80%, less a defender's guard in melee.

Example: Captain Orrin, of Melee 1, is blinded by Flash Powder and fights a guardian wrapped in a dread aura. His blows
would land at 12%; they land at 25%.
