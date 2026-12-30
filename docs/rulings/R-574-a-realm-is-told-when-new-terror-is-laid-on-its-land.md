# R-574: A realm is told when new Terror is laid on its land

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 12: is a realm told when Terror is laid on its land? Answer: yes, in its Realm Events, with whose Terror it is only once it has met that realm.
- **Enforced by:** [`a-realm-is-told-in-one-line-a-turn-of-the-new-terror-laid-on-its-land`](../../tests/unit/a-realm-is-told-in-one-line-a-turn-of-the-new-terror-laid-on-its-land.test.ts)

When a new stack of Terror is laid on land a realm holds, its Realm Events tell it: each province, the stacks there now,
and whose Terror it is. A realm it has not met is "a realm you have not met". It is told once a turn, in one line that
lists the provinces, and only of those it still holds, with Terror still on them, as the new turn begins. The count is
the one its map then shows, without the stacks that fade as the turn begins.

Every way of laying a stack is told alike: an Evil victory (on the provinces around it too), a hero slain, and
Spread Dread. The line names no hero and does not say how the Terror was laid. It never says how long it lasts
([R-573](R-573-only-the-realm-whose-terror-it-is-knows-when-it-fades.md)); for the same reason nothing is said when
Spread Dread only renews the stacks already there
([R-534](R-534-spread-dread-where-terror-already-grips-adds-no-stack-and-starts-every-stacks-three-turns-again.md)).
Only the holder reads the line.

Example: Grimholt (Evil) wins two battles in Fernwick, a province of Esterhold's, and loses the third, so Esterhold
still holds it. Esterhold has met Grimholt, and reads: "New Terror on your land. Fernwick: 2 stacks of Grimholt's.
Armies defending there fight weaker against the realm whose Terror it is and its allies."
