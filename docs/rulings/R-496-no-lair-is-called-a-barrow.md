# R-496: No lair is called a Barrow; guardians and items keep their names

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 433 (PR #1120's plan, 21 December 2026): do the guardians and items with "Barrow" in their names change too? Answer: 1, no: lairs only; Barrow Wight, Wraith of the Barrow, Crown of the Barrow-King and Shroud of the Barrow keep their names.
- **Enforced by:** [`no-lair-is-called-a-barrow-and-none-shares-a-barrows-name`](../../tests/static/no-lair-is-called-a-barrow-and-none-shares-a-barrows-name.test.ts)

A new world gives no lair a name with "Barrow" in it, so a player never mistakes a lair for one of an Undead realm's
barrows (R-331 to R-334). Every name a lair can be given (the guardians' categories, land and sea, the great powers'
own names, and the terrain's lair names) is free of the word, and none is one of the names a barrow is given. The five
lairs that said "Barrow" were renamed one for one, so each list keeps its length and the world's dice fall as before:
Crypt of the Nameless, Den of the Ancient Wyrm, Crypt of the Black Oath, The Keening Cairn and Overgrown Cairn.

The guardians and items whose names say "Barrow" keep them.

Example: "A Barrow Wight guards the Crypt of the Nameless."

In the maintainer's words: "Go as recommended"
