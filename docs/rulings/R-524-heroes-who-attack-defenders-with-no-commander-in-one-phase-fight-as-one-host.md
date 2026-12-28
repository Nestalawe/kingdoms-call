# R-524: Heroes who attack defenders with no commander in one phase fight as one host

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** A question from the batch of 26 December 2026, item 3: two heroes of a realm who march on the same province in one phase join into one host against a chieftain, but fight defenders with no commander one after the other; with no chieftains in seas and wild land ([R-521](R-521-seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain.md)) that is every guarded sea and every province of Creatures or Monsters. Leave it, or join them? Answer: they should join; it can be built in a later batch.
- **Enforced by:** [`move-order-called-directly`](../../tests/unit/move-order-called-directly.test.ts)

When two or more heroes attack the same unclaimed province in the same phase, and its defenders have no commander,
they fight one battle as one host, as they do against a chieftain's host: each hero ordered there after the first rolls
to join him, at the same chance, and one who misses attacks on his own when his order comes up. Example: Sir Aldric and
Dame Wren both march into Grimfen's three companies of Cave Trolls in phase 2; she joins him, and they fight the Trolls
together, in one battle.

In the maintainer's words: "they should join (can be done in a later batch)"
