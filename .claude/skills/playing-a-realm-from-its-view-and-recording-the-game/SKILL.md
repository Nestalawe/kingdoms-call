---
name: playing-a-realm-from-its-view-and-recording-the-game
description: Use when a maintainer asks Claude to play a realm of a seeded game, or to record a game for the league to seat. States the size first and stops at the maintainer's limit; plays realm 0 of a scripted matrix game turn by turn with `npm run claude-turn`, from that realm's folder only; gives each turn's orders a reason; records the game so it replays exactly.
---

# Playing a realm from its view, and recording the game

You play one realm as its player would, from what it sees, and keep the game so it replays exactly. The how, with
examples: [the skill that plays a realm](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-plays-a-realm).

1. **State the size first** (BOT-C7): the game and seed, the realm, the turns, and the minutes as a range, at about 1
   to 2 a turn (more for many heroes). ⏸ **No limit, no start.** Stop at the maintainer's limit, even mid-game.
2. **Only seeded games** (BOT-C6): realm 0 of a matrix game `scripted-00` to `scripted-11` (a person's realm).
3. **Start:** `npm run build` once (the check boots the order form from `site/`; rebuild after a pull), then
   `npm run claude-turn -- --game <id> --realm 0 --turn 2 --record <game.json> --out <t2>` (turn 1 is the matrix's).
4. **Each turn T, the same way:**
   - Read `sheet.md` first, then `offered.json` for each target's value; `report.json` and `view.json` where a doubt
     is left. A fallen hero gets no orders.
   - Write `<oT.json>` ([its shape](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-plays-a-realm)):
     each hero's name by his id, his five phases' orders, each target a string (`""` for none), and a top-level
     `reason`, one or two sentences on why, in game terms (BOT-C4). `plans`, `heirPoints`, `discoveryChoices` and
     `diplomacy` are required: `{}` when unused. `offered.json` has the first phase's targets only.
   - Copy `<game.json>` to `<trial.json>`, then check and play:
     `npm run claude-turn -- --game <id> --realm 0 --turn T --orders <oT.json> --record <trial.json> --out <tT+1>`.
   - Read `refused.json` (its `phase` counts from 0). Anything refused (played as Defend)? Fix the orders and play
     again from a fresh copy. Nothing? `<trial.json>` becomes `<game.json>`; `<tT+1>` is the next turn's folder.
5. **Read only what the realm has** (R-043): its folders and the player rulebook (`src/kingdoms-call-rules.html`).
   Never the saved game, the engine's or the bots' code, or another realm's turn.
6. **The end:** `npm run claude-turn -- --replay <game.json>` says "the same end". The league can seat it as
   `--outside "recording <game.json>"` (BOT-C5). Say the turns played, the minutes a turn, and where the file is.

**Where the game goes:** `~/kc-games-claude-played/<date>-<game>/` (the recording, orders files and turn folders),
outside the repository, unless the maintainer names another folder.
