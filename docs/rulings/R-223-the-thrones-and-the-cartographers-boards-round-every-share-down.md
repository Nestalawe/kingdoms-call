# R-223: The Throne's and the Cartographer's boards round every share down

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-452 (asked in a session on 5 December, after #1018): the Throne's board rounds its holder's own share down and each rival's to the nearest, and the Cartographer's rounds to the nearest, where every other number a player is shown rounds down: which rounding do the boards show? Answer: every share rounds down; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

Every share the Throne's board and the Cartographer's board show rounds down to a whole percent, the holder's own and
each rival's alike, as every number a player is shown does. Example: on the Throne's board a made-up rival, Tarn,
holds 33.6% of the world's tax base, and so does Lady Wren's realm; both read 33%. Today Tarn reads 34%.

**Note:** Decided, not yet built. Left: the two boards round each share with the rounding-down rule (`dispFloor`);
the unit cases follow. A change in the words players read only.
