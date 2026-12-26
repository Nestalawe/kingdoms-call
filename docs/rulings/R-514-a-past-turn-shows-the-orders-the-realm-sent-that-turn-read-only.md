# R-514: A past turn shows the orders the realm sent that turn, read only

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), item 11: when viewing a previous turn in the player report, the orders section should show what orders were placed during that turn, without being able to change them. The plan's questions: where are a past turn's orders kept, since a realm's orders are cleared when the turn runs? Answer: no database change; the GM page copies each realm's own orders onto that realm's snapshot of the turn. Which orders are shown? Answer: the orders as sent, saved drafts the turn played included, with the encounter plans, the declarations and the research, not the heroes' orders alone.
- **Enforced by:** [`the-orders-column-on-a-finished-game-and-on-a-past-turn`](../../tests/page/the-orders-column-on-a-finished-game-and-on-a-past-turn.test.ts), [`turn-shell`](../../tests/page/turn-shell.test.ts)

Opening a past turn in the report shows, in the Orders column, the orders the realm gave that turn, as sent and read
only: each hero's five orders and his encounter plan, under his name as that turn's report gave it, the cards for a
hero hired, raised or charmed that turn, and the realm's own choices (its declarations, the research it kept, a call
for the reckoning, ransoms, a concession). A draft the turn played is shown as the orders it was. Nothing there can be
changed, and the live order form and anything typed into it are left as they were.

When the GM page runs a turn, it copies each realm's orders onto that realm's snapshot of the turn's result, the copy
of its report kept for each turn. So the orders are kept only for turns run since this was built: an older turn, or a
turn whose snapshot is missing, says "Orders weren't kept for this turn." A turn the realm gave no orders for, or only
orders written for another turn (which the turn refuses), says "No orders were sent for this turn." A finished game
([R-513](R-513-once-a-game-is-over-the-orders-column-has-no-order-form.md)) still shows its past turns' orders.

Example: on Turn 9 Thornmere's player opens Turn 6 and reads, under "Orders — Turn 6", that Sir Calder was sent to
Redford in Spring and told to refuse duels, and that Thornmere declared war on Grimholt.

In the maintainer's words: "when viewing previous turns in the player report, the orders section should show what
orders were placed during that turn, so players can look through their previous orders (but not be able to change
them)"
