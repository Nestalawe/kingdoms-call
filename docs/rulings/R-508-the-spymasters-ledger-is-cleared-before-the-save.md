# R-508: The Spymaster's ledger is cleared before the game is saved

- **Decided:** 2026-12-24, a maintainer
- **Status:** Decided, not built
- **Source:** Question (B-33's PR #1180, 24 December 2026): should the Spymaster's ledger be cleared before the save, or kept with each act stored as a short code? Answer: cleared before the save.
- **Enforced by:** no test yet

The Spymaster's ledger lists each act of espionage during a turn, for the Spymaster's line at the turn's end. It
matters only within its turn, so it is cleared before the game is saved: no save keeps a past turn's spying. Each act
is held as a short code, and the report writes its words. Today the save keeps the last turn's acts, as words (KD-089).

Example: Corvin's agent spies out a Highfold province in Summer; the Spymaster's line tells of it at the turn's end,
and the saved game no longer holds it.

**Note:** Decided, not yet built. Building it is KD-089.

In the maintainer's words: "Go with your recommendations"
