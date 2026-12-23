# R-057: Capitals as far apart as the map allows

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing`](../../tests/unit/the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing.test.ts)

Where the map allows, there are at least three provinces between capitals (4 hexes) (a maintainer's answers of 2026-11-24, #756). Beyond that, capitals are placed as far apart and as evenly as the map allows. On the standard map sizes 4 hexes is the most possible; only a small game on a big map spreads further.
