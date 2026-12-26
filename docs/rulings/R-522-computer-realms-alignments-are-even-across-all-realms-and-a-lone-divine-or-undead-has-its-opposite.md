# R-522: Computer realms' alignments are even across all realms, and a lone Divine or Undead has its opposite

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The owner's batch of 26 December 2026, item 4: how are the computer realms' alignments dealt beside players? Answers: evenly across all the realms of the game, the players' counted; when a player holds just one of Divine and Undead, a computer realm holds the other; with no Divine or Undead player the computer realms hold both or neither; "half friends, half foes" stays only to settle a tie; one Divine and one Undead realm a game stays.
- **Enforced by:** [`the-computer-realms-alignments-are-even-across-all-realms-and-a-lone-divine-or-undead-has-its-opposite`](../../tests/unit/the-computer-realms-alignments-are-even-across-all-realms-and-a-lone-divine-or-undead-has-its-opposite.test.ts), [`the-bots-plan-called-directly`](../../tests/unit/the-bots-plan-called-directly.test.ts)

When a game with players is set up, each computer realm's alignment is dealt in turn, by three rules in this order:

1. **Divine and Undead go together.** If one realm holds one of the two and no realm holds the other, the next
   computer realm takes the other. If no realm holds either, a computer realm may take one only while two computer
   realms are still to be dealt, and the next then takes the other. So a game has both a Divine and an Undead realm,
   or neither. Never two of either.
2. **Even across all the realms.** Of the alignments it may take, a computer realm takes one that the fewest realms
   hold, the players' realms counted.
3. **Half friends, half foes settles a tie.** Among those, it takes one that evens up each player's count of computer
   realms close to his alignment and far from it. A die settles what is still tied.

With one player who is Divine and one computer realm, that realm is always Undead; beside an Undead player it is
always Divine. A game still has at most one Divine and one Undead realm.

A game of computer realms only is dealt as before: spread out, with no promise of both or neither.

A running game keeps its realms' alignments.

Example: three players are Good, Good and Divine, with four computer realms. The first computer realm is Undead. The
other three come from Druidic, Neutral, Pagan and Evil, one each; none is Good, which two realms already hold.
