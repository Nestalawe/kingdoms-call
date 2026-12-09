# R-266: The Vow of Mercy heals the heroes of his realm and of its allies

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 215: a hero sworn to the Vow of Mercy heals every friendly hero in his province at the end of the turn; who counts as friendly? Answer: option 1, as recommended: the heroes of his realm and of the realms allied to it.
- **Enforced by:** [`after-the-phases-called-directly`](../../tests/unit/after-the-phases-called-directly.test.ts), [`after-the-phases-in-a-whole-turn`](../../tests/scenario/after-the-phases-in-a-whole-turn.test.ts)

At the end of each turn, a hero sworn to the Vow of Mercy heals each wounded hero standing in his province who serves
his own realm or a realm allied to it, himself too, by up to half that hero's full hit points. A hero of a realm at
peace or at war with his, and a wandering hero who serves no realm, are not healed. These are the same friends the
White masters' healing at the turn's end reaches. Example: Dame Elin of a Good realm, sworn to Mercy, ends the turn in a
province with Sir Aldric of her realm and Lady Wren of an allied realm, both wounded, and a rival hero of a realm at war
with hers: Sir Aldric and Lady Wren heal, the rival does not.

In the maintainer's words: "Yes build with your recommended answers"
