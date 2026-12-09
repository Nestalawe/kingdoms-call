# R-265: A Good hero with no Victor's Choice set takes Parole

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 214: each hero of a Good realm sets a Victor's Choice (Mercy, Parole or Tend the Wounded) that acts after each battle he wins as his side's commander; which does a hero take when none is set? Answer: option 1, as recommended: Parole.
- **Enforced by:** [`the-victors-choice-mercy-parole-or-tend-the-wounded-after-a-battle-won`](../../tests/unit/the-victors-choice-mercy-parole-or-tend-the-wounded-after-a-battle-won.test.ts), [`the-orders-forms-victors-choice-shows-for-a-good-realms-heroes-and-opens-on-parole`](../../tests/page/the-orders-forms-victors-choice-shows-for-a-good-realms-heroes-and-opens-on-parole.test.ts)

A hero of a Good realm with no Victor's Choice on his orders, or one the game doesn't know, takes Parole after a battle
he wins as commander: his realm earns 3g for each beaten company that drops a step. The orders form opens on Parole too.
Parole needs no room in his host and no gold, so it always acts, and it takes nothing from the beaten. Example: Sir
Aldric of a Good realm has never set his choice; he beats Lady Wren's host and two of her companies drop a step, so his
realm earns 6g.

In the maintainer's words: "Yes build with your recommended answers"
