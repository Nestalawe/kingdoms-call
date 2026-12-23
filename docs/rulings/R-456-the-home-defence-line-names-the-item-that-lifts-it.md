# R-456: The home-defence line names the item that lifts it

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A question (asked in a session on 19 December 2026, P1-23ab): five items lift a defender's host at his
  realm's capital, but the battle's line always named the Banner of the Realm. When the commander holds two such items
  (they don't stack), which does the line name: the first in his kit, none, or every one? Answer: the first such item
  in the commander's kit, with the share from its row; if the code can't tell, no item name; the maintainer's answer of
  19 December.
- **Enforced by:** [`the-battles-items-no-matrix-game-carries-keep-their-values`](../../tests/scenario/the-battles-items-no-matrix-game-carries-keep-their-values.test.ts), [`the-battle-reports-lines-read-as-plain-english-on-plain-facts`](../../tests/unit/the-battle-reports-lines-read-as-plain-english-on-plain-facts.test.ts)

The line that tells a defender's host rallying at his realm's capital names the first item in his kit, among those he
has active, that lifts the home defence, and the share it adds, from the item effect's row. Example: Lady Wren defends
her capital wearing the Mantle of the Marches: "Lady Wren's Mantle of the Marches rallies the home defence (+25%)."
When the line can't name an item, it names none: "Lady Wren's host rallies to defend the capital (+25%)."
