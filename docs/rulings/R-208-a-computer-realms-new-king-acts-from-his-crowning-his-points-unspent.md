# R-208: A computer realm's new king acts from his crowning, his points unspent

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** Question 201 (2026-12-05, #1019): when a computer realm's king falls, does his heir act at once? Answer: option 1, the heir's mark is cleared for computer realms only, at the succession, and his 4 points stay unspent; the maintainer's answer of 5 December, evening.
- **Enforced by:** [`new-turn-succession-and-summons-called-directly`](../../tests/unit/new-turn-succession-and-summons-called-directly.test.ts)

When a realm's king falls, the turn crowns his heir and marks him as a new king waiting for his realm's word. A
player's next orders give that word: they name the heir, choose his temper and spend his 4 skill points, and the mark
goes. A computer realm sends no such orders, so it needs the mark cleared another way: the succession clears it for a
computer realm alone. Its heir keeps the name, temper and skills the crowning gave him, and his 4 points stay
unspent. From the next turn the bots move him, train him and give him a role like any other hero. A player's realm
is unchanged: its heir waits for its orders as before. Example: the computer king of a made-up realm, Harrowmere,
falls in turn 9; from turn 10 his heir marches out of the capital, where today he never leaves it.

**Note:** Built by B-17cs: the succession leaves a computer realm's new king unmarked, his points unspent, and its
test crowns a player's heir beside him in the same turn to show the player's is still marked.
