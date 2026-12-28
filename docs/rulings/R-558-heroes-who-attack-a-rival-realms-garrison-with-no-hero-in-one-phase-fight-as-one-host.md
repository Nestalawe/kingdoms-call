# R-558: Heroes who attack a rival realm's garrison with no hero in one phase fight as one host

- **Decided:** 2026-12-29, a maintainer
- **Status:** Confirmed
- **Source:** A question from building [R-524](R-524-heroes-who-attack-defenders-with-no-commander-in-one-phase-fight-as-one-host.md), which covers unclaimed land only, while the rulebook lets armies join against any defended province: may heroes also join against a rival realm's garrison that has no hero, or on unclaimed land only? Answer: let them join.
- **Enforced by:** [`move-order-called-directly`](../../tests/unit/move-order-called-directly.test.ts)

When two or more heroes attack the same province of a rival realm in the same phase, and no hero stands with its
garrison, they fight one battle as one host, as they do against unclaimed land's defenders (R-524): each hero ordered
there after the first rolls to join him, at the same chance, and one who misses attacks on his own when his order comes
up. Example: Sir Aldric and Dame Wren both march on Highmoor, held by a rival's three companies alone; she joins him, and
they fight the garrison together, in one battle.

In the maintainer's words: "Let them join"
