# R-275: A Good realm allies with no Evil or Undead realm, and such an alliance that stands drops to peace

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c, 10 December 2026, question 224: what happens to a Good–Evil or Good–Undead alliance that already stands when the rule that Good allies with no Evil or Undead realm comes in? Answer: option 1, as recommended: it drops to peace at the next turn's start, with a line to both realms.
- **Enforced by:** [`a-good-realm-allies-with-no-evil-or-undead-realm-on-every-pair-of-creeds`](../../tests/unit/a-good-realm-allies-with-no-evil-or-undead-realm-on-every-pair-of-creeds.test.ts), [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts), [`bot-diplomacy-called-directly`](../../tests/unit/bot-diplomacy-called-directly.test.ts), [`the-maps-relation-names-and-the-diplomacy-cards-buttons-on-each-state-word-for-word`](../../tests/unit/the-maps-relation-names-and-the-diplomacy-cards-buttons-on-each-state-word-for-word.test.ts)

A Good realm may not become allied with an Evil or Undead realm, whichever of the two proposes it. A Treat that would
ally them (the two realms at peace) is refused: the realm it was sent to is not courted, and the sender is told why.
Peace is still allowed: a Good realm and an Evil or Undead realm at war that both send a Treat make peace as any two
realms do. An alliance between them that already stands (from a game begun before the rule) drops to peace as the next
turn begins, and both realms are told. The Diplomacy card offers such a realm at peace only Declare War, with a note
why, and its help says so; the computer realms offer no such Treat. Every other pair of creeds may ally as before
(R-255's small games aside). Example: Queen Isolde's Good realm and Lord Morvane's Evil realm are at peace; both
propose an alliance; each is told the proposal is refused, and they stay at peace.

In the maintainer's words: "Go, as recommended"
