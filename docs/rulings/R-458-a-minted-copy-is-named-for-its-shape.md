# R-458: A minted copy is named for its shape

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** Batch 5's question 2: boots and gloves sit in the armour's kind, so their minted copies were named from the body armour's words ("Riveted Hauberk") while their story spoke of boots. What should such a copy be called? Answer: named for its shape ("Riveted Striders", "Blackened Gauntlets"); powers unchanged; only new worlds' copies change. The maintainer's answer of 19 December 2026.
- **Enforced by:** [`a-minted-item-is-named-for-its-shape`](../../tests/unit/a-minted-item-is-named-for-its-shape.test.ts)

When the game fills a thin band of items with minted copies, a copy of boots is named as boots and a copy of gloves or
gauntlets as gloves. Its power and words are its seed's. Copies already in running games keep their names and
powers, and the body armour's names they carry are never minted again. Each such name is read as the item the copy was
minted from: its tier and words come from that item's row at each turn's start, as every true copy's do (R-457), and a
lair is not dealt a second copy of its power while the treasury has another to give. Example: a world made today holds
"Riveted Striders", whose story says "these boots eat the miles"; a game begun earlier keeps its "Riveted Hauberk" with
the same story, read as a copy of the Boots of the Wind.
