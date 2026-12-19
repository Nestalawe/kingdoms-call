# R-460: Turn 0's refusal of an empty seat says the next player to join takes it

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** Batch 5's question 10: Turn 0's refusal of an empty seat ([R-445](R-445-turn-0-seats-the-computer-realms-in-the-lowest-free-seats-and-refuses-a-seat-left-empty.md)) names the seat but not what the GM can do about it. What should it say? Answer: that the next player to join takes that seat (in a private game, once the GM invites one); no new control for the GM. The maintainer's answer of 19 December 2026.
- **Enforced by:** [`the-gms-turn-watcher-turn-shell-and-turn-zero-on-the-values-handed-them`](../../tests/unit/the-gms-turn-watcher-turn-shell-and-turn-zero-on-the-values-handed-them.test.ts)

When Turn 0 refuses to start because a seat is empty, its message also tells the GM how the seat is filled: the next
player to join the game takes it, and in a private game that player must be invited first. The GM gets no new control
for it. Example: "Turn 0 can't start: seat 2 of 3 is empty. A realm left the game, and no computer realm fills its
seat. The next player to join takes that seat (in a private game, once you invite one)."
