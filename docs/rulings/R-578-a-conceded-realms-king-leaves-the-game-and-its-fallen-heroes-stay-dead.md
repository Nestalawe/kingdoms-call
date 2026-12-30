# R-578: A conceded realm's king leaves the game, and its fallen heroes stay dead

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 8: does the king of a realm that concedes become a wandering hero too? Answer: no, he leaves the game; a hero who has fallen and is due to return stays dead.
- **Enforced by:** [`a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody`](../../tests/unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts)

When a realm leaves the world ([R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)), its king leaves the game. So does a king who is
held captive, at sea, fallen, or waiting to rise by Lichdom. He leaves no grave, and nothing raises him.

The units he led stay as defenders in a province the realm held. Anywhere else they become mercenaries.
His magic items go with him.

A hero of the realm who has fallen stays dead: Divine Grace no longer returns him.

Example: Queen Maren of Thornwick concedes while she leads five companies in Vellmoor's land, wearing the Crown of Ash. She
and the crown are gone, and the five companies are for hire where they stand.

**Note:** a maintainer confirmed on 30 December 2026 the reading on his magic items.
