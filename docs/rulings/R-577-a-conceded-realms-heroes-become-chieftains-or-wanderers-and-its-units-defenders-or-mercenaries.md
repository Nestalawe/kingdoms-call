# R-577: A conceded realm's heroes become chieftains or wanderers, and its units defenders or mercenaries

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 8: what becomes of a realm's heroes and units when it concedes? Answer: as below; at sea, a hero with units in a sea the realm holds becomes its chieftain.
- **Enforced by:** [`a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody`](../../tests/unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts), [`a-realm-that-concedes-leaves-the-world-before-any-hero-moves`](../../tests/scenario/a-realm-that-concedes-leaves-the-world-before-any-hero-moves.test.ts)

When a realm leaves the world ([R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)):

- **Units with no hero** stay as the defenders of a province it held. Anywhere else they become mercenaries there.
- **A hero leading units in a province it held** becomes that province's local chieftain, with those units.
- **Several such heroes in one province:** the one with the largest army is chieftain. The others become wandering
  heroes, and their units join the defenders. The largest army is the one with the most units,
  then the strongest; the chieftain leads every defender there.
- **A hero leading units anywhere else** becomes a wandering hero, and his units mercenaries there.
- **A hero leading no units** becomes a wandering hero where he stands.
- **At sea:** in a sea the realm held, a hero with units is its chieftain. In any other sea everyone comes ashore on the
  nearest land first, and the rules above apply there. A hero with no units comes ashore from a sea it held too.
- **A hero held captive** goes free where he stands, a wandering hero. One charmed by another realm wanders when the
  charm ends.
- **What can't be hired:** skeletal units that would be mercenaries crumble
  ([R-215](R-215-a-skeletal-company-that-flees-or-is-stranded-crumbles-to-a-grave.md)). The beasts of a Wild Hunt go back to the wild
  ([R-440](R-440-the-wild-hunts-beasts-return-to-the-wild-when-the-hero-who-bound-them-falls-or-flees.md),
  [R-545](R-545-a-captives-wild-hunt-beasts-return-to-the-wild-too.md)).

A wandering hero keeps his items and his skills. He can be hired from the next turn, as a hero his
realm releases can.

A chieftain at sea doesn't go against [R-521](R-521-seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain.md),
which says how a new world is made: no sea starts with one. This one comes from a realm that conceded.

Example: Thornwick concedes. Sir Bren, with three companies in Thornwick's own Elder Howe, is now its chieftain. Dame Isa,
with two companies in Vellmoor's land, wanders, and her companies are for hire there.

**Note:** a maintainer confirmed on 30 December 2026 the readings on the largest army and whom the chieftain leads, on a hero
at sea with no units, and on when a wanderer can be hired.

In the maintainer's words: "any armies they controlled that were not being led by a hero should stay in the province they
are in as garrisoned units (if the realm controlled the province), or turned into mercenaries (if they didn't own the
province they are in). Any heroes controlled by the conceding realm should turn into wandering heroes, unless they were
leading army units and were in a province controlled by the conceding realm, in which case they turn into local chieftains
guarding the province they are in."
