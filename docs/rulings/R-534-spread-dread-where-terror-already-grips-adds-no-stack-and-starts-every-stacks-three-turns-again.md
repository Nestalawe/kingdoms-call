# R-534: Spread Dread where Terror already grips adds no stack and starts every stack's three turns again

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 16, on its pull request: the builder had read that Spread Dread stays refused while any Terror grips the province. Answer: it is not refused; it renews the Terror there.
- **Enforced by:** [`spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands`](../../tests/unit/spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands.test.ts)

Where no Terror lies, Spread Dread lays one stack, as before
([R-311](R-311-spread-dread-is-given-in-any-province-the-heros-realm-doesnt-hold.md)). Where Terror already grips the
province, it adds no stack: every stack there starts its three turns again, as if laid this turn. The count of
stacks, the realm whose Terror it is and its strength stay as they were. Example: Grimfen holds two stacks of
Morvane's Terror, one fading when turn 8 begins and one when turn 9 begins. In turn 7 her hero Skarn orders Spread
Dread there: Grimfen still holds two stacks, and both now fade when turn 10 begins.

Only Spread Dread renews. Every other source of Terror (an Evil victory, and the discoveries that add to it) still lays
a new stack with its own three turns and leaves the older stacks' turns alone; at three stacks the new one replaces
the oldest ([R-530](R-530-each-stack-of-terror-lasts-three-turns-and-a-fourth-replaces-the-oldest.md)).

**Builder's readings:**

- The order renews the Terror of another Evil realm too, if that is the Terror on the province: it stays that realm's
  ([R-310](R-310-a-provinces-terror-belongs-to-the-evil-realm-whose-stack-came-first.md) keeps a province's Terror one realm's).
- The computer realms still send their lone heroes only to land free of Terror: they do not go back to renew.

**Note:** a maintainer confirmed both readings on 28 December 2026, the second for now: computer realms that renew Terror would be an item of their own, with its balance report.

In the maintainer's words: "Spread Dread should do a full reset of the terror in the province" and "Spread Dread
should add a stack if there is no terror, or refresh the stack if it is there"
