# R-581: A parcel that reaches a hero who left the sender's realm is his, and the sender is told

- **Decided:** 2026-12-31, a maintainer
- **Status:** Confirmed
- **Source:** A question from the computer realms' batches (31 December 2026): a courier's parcel reaches a hero who has left the sender's realm that turn, and the sender reads nothing of it; should the parcel go back to the sender's king, or should the sender be told? Answer: tell the sender.
- **Enforced by:** [`after-the-phases-called-directly`](../../tests/unit/after-the-phases-called-directly.test.ts), [`after-the-phases-in-a-whole-turn`](../../tests/scenario/after-the-phases-in-a-whole-turn.test.ts), [`item-and-army-orders-called-directly`](../../tests/unit/item-and-army-orders-called-directly.test.ts)

A parcel sent by courier (Send Item, to another province) is handed at the turn's end to the hero it was sent to,
whatever realm he serves by then. If he no longer serves the sender's realm (he has gone over to another, or serves
none), he keeps the items, and the sender's realm reads a line saying so. The realm he serves now reads that the parcel
arrived, as any realm does.

If he has also fallen, the parcel goes to the king of the realm he last served, as a fallen hero's parcel does, and
the sender's line names that king.

Example: Duskmarch sends a Flame Sword to Sir Aldric, who goes over to Moonhold that turn. Aldric keeps the sword.
Duskmarch's report says: "The courier sent by Lady Wren with Flame Sword finds that Sir Aldric no longer serves
Duskmarch — Sir Aldric keeps the parcel."
