# R-252: A new world's wild beasts are dealt as evenly as the map allows

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 9: should the Creature and Monster provinces show as many different beasts as possible, and the seas' beasts too? Answer: yes; the maintainer's answer of 7 December.
- **Enforced by:** [`a-new-worlds-wild-beasts-are-dealt-from-one-count-the-least-dealt-first`](../../tests/unit/a-new-worlds-wild-beasts-are-dealt-from-one-count-the-least-dealt-first.test.ts), [`a-wild-beast-is-dealt-the-least-dealt-first-of-those-its-terrain-allows`](../../tests/unit/a-wild-beast-is-dealt-the-least-dealt-first-of-those-its-terrain-allows.test.ts)

When a new world is made, each Creature or Monster province takes, of the beasts its terrain allows, the one dealt
least so far in that world, a tie broken by the dice. So every beast appears before any appears twice, and the counts
differ by at most one wherever the terrain allows. A beast whose terrain the world lacks can't appear (no mountains,
no Crimson Rocs). The seas' beasts are dealt the same way. A province still holds one beast. Running games keep
their worlds. Example: a four-realm world with five wild mountain provinces deals Stone Giants, Crimson Rocs,
Thunderbirds and Great Bears before any of them twice.

**Note:** Adds to [R-018](R-018-world-generation-guarantees.md).
