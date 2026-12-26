# R-513: Once a game is over, the Orders column has no order form

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), item 5: once a game is complete, the orders section of the player report should be removed, or players think they can still send orders in. The plan's question: does the whole Orders tab go, or only the live form? Answer: the live order form goes; the Orders tab stays and says the game is over; past turns' orders stay readable ([R-514](R-514-a-past-turn-shows-the-orders-the-realm-sent-that-turn-read-only.md)).
- **Enforced by:** [`the-orders-column-on-a-finished-game-and-on-a-past-turn`](../../tests/page/the-orders-column-on-a-finished-game-and-on-a-past-turn.test.ts)

Once a game is over, a realm's report has no live order form: the Orders column says "The game is over. No more orders
can be sent.", and the pill reads "The game is over", never "Waiting to start" or "Orders needed". A game is over when
its row says it is complete or the realm's report names the victor, the same test the Dispatches use. The Orders tab
itself stays, so that a past turn's orders can still be read there. Coming back from a past turn to the current one
shows the notice again, not the form.

Example: Thornmere's game ends on Turn 14 with Esterhold's Grand Design. Opening the report, Thornmere's player reads
"The game is over" where the hero orders were, and can still open Turn 9 to read what was ordered then.

In the maintainer's words: "Once a game is complete, the orders section of the player reports should be removed.
Otherwise players think they can still send orders in."
