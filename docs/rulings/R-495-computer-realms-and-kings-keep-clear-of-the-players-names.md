# R-495: Computer realms and kings keep clear of the players' names

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 431 (PR #1120's plan, 21 December 2026): should a computer realm also stay clear of the players' names? Answer: 1, yes, both: no computer realm takes a player's realm name, and no computer king a player king's first name.
- **Enforced by:** [`a-computer-realm-is-named-for-its-creed-and-race-and-keeps-clear-of-the-players-names`](../../tests/unit/a-computer-realm-is-named-for-its-creed-and-race-and-keeps-clear-of-the-players-names.test.ts), [`a-world-made-after-another-in-one-sitting-names-its-companies-as-if-it-were-the-first`](../../tests/unit/a-world-made-after-another-in-one-sitting-names-its-companies-as-if-it-were-the-first.test.ts)

When the game starts, the computer realms are named after the players' realms are known. No computer realm is given a
name a player's realm holds (a difference only in capital letters, or in spaces at either end, counts as the same
name), and no computer king is given a first name or an epithet a player's king holds. The names the GM drew up for an
earlier game in the same sitting are forgotten first, so the same dice and the same players give the same names. The
epithet is a builder's reading: the answer names first names, and the world's making already keeps back both a king's
first name and his epithet for every king.

Example: a player's realm is called "the greenwood concord", and its king is Rowan the Fair. A Druidic Elven computer
realm in that game takes another name from its list, and no computer king is called Rowan.

In the maintainer's words: "Go as recommended"
