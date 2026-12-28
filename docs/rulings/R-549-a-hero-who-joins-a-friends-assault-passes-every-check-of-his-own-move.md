# R-549: A hero who joins a friend's assault passes every check of his own Move

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: which of a Move's checks must a hero pass to join a friend's assault? Answer: option (a), every check his own Move would face.
- **Enforced by:** [`move-order-called-directly`](../../tests/unit/move-order-called-directly.test.ts)

A hero ordered to march on the province a friend attacks may join that assault only if his own Move could take him there:
he has a movement point of the right kind left, the way by sea or land is open to him, no border closes it, and no
battle holds him where he stands. One who fails a check makes no roll to join, and stays where he is.

This is about the step into the province. A battle itself needs no movement point: a hero with none left still fights
when he is attacked, when enemy hosts stand in his province, and in an unfinished battle.

Example: Bren has no movement points left in Ashfen. Wren attacks Thornwick next door, where Bren was ordered to march:
Bren stays behind. When Korg then attacks Ashfen, Bren fights.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
