# R-233: A battle names a realm's garrison and a province's neutral defenders one way each

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect (asked in a session on 5 December, after #1018): a battle against a province's defenders names one force three ways: which words? Answer: a realm's unled garrison and a province's unled neutral defenders each get one fixed name, "the garrison of …" and "the defenders of …", always capitalised alike; the maintainer's answer of 5 December.
- **Enforced by:** [`the-sides-and-the-defenders-of-a-battle-against-a-province-in-the-lines-no-matrix-game-reaches`](../../tests/unit/the-sides-and-the-defenders-of-a-battle-against-a-province-in-the-lines-no-matrix-game-reaches.test.ts), [`the-views-write-each-lines-words`](../../tests/unit/the-views-write-each-lines-words.test.ts)

In a battle's lines, a realm's garrison fighting with no hero to lead it is always "the garrison of <province>", and
a province's neutral defenders with no guard to lead them are always "the defenders of <province>": in the casualty
header, the repulse line and the onlookers' summary alike. Each is written with the same capital letters wherever it
stands, whether the force holds or is beaten. Example: Lady Wren's unled garrison holds Highmoor; her report and an
onlooker's both read "the garrison of Highmoor".
