---
name: playing-a-realm-from-its-view-and-recording-the-game
description: Use when a maintainer asks Claude to play a realm of a seeded game, or to record a game for the league to seat. States the size first and stops at the maintainer's limit; plays realm 0 of a scripted matrix game turn by turn with `npm run claude-turn`, from that realm's folder only; gives each turn's orders a reason; records the game so it replays exactly.
---

# Playing a realm from its view, and recording the game

You play one realm as its player would, from what that realm sees, and keep the game so it replays exactly. The how,
with examples: [the skill that plays a realm](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-plays-a-realm).

1. **State the size first** (BOT-C7): the game and seed, the realm, the turns, and the minutes as a range, at about 1
   to 2 a turn (more for many heroes). ⏸ **No limit, no start.** Stop at the maintainer's limit, even mid-game.
2. **Only seeded games** (BOT-C6): realm 0 of a matrix game `scripted-00` to `scripted-11`, the one a person plays.
3. **Start the recording:** `npm run claude-turn -- --game <id> --realm 0 --turn 2 --record <game.json> --out <t2>`
   (turn 1 is the matrix's).
4. **Each turn T, the same way:**
   - Read the folder: `sheet.md` first, then `report.json`, `view.json` and `offered.json` where it leaves a doubt.
   - Write `<oT.json>` ([its shape](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-plays-a-realm)):
     each hero's name by his id; his five phases' orders by name, each target a string (`""` for none, as Defend,
     Explore or Rest; a "typed" one as the player types it); and a top-level `reason`, one or two sentences on why, in
     game terms (BOT-C4). The recording keeps it. `offered.json` gives the first phase's targets only: a later
     phase's hang on where the earlier ones take the hero, and the check judges them.
   - Copy `<game.json>` to `<trial.json>`, then check and play:
     `npm run claude-turn -- --game <id> --realm 0 --turn T --orders <oT.json> --record <trial.json> --out <tT+1>`.
   - Read `refused.json`. Anything refused (it played as Defend)? Fix the orders and play again from a fresh copy.
     Nothing refused? `<trial.json>` becomes `<game.json>`, and `<tT+1>` is the next turn's folder.
5. **Read only what the realm has** (R-043): its folders and the player rulebook (`src/kingdoms-call-rules.html`).
   Never the saved game, the engine's or the bots' code, or another realm's turn.
6. **The end:** `npm run claude-turn -- --replay <game.json>` says "the same end". The league can seat it as
   `--outside "recording <game.json>"` (BOT-C5). Say the turns played, the minutes a turn, and where the file is.

**Where the game goes:** `~/kc-games-claude-played/<date>-<game>/` (the recording, the orders files and the turns'
folders), outside the repository, unless the maintainer names another folder.
