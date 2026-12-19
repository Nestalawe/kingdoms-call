# R-223: The Throne's and the Cartographer's boards round every share down

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): the Throne's board rounds its holder's own share down and each rival's to the nearest, and the Cartographer's rounds to the nearest, where every other number a player is shown rounds down: which rounding do the boards show? Answer: every share rounds down; the maintainer's answer of 5 December.
- **Enforced by:** [`titles-at-the-turns-end-called-directly`](../../tests/unit/titles-at-the-turns-end-called-directly.test.ts), [`titles-at-the-turns-end-in-a-whole-turn`](../../tests/scenario/titles-at-the-turns-end-in-a-whole-turn.test.ts)

Every share the Throne's board and the Cartographer's board show rounds down to a whole percent, the holder's own and
each rival's alike, as every number a player is shown does. Example: on the Throne's board a made-up rival, Tarn,
holds 33.6% of the world's tax base, and so does Lady Wren's realm; both read 33%.
