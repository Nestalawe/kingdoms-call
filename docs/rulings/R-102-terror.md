# R-102: Terror stacks three times, and Evil realms see it

- **Decided:** 2026-10-12, a maintainer
- **Status:** Confirmed
- **Source:** PR #75 items 21 and 23
- **Enforced by:** [`an-evil-realms-report-reads-the-terror-gripping-each-province`](../../tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts), [`the-player-portals-terror-note-reads-the-terror-and-its-stacks`](../../tests/page/the-player-portals-terror-note-reads-the-terror-and-its-stacks.test.ts), [`the-player-portals-map-popup-and-provinces-list-write-the-terror-note`](../../tests/static/the-player-portals-map-popup-and-provinces-list-write-the-terror-note.test.ts), [`terror-three-stacks`](../../tests/unit/terror-three-stacks.test.ts)

Terror stacks at most three times on a province (a province holding more in a running game is read as three). Evil realms see each province's Terror: in the map popup, under each of their own provinces, and as a line for a visited province they don't hold. No other crown is told.

**Note:** B-09f (2026-12-11) changed how Terror is laid and lasts: every victory lays it, and a hero slain by an Evil realm's hero leaves a stack ([R-308](R-308-an-evil-realms-hero-who-slays-a-hero-leaves-a-stack-of-terror-where-he-falls.md)); it weakens defenders only against its own realm and that realm's allies, and lasts until the province changes hands ([R-307](R-307-a-provinces-terror-goes-when-it-changes-hands.md), [R-309](R-309-terror-lasts-until-something-removes-it.md)); a province's Terror stays with the realm whose stack came first ([R-310](R-310-a-provinces-terror-belongs-to-the-evil-realm-whose-stack-came-first.md)). The three-stack cap, who sees it and this open question stand. A realm that pays the Tribute of Fear is told which of its own provinces lie under the Terror, through the tribute's line ([R-316](R-316-the-realm-that-pays-the-tribute-of-fear-is-told-which-of-its-provinces-pay.md)).

**Open:** With the Reign of Terror discovery a stack is −25%, so three stacks are −75%. Did a maintainer mean the total capped at 30% instead?
