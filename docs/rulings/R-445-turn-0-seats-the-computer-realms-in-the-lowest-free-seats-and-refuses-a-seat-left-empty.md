# R-445: Turn 0 seats the computer realms in the lowest free seats, and refuses a seat left empty

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 19 December 2026 with the batch's plan: Turn 0 numbers the computer realms from the count of players, so an empty seat between players breaks the numbering; what if a seat is still empty? Answer: option 1, Turn 0 refuses and names the seat.
- **Enforced by:** [`the-gms-turn-watcher-turn-shell-and-turn-zero-on-the-values-handed-them`](../../tests/unit/the-gms-turn-watcher-turn-shell-and-turn-zero-on-the-values-handed-them.test.ts)

When a GM starts a game, its computer realms take the lowest seat numbers no player holds. If a seat below the
highest is still empty after that, Turn 0 does not start: the GM reads a message that names the empty seat, and nothing
is written.

Example: players hold seats 1 and 3 and the game has one computer realm: it takes seat 2. With no computer realm, the GM
reads "Turn 0 can't start: seat 2 of 3 is empty.", and how the seat is filled ([R-460](R-460-turn-0s-refusal-of-an-empty-seat-says-the-next-player-to-join-takes-it.md))

In the maintainer's words: "13: a"
