# R-233: A battle names a realm's garrison and a province's neutral defenders one way each

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-009 (asked in a session on 5 December, after #1018): a battle against a province's defenders names one force three ways: which words? Answer: a realm's unled garrison and a province's unled neutral defenders each get one fixed name, "the garrison of …" and "the defenders of …", always capitalised alike; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

In a battle's lines, a realm's garrison fighting with no hero to lead it is always "the garrison of <province>", and
a province's neutral defenders with no guard to lead them are always "the defenders of <province>": in the casualty
header, the repulse line and the onlookers' summary alike. Each is written with the same capital letters wherever it
stands, whether the force holds or is beaten. Example: Lady Wren's unled garrison holds Highmoor; her report and an
onlooker's both read "the garrison of Highmoor". Today the onlooker reads "the defenders of Highmoor", and a neutral
force's header reads "The defenders" when it is beaten and "the defenders" when it holds.

**Note:** Decided, not yet built: nothing changes in play. Left: the defenders' record (`TheDefendersOfAProvince`)
loses its `capitalised` flag and writes one form for each kind of force, in the case the battle report's other force
names use; the unit case's expected words follow.
