# R-546: A host whose hero has fallen storms the garrison too

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: a host whose hero fell is left alone on an enemy's province whose garrison still stands; does it storm the garrison, hold, or take the province with no fight? Answer: option (a), it storms the garrison under a captain.
- **Enforced by:** [`stalled-battles-unit-gain-and-war-fronts`](../../tests/unit/stalled-battles-unit-gain-and-war-fronts.test.ts)

A host whose hero has fallen, left alone on an enemy realm's province, does not take it while a company stationed there
still stands. In the next phase it storms the garrison, as a living winner does
([R-439](R-439-the-winner-of-a-stalled-battle-on-an-enemys-province-storms-its-garrison-the-next-phase.md)).
A captain leads it, so it fights with no hero's skills. It takes the province only if it wins.

Example: Varn beats Lady Wren's host on Highmere, Queen Isolde's, and dies in the battle. In the next phase his men
storm Highmere's garrison with none of his Tactical, and take Highmere only if they beat it.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
