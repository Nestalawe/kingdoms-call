# R-063: Ambush and Shield Fort work against neutral defenders

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`npc-parity`](../../tests/unit/npc-parity.test.ts)

Unit abilities work against neutral province defenders exactly as against another player. Forest Wardens' Ambush silences the other side's volley whichever side attacks. A beaten Guard-heavy force keeps good order against neutrals too. (Shield Fort's condition was later redefined: [R-095](R-095-unit-abilities.md).)
