# R-530: Each stack of Terror lasts three turns, and a fourth replaces the oldest

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 16: how long does Terror last? Answer: each stack lasts three turns; a new stack does not refresh the older ones; at three stacks a new one replaces the oldest; in a running game every stack fades together, three turns after the last was laid.
- **Enforced by:** [`the-marks-on-a-province-each-read-laid-lifted-and-faded`](../../tests/unit/the-marks-on-a-province-each-read-laid-lifted-and-faded.test.ts), [`new-turn-succession-and-summons-called-directly`](../../tests/unit/new-turn-succession-and-summons-called-directly.test.ts), [`terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands`](../../tests/unit/terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands.test.ts)

Each stack of Terror lasts three turns, the turn it is laid in the first: laid in turn N, it works in turns N, N+1
and N+2, and is gone when turn N+3 begins. Each stack keeps its own count. A new stack does not renew the older ones.
A province holds three stacks at most: where three lie, a new one replaces the oldest.

What stays as it was: no battle spends Terror; each stack weakens the defenders by 10% only against the Terror's own
realm and its allies; every stack goes at once when the province changes hands
([R-307](R-307-a-provinces-terror-goes-when-it-changes-hands.md)) or a Vow of Mercy lifts it; and the Terror belongs
to the Evil realm whose stack came first, until the last stack fades
([R-310](R-310-a-provinces-terror-belongs-to-the-evil-realm-whose-stack-came-first.md)).

A running game's Terror was saved with one turn only, the turn of its last stack. All its stacks fade together, at
the start of the third turn after that one. No save is changed to get this.

This replaces [R-309](R-309-terror-lasts-until-something-removes-it.md), under which Terror never faded.

**Note:** Spread Dread is refused while any Terror grips the province
([R-311](R-311-spread-dread-is-given-in-any-province-the-heros-realm-doesnt-hold.md)), so a hero cannot yet use it to
keep Terror from running out. [R-534](R-534-spread-dread-may-be-ordered-where-terror-already-grips.md) lifts that
refusal, and is not built.

Example: Grimholt (Evil) wins at Brackmoor in turn 4 and again in turn 6, so Brackmoor has two stacks and its
defenders fight at −20% against Grimholt. When turn 7 begins the first stack fades: one stack, −10%. When turn 9
begins the second fades, and Brackmoor is free of Terror.
