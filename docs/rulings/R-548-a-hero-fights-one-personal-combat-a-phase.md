# R-548: A hero fights one personal combat a phase

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** Asked on 28 December 2026, when a maintainer wanted to confirm that each hero may only ever have one personal combat a phase, which was not the rule: should it be? Answer: option (a), yes, for every hero.
- **Enforced by:** [`pursuits-and-the-catch-roll`](../../tests/unit/pursuits-and-the-catch-roll.test.ts), [`defend-watches`](../../tests/unit/defend-watches.test.ts), [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts), [`phase-stages-called-directly`](../../tests/unit/phase-stages-called-directly.test.ts)

A hero fights at most one personal combat with another hero in a phase, whoever began it. It covers an Encounter, a
chase that ends in one, a lone hero's ambush from Defend, and a Challenge.

A hunter who catches a quarry who has already fought one that phase does not fight him: the chase waits, and goes on in
the next phase. So does the chase of a hunter who has himself fought one.

Three fights are part of something else and still happen: the duel before an army battle, a caught thief's fight, and a
failed Charm's fight.

**Builder's readings** (not in the answer; a maintainer may change them):

1. Those three do not use up the hero's one personal combat of the phase.
2. A Challenge given by a hero who has fought one that phase, or to one who has, is not fought, and its line says why.
3. A fight with a lair's guardian is no fight with a hero, and does not count.

Example: Korg and Yarrow both hunt Sir Aldric. In phase 2 Korg catches and wounds him, and neither flees. Yarrow, who
catches him later in the same phase, must wait: his chase goes on in phase 3.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
