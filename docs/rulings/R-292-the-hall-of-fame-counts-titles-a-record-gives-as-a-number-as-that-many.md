# R-292: The Hall of Fame counts titles a record gives as a number as that many

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question (11 December 2026): a record stores a champion's titles as a number instead of a list; what does the Titles column show? Answer: count the number.
- **Enforced by:** [`the-hall-of-fames-page-on-the-values-handed-it`](../../tests/page/the-hall-of-fames-page-on-the-values-handed-it.test.ts)

A game's record normally lists a realm's titles, and the Hall of Fame counts them. Where a record gives the titles as
a number instead, the Hall of Fame counts that number as the titles held: a record of 5 adds 5 to the champion's
titles. It never shows "NaN". Example: Dun's record from an old game reads `titles: 5`; the champions table credits
Dun with 5 titles from that game.

**Note:** 22 December 2026, built for all three of the Hall of Fame's tables (the champions, the finest campaigns
and a game's standings). A record whose titles are words, not a list or a number, counts 0 titles (a maintainer's
answer of 22 December); it used to count the letters.
