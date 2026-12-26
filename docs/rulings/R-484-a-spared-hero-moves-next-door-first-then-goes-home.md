# R-484: A spared hero moves next door first, then goes home

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 412: a hero who begs for his life and is spared also "flees"; does he move too? Answer: option 2, he moves next door at once, then goes home to his king's seat at the end of the turn as before.
- **Enforced by:** [`a-hero-who-flees-a-fight-with-another-hero-runs-to-a-neighbouring-province`](../../tests/unit/a-hero-who-flees-a-fight-with-another-hero-runs-to-a-neighbouring-province.test.ts)

A hero who begs for his life in a fight with another hero outside an army battle, and is spared, moves at once to a
neighbouring province by the rule of [R-483](R-483-a-hero-who-flees-a-fight-with-another-hero-moves-next-door.md):
the same fights, the same choice of neighbour, and his companies go with him. As before, his remaining orders this
turn are lost, and at the end of the turn he goes home to his king's seat. The companies he led stay where he stood
before he went home, as a spared coward's host always stays behind: now the province he ran to.

Example: Spared by the hunter in Marrow Fen, Aldric limps to Greywatch, his own realm's, with his riders. At the end
of the turn he makes his way home to the capital, and his riders join Greywatch's garrison.

In the maintainer's words: "2"

**Note:** Until he goes home he is gone to ground, as any hero who flees such a fight is: [R-533](R-533-a-hero-who-flees-a-fight-with-another-hero-goes-to-ground-for-the-rest-of-the-turn.md).
