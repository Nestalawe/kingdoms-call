# R-573: Only the realm whose Terror it is knows when it fades

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 10: who is told when a province's Terror fades? Answer: only the realm whose Terror it is.
- **Enforced by:** [`a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades`](../../tests/unit/a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades.test.ts), [`an-evil-realms-report-reads-the-terror-gripping-each-province`](../../tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts), [`the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them`](../../tests/unit/the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them.test.ts), [`spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands`](../../tests/unit/spread-dread-lays-a-stack-of-the-heros-realms-terror-where-he-stands.test.ts)

The turn at whose start each stack of Terror fades is told only to the realm whose Terror it is, in the province's
popup and its report. No other realm is told: not the realm that holds the province, and not another Evil realm that
sees it. Their report does not hold the turns at all, and neither does what a computer realm plans from.

They still see the stacks and whose Terror it is, as before. The report's lines that another realm may read, or that
may speak of another realm's Terror, no longer say how long it lasts. The rulebook keeps the general rule, that each
stack lasts three turns
([R-530](R-530-each-stack-of-terror-lasts-three-turns-and-a-fourth-replaces-the-oldest.md)).

This changes [R-531](R-531-a-realm-sees-the-terror-on-the-provinces-it-holds-and-whose-it-is-once-met.md) and
[R-551](R-551-an-evil-realm-sees-another-evil-realms-terror-only-where-it-sees-the-province-in-skulls-of-that-realms-colour.md)
on this point.

Example: two stacks of Grimholt's Terror lie on Brackmoor, a province of Fernwick's. Grimholt reads "One stack fades
when turn 7 begins, one when turn 9 begins". Fernwick reads "2 stacks of Grimholt’s … all go if the province changes
hands", and no turn.
