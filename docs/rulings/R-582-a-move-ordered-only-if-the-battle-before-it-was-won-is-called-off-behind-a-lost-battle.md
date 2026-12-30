# R-582: A Move ordered "only if I won the battle before it" is called off behind a lost battle

- **Decided:** 2026-12-31, a maintainer
- **Status:** Confirmed
- **Source:** A question from the computer realms' batches (31 December 2026): a Move ordered behind a lost battle still marches, from wherever the host was thrown back to, and attacks again; should it? Answer: a tick-box on the order. The player ticks "only if I won", and the Move is dropped that turn if the fight before it was lost; unticked, play is as before.
- **Enforced by:** [`phase-stages-called-directly`](../../tests/unit/phase-stages-called-directly.test.ts), [`each-general-of-a-battle-is-noted-as-having-won-or-lost-it`](../../tests/unit/each-general-of-a-battle-is-noted-as-having-won-or-lost-it.test.ts), [`move-orders-in-a-whole-turn`](../../tests/scenario/move-orders-in-a-whole-turn.test.ts), [`the-order-forms-move-has-a-box-only-if-he-won-the-battle-before-it`](../../tests/page/the-order-forms-move-has-a-box-only-if-he-won-the-battle-before-it.test.ts), [`the-player-portals-game-lists-save-and-submit-on-the-values-handed-them`](../../tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts)

A Move on the order form has a tick-box, "Only if I won the battle before it". Unticked, the Move is played as it
always was. Ticked, the turn asks, as the Move's season begins, how the hero's last battle this turn ended:

- **Lost:** the march is called off. He Defends where he stands that season, as every cancelled march does, and his
  realm alone reads a line saying so.
- **Won, or no battle before it this turn:** he marches as ordered.

"His last battle" is the latest battle between hosts he fought in this turn as a general, in an earlier season or
fought again as this season opened: as the attacker or the defender, as the commander or with his companies in a
friend's host. A duel and a fight with a lair's guardian are not battles. A battle his side won that still leaves the
beaten host in the province holds him there by the older rule (a host locked in an unresolved battle can't march away).

The box is the order's extra choice (`only-if-won`), which a Move never used, so an order's shape is unchanged. The
turn reads the mark on a Forced March too (a Move in every way, R-429), though its field shows no box. The computer
realms never tick it.

Example: Duskmarch's king loses at Greyford in Spring with 3 companies left and is thrown back to Duskmarch. His Summer
Move into Moonhold's capital is ticked: it is called off, and he holds Duskmarch. In Summer Moonhold attacks him there
and he wins. His ticked Autumn Move marches.

**Open:** The maintainer's answer gave the box and its effect. These points are an agent's reading of it, sent to the
maintainers on 31 December 2026: the battle that counts is his latest this turn (not any lost battle, and not only the
season before); with no battle before it the Move marches; duels and lair guardians don't count; a battle lost as the
defender counts; the mark is read on a Forced March, whose field shows no box; a march called off becomes a Defend, told to his realm
alone; a battle lost earlier in the same season, after the season's
marches are settled, doesn't call the march off.
