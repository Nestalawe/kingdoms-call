# R-278: A Good realm and its ally earn gifts of friendship each allied turn

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c, 10 December 2026, question 227: what do a Good realm and its ally earn from their alliance? Answer: the maintainer's own: gold each turn from the turn after they ally, 2g the first allied turn, rising 2g a turn, with no cap.
- **Enforced by:** [`a-good-realm-and-its-ally-exchange-gifts-of-friendship-each-allied-turn`](../../tests/unit/a-good-realm-and-its-ally-exchange-gifts-of-friendship-each-allied-turn.test.ts), [`the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key`](../../tests/unit/the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key.test.ts)

Each realm of an alliance with a Good realm earns gold at the tax collection of every turn, from the turn after they
ally: 2g its first allied turn, 4g its second, 6g its third, rising 2g a turn with no cap. The ally earns it whatever
its creed; two allies neither of which is Good earn none. A realm allied with two Good realms earns a gift from each. An
alliance that ends stops the gifts, and a new one starts again at 2g. Neither realm earns while either is eliminated.
The save keeps the first turn of each alliance (version 3); an alliance of a game saved before the rule counts from
the first turn after the upgrade, which pays 2g. The realm's report counts next turn's gifts in its tax income, as a
line of their own. Example: Queen Isolde's Good realm and King Bram's realm ally at the end of turn 4; each earns 2g
in turn 5, 4g in turn 6 and 6g in turn 7.

In the maintainer's words: "the gold starts at 2g per turn, then increased by 2g each turn. i.e. 2g for the first turn, 4g for the second, 6g for the third etc"
