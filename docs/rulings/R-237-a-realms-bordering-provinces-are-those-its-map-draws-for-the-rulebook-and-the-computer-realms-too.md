# R-237: A realm's bordering provinces are those its map draws, for the rulebook and the computer realms too

- **Decided:** 2026-11-24, a maintainer
- **Status:** Confirmed
- **Source:** a maintainer's answer of 24 November 2026, given while the sight work was planned: once the rows on what a realm sees are done, which provinces count as bordering for the rulebook and for the computer realms? Answer: the ones the player's map treats as bordering: those beside land the realm holds, and those beside a province it spied.
- **Enforced by:** [`the-rulebooks-say-another-realms-hero-leading-armies-next-to-your-land-is-seen`](../../tests/static/the-rulebooks-say-another-realms-hero-leading-armies-next-to-your-land-is-seen.test.ts), [`the-reports-copy-of-the-sight-rule-gives-what-it-gave-before-and-the-bots-read-the-view-it-makes`](../../tests/unit/the-reports-copy-of-the-sight-rule-gives-what-it-gave-before-and-the-bots-read-the-view-it-makes.test.ts)

The edge of what a realm sees has one rule, the map's. A province is bordering when it lies next to land the realm
holds, or next to a province the realm spied this turn. The rulebook's sight section says so, and a computer realm
plans with the same edge, so it never treats as bordering a province the player in its seat would not see that way.
Example: the made-up realm of Varn holds a valley, and its hero Tamsin stands two hexes beyond it, in a forest Varn
doesn't hold. The hills next to the valley are bordering. The marsh next to Tamsin's forest is not, unless Varn spied
the forest this turn.

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees": the rulebook's Bordering line and the edge
the computer realms plan with follow the map, so the computer realms play differently. The maintainer's answer of 21
December 2026: the neighbours a realm's map remembers of a province where only its hero stands stay as they are.
