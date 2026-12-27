# R-539: A realm is told where a mercenary band that leaves its land has gone

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 28 December 2026, item 2: note in a realm's Intelligence Reports when a mercenary band leaves a province it holds, and the province the band moved into; and when a band there disbands? Answer: yes, both.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts)

When the mercenary bands move at the turn's end, the realm that holds the province a band stood in reads, in its
*Intelligence Reports*, that the band has left and which province it moved into, whether the realm can see that province
or not. If the band retires there instead ([R-390](R-390-the-chance-a-mercenary-band-retires-each-turn-stays-everywhere-the-neutral-capital-too.md)), the realm reads that it has disbanded. No
other realm reads either line, and a band that stays where it is (waiting at a Neutral realm's capital) writes none.

Example: the Grey Lances camp in Thornwick, which Brackmoor holds. Next turn Brackmoor reads: "The mercenary band The
Grey Lances has left Thornwick for Marrow Fen."
