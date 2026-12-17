# R-429: A Forced March is a Move in every way, with its chance to slip by a battle

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** Answer 133 (a Forced March acts with the Moves) and a defect, put to a maintainer with a batch: a Forced March acted before the Moves, so no defender could meet it and no battle held it. Answer: option 1, a Move in every way, plus its 50% chance to slip by a battle on arrival.
- **Enforced by:** [`phase-stages-called-directly`](../../tests/unit/phase-stages-called-directly.test.ts), [`the-order-the-heroes-act-in-a-phase-and-who-must-act-first`](../../tests/unit/the-order-the-heroes-act-in-a-phase-and-who-must-act-first.test.ts), [`move-order-called-directly`](../../tests/unit/move-order-called-directly.test.ts), [`the-order-forms-forecasts-agree-with-the-turn`](../../tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts)

A Forced March acts when the Moves do. A host on Defend rides out to meet it. A quicker enemy who enters the marcher's
province first holds him there. An unresolved battle holds him too. It can join a friend's assault, and a comrade
waiting to hand him something waits for him. What it adds is its 50% chance to slip by a battle on arrival, also one against a
host that rode out to meet it.

A march held back before it starts doesn't spend the once-a-turn use. An order the turn will refuse (a hero without March 7,
say) is no march: nobody rides out to meet it.

Example: Sir Aldric force-marches on Fernholm, and Lady Wren stands on Defend next door. She rides in first. Half the time
Aldric slips by her and no battle is fought that season; half the time they fight.

In the maintainer's words: "Go with your recommendations on all three, build all eleven"
