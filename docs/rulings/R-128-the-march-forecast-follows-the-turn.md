# R-128: The march forecast follows the turn

- **Decided:** 2026-11-05, a maintainer
- **Status:** Confirmed
- **Source:** Question 44: the march forecast kept a hero marching where the turn stops him: which is right? Answer: option 1, the forecast follows the turn. Built from PR #463 on.
- **Enforced by:** [`the-player-portals-copies-agree-with-the-engine`](../../tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts), [`the-order-forms-forecasts-agree-with-the-turn`](../../tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts), [`the-order-forms-later-marches-set-out-from-where-the-orders-before-them-leave-him`](../../tests/page/the-order-forms-later-marches-set-out-from-where-the-orders-before-them-leave-him.test.ts)

The order form works out where each hero will stand in every later phase, and what his marches will map, from the
orders it holds. It follows the turn, not the order as written:
1. **A Move and a Forced March read their target alike**, as the turn reads it: a compass direction is a step that
   way, and a province is named by `prov:<id>` or by its bare number. Example: Sir Aldric is given a Forced March
   north-west; his later orders are built in the province north-west of where he stood, where the turn takes him.
2. **A march the turn refuses leaves him where he is**: at a neutral realm's border, with ships over land, with too
   little lift to put to sea, or past his pace. Example: Sir Aldric leads longships and spearmen in Wendmeadow and is
   ordered east over land; his later orders, and his Search Lair, stay in Wendmeadow.
3. **A far province is one step toward it**, as the turn marches.
4. **Every cloak counts in the Explore note**, whatever its name (a Travelworn Drape is a Traveller's Cloak), and so
   does Naval 6's charting of the coast beside a sea he sails into.

Each part is an agreement case of the parity test (the last two since P1-11e13). What the report doesn't show stays a
forecast limit, pinned: a hero who joins this turn, a report older than the field a part reads, and ground the report
leaves unknown (a sea of the unknown tier reads as land, so no coast is charted beside it).

The question was: the forecast kept a hero marching where the turn stops him, read a Forced March only by a province's
number, and knew a Traveller's Cloak only by its name. Option 1: "the forecast follows the turn". Option 2 (not
taken): the forecast keeps him marching and only warns, and the turn counts only cloaks of that name.

**Note:** 22 December 2026, in PR #1103's batch "the order form and the report say what the turn does": the Explore note
reads the items a hero wears at each march (an Equip Items order earlier in the turn counts), the ships he leads as
he sails, and the realm's other heroes marching in in earlier seasons; a column of ships with foot aboard ordered
to a far coast puts to sea, as the turn sends it.

**Note:** 28 December 2026, in the batch of that date (item 4): a hero's pace follows the companies he leads from phase
to phase, as the turn's does; a Night Attack is followed as a Move is; every later march's options are built again
whenever an order or a declaration changes where he sets out from; and where the turn is expected to refuse a march, the
form says why, and where he stays. Example: Sir Aldric leaves his spearmen in Wendmeadow in the first season; his later
Moves follow his own pace of 5, not the spearmen's 2.

In the maintainer's words: "(1)"
