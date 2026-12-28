# R-439: The winner of a stalled battle on an enemy's province storms its garrison the next phase

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 19 December 2026 with the batch's plan: the winner of a stalled battle takes an enemy realm's province with its garrison still standing; when does he fight it? Answer: option 1, the next phase, as a chase does.
- **Enforced by:** [`stalled-battles-unit-gain-and-war-fronts`](../../tests/unit/stalled-battles-unit-gain-and-war-fronts.test.ts)

When two hosts' stalled battle on a third realm's province ends, the winner does not take the province while a
company of its garrison still stands. The province stays contested, and in the next phase he storms the garrison as any
host left alone on an enemy's province does. A garrison whose every company is dead or disbanded holds nothing: he
takes the province at once.

Example: Varn beats Lady Wren's host on Highmere, Queen Isolde's, in Summer. Highmere's garrison still mans the walls;
Varn fights it in Autumn, and takes Highmere only if he wins.

**Note:** a host whose hero has fallen storms the garrison too, by a maintainer's answer of 28 December 2026 ([R-546](R-546-a-host-whose-hero-has-fallen-storms-the-garrison-too.md)).

In the maintainer's words: "2: a"
