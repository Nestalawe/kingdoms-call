# R-102: Terror stacks three times, and Evil realms see it

- **Decided:** 2026-10-12, a maintainer
- **Status:** Confirmed
- **Source:** PR #75 items 21 and 23
- **Enforced by:** [`an-evil-realms-report-reads-the-terror-gripping-each-province`](../../tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts), [`the-player-portals-terror-note-reads-the-terror-and-its-stacks`](../../tests/page/the-player-portals-terror-note-reads-the-terror-and-its-stacks.test.ts), [`the-player-portals-map-popup-and-provinces-list-write-the-terror-note`](../../tests/static/the-player-portals-map-popup-and-provinces-list-write-the-terror-note.test.ts), [`terror-three-stacks`](../../tests/unit/terror-three-stacks.test.ts)

Terror stacks at most three times on a province (a province holding more in a running game is read as three). Evil realms see each province's Terror: in the map popup, under each of their own provinces, and as a line for a visited province they don't hold. No other crown is told.

**Note:** B-09f (2026-12-11) changed how Terror is laid and lasts: every victory lays it, and a hero slain by an Evil realm's hero leaves a stack ([R-308](R-308-an-evil-realms-hero-who-slays-a-hero-leaves-a-stack-of-terror-where-he-falls.md)); it weakens defenders only against its own realm and that realm's allies, and lasts until the province changes hands ([R-307](R-307-a-provinces-terror-goes-when-it-changes-hands.md), [R-309](R-309-terror-lasts-until-something-removes-it.md)); a province's Terror stays with the realm whose stack came first ([R-310](R-310-a-provinces-terror-belongs-to-the-evil-realm-whose-stack-came-first.md)). The three-stack cap, who sees it and this open question stand. A realm that pays the Tribute of Fear is told which of its own provinces lie under the Terror, through the tribute's line ([R-316](R-316-the-realm-that-pays-the-tribute-of-fear-is-told-which-of-its-provinces-pay.md)).

**Note:** the batch "Blight, Terror and the heroes" (2026-12-26) changed how long Terror lasts and who sees it: each stack lasts three turns ([R-530](R-530-each-stack-of-terror-lasts-three-turns-and-a-fourth-replaces-the-oldest.md)), and every realm sees the Terror on the provinces it holds ([R-531](R-531-a-realm-sees-the-terror-on-the-provinces-it-holds-and-whose-it-is-once-met.md)), so "No other crown is told" no longer stands. An Evil realm still sees every province's.

**Note:** by a maintainer's answer of 28 December 2026 an Evil realm sees another Evil realm's Terror only where it sees the province ([R-551](R-551-an-evil-realm-sees-another-evil-realms-terror-only-where-it-sees-the-province-in-skulls-of-that-realms-colour.md)).

**Open:** With the Reign of Terror discovery a stack is −25%, so three stacks are −75%. Did a maintainer mean the total capped at 30% instead?
