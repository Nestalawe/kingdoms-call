# R-494: A computer realm's name comes from the list for its creed and race

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Questions 429, 430 and 432 (PR #1120's plan, 21 December 2026): who writes the computer realms' names, what kind of name is one, and what happens when a list runs out? Answer: 1, Claude drafts them and the owner reads them in the pull request; 1, a realm's title in its creed's voice and its race's style; 1, a numeral is added, as before.
- **Enforced by:** [`each-creed-and-race-has-ten-computer-realm-names-of-its-own`](../../tests/static/each-creed-and-race-has-ten-computer-realm-names-of-its-own.test.ts), [`a-computer-realm-is-named-for-its-creed-and-race-and-keeps-clear-of-the-players-names`](../../tests/unit/a-computer-realm-is-named-for-its-creed-and-race-and-keeps-clear-of-the-players-names.test.ts), [`the-bots-plan-called-directly`](../../tests/unit/the-bots-plan-called-directly.test.ts)

A computer realm's name is drawn, when the game starts, from a list for its creed and its race: seven creeds and four
races make 28 lists, each of at least ten names, and no name is in two lists. Each name is a realm's title in its
creed's voice and its race's style, so a player who meets the realm can tell its creed and race from its name. One die
picks among the names of the list that no realm of the game holds yet. When every name of the list is taken, a name of
the list is picked again and the first numeral free is added. The lists are in content
(`THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE`), where the owner may strike or change any line.

Example: an Evil Orcish computer realm may be "The Black Maw Horde"; a Druidic Elven one "The Greenwood Concord". An
eleventh Evil Orcish computer realm in one game, with all ten names and more taken, becomes "The Black Maw Horde II".

In the maintainer's words: "Go as recommended"
