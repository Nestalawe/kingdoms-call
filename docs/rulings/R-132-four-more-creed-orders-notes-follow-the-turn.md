# R-132: Four more creed orders' notes follow the turn

- **Decided:** 2026-11-05, a maintainer
- **Status:** Confirmed
- **Source:** Question 41: four more creed orders' notes said otherwise than the turn: which is right? Answer: option 1, each note follows the turn. Built in PR #473 (parts a and b) and PR #474 (parts c and d).
- **Enforced by:** [`the-player-portals-copies-agree-with-the-engine`](../../tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts), [`the-player-portal-reaches-the-engine-only-through-src-shared`](../../tests/static/the-player-portal-reaches-the-engine-only-through-src-shared.test.ts)

As [R-131](R-131-the-creed-orders-notes-follow-the-turn.md): each creed order's note says what the turn will do.

Part (a), Consecrate's home: the form's home is the turn's, from the report: the capital the realm was founded on,
held or lost. Example: Queen Isolde holds her own Highmere and a captured Ashfall (tax 10); her note no longer calls
Ashfall her home. If Highmere is taken, the provinces beside it are still her home marches, as the turn counts them.

Part (b), Consecrate's limit: the king's White counts to 9, as the turn counts it. Example: King Aldric has White 7;
his note's limit is 7, not 5.

The form gives the turn's six checks in the turn's order (his realm's province; not the home marches; not consecrated
already; beside no consecrated province; he knows White; fewer than he may hold). A report written before the home and
the limit were in it (one turn at most) reads his trained White, and knows the home only while the realm holds it.

Part (c), Harvest the Field's price: the note and the treasury ledger give the price the turn takes, from the report
(nothing with Corpse-Carters). Example: Queen Isolde's realm holds Corpse-Carters; her note says 0g, not 2g.

Part (d), the Wild Hunt's term: the rite's choice says how long the beasts serve as the turn counts it, from the
report. Example: her realm holds The Long Hunt; the choice says the beasts serve "until end of the turn after next".

A report written before these figures were in it (one turn at most) gives the order's own numbers: 2g, and the next
turn.

The question was: four notes said otherwise than the turn. Option 1: "each note follows the turn". Option 2 (not
taken): the turn follows the notes.

In the maintainer's words: "(1)"

**Note:** Parts (a) and (b) changed in B-09d: the home marches and the limit went. The form's capital is still the turn's, from the report, but only while the realm holds it ([R-283](R-283-holy-ground-grows-from-the-founding-capital-only-while-the-realm-holds-it.md)); a hero's White counts as the turn counts it.

**Note:** Part (c) has nothing left to act on: Harvest the Field is no more ([R-323](R-323-any-hero-with-necromancy-casts-skeletal-armies-and-it-alone-raises-the-dead.md), B-09g), and Corpse-Carters has no effect for now ([R-324](R-324-corpse-carters-has-no-effect-for-now.md)).
