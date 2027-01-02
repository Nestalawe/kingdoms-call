# The backlog: the top's group 1, the overnight runs pass

Part of [the top, in order](README.md#the-top-in-order) of [the backlog](README.md). The group is done: a maintainer
counts it as done (an answer of 2 January 2027). Its aim was every test green at the full run's size (`KC_FULL=1`) on
30 new seeds.

**The record the answer rests on:** the 35 full overnight runs from 30 December 2026, 23:12 UTC, to 1 January 2027,
21:18 UTC, on GitHub. Each drew its own seed at random, and the 35 seeds all differ.

- **31 are green:** 29 started by hand and 2 scheduled. They are not in a row, nor all on one commit.
- **4 are red,** each for a cause that is now mended:
  - Run 52876573199 (seed 4078145045): the leak check failed a report that was right. Mended by #1308.
  - Run 52915968566 (seed 1146185361): a test of the mutant scorer ran out of time on Windows. Mended by #1311.
  - Run 53020302316 (seed 2249127739): a computer fighter left for a lair before he struck a rival hero. Mended by
    #1313.
  - Run 53102672958 (seed 105308100): a Neutral computer realm's host attacked a rival king without word of him.
    Mended by #1314.

A test that an overnight run turns red from now on gets its `KD-` row in
[Not yet assessed](README.md#not-yet-assessed). Where the game is right and the test is wrong, the fix makes the test
set up what it reads, and never pins it to a seed, runs it again or gives it more time
([the same answer every time](../../tests/README.md#the-same-answer-every-time)).
