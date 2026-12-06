# R-237: A realm's bordering provinces are those its map draws, for the rulebook and the computer realms too

- **Decided:** 2026-11-24, a maintainer
- **Status:** Decided, not built
- **Source:** a maintainer's answer of 24 November 2026, given while the sight work was planned: once the rows on what a realm sees are done, which provinces count as bordering for the rulebook and for the computer realms? Answer: the ones the player's map treats as bordering: those beside land the realm holds, and those beside a province it spied.
- **Enforced by:** no test yet

The edge of what a realm sees has one rule, the map's. A province is bordering when it lies next to land the realm
holds, or next to a province the realm spied this turn. The rulebook's sight section says so, and a computer realm
plans with the same edge, so it never treats as bordering a province the player in its seat would not see that way.
Example: the made-up realm of Varn holds a valley, and its hero Tamsin stands two hexes beyond it, in a forest Varn
doesn't hold. The hills next to the valley are bordering. The marsh next to Tamsin's forest is not, unless Varn spied
the forest this turn. Today the rulebook says land "you own or occupy", so it counts the marsh, and so do the computer
realms.

**Note:** Decided, not yet built: the computer realms play differently once it is (their edge shrinks to the map's).
Left: the rulebook's Bordering line, and the edge the bots plan with (`botIntel` in `src/engine/bots/intel.ts`), follow
the map's (`nextToOwned` and `nextToSpied` in `src/engine/sight/what-each-realm-may-see-of-the-world.ts`); the unit
cases that pin each copy as it is today change with them.
