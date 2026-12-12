# R-323: Any hero with Necromancy casts Skeletal Armies, and the spell alone raises the dead

- **Decided:** 2026-12-12, a maintainer
- **Status:** Confirmed
- **Source:** Question 272 (B-09g's plan, 12 December 2026): with Harvest the Field gone, who may cast Skeletal Armies: any necromancer, as built, or only a hero serving an Undead realm? Answer: any hero with Necromancy 1 or more.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`order-dispatch-called-directly`](../../tests/unit/order-dispatch-called-directly.test.ts), [`order-dispatch-in-a-whole-turn`](../../tests/scenario/order-dispatch-in-a-whole-turn.test.ts)

The dead rise from a province's graves by the Skeletal Armies spell alone: Harvest the Field, the Undead's order that
raised a grave for gold with no magic, is gone. Any hero with Necromancy 1 or more casts the spell, whatever his
realm's creed; how many rise is [R-010](R-010-skeletal-armies-raise-count.md)'s. An order of Harvest the Field that a
running game still holds is refused in plain words ("Harvest the Field is no more: raise the dead with Skeletal
Armies."), and the turn goes on.

Example: Grimholt's Captain Vesk writes Harvest the Field at the graves of Barrowmere, and Mother Sable (Necromancy 3)
casts Skeletal Armies there in the same phase. Vesk is told the order is no more; Mother Sable raises two companies.
Fernwick's court necromancer, of Necromancy 1, raises one company at Ashvale's graves too.

In the maintainer's words: "any hero with at least one level of the Necromancy skill can cast Skeletal Armies"
