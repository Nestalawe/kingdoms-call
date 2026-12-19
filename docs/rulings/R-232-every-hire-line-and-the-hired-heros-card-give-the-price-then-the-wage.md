# R-232: Every hire line and the hired hero's card give the price, then the wage

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): under a discovery that cuts a hero's wage, the hire list gives his price, then his wage after the cut, while the report's other hire lines and the hired hero's card still give the price as his wage: do they give the wage after the cut too? Answer: yes; each of them states what he costs to hire, then what he costs a turn once the cut applies; the maintainer's answer of 5 December.
- **Enforced by:** [`recruit-hire-and-realm-works-orders-called-directly`](../../tests/unit/recruit-hire-and-realm-works-orders-called-directly.test.ts), [`recruit-hire-and-realm-works-orders-in-a-whole-turn`](../../tests/scenario/recruit-hire-and-realm-works-orders-in-a-whole-turn.test.ts), [`a-realms-report-names-its-home-the-wild-hunts-term-its-druidic-wonder-and-its-upkeep-room`](../../tests/scenario/a-realms-report-names-its-home-the-wild-hunts-term-its-druidic-wonder-and-its-upkeep-room.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

Wherever the game tells a player what a hero costs, it gives what he costs to hire, then the wage the turn charges
after any discovery's cut, as the hire list does ([R-175](R-175-the-hire-list-says-a-heros-price-and-his-wage-under-granaries.md),
[R-202](R-202-the-hire-list-gives-the-wage-the-turn-charges-whichever-discovery-cuts-it.md)): the report's wandering
heroes and the lines they come from, the hire's confirmation, the Broker's confirmation and the hired hero's card.
Example: Lady Wren's realm holds Granaries; her report says Brother Ash, a made-up wandering hero, is for hire at
"3g, then 2g a turn", and once he serves his card says the same.
