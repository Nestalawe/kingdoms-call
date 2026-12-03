---
name: reviewing-the-computer-realms-turns
description: Use when a maintainer asks to review the computer realms' turns, find what the bots do badly, or propose bot changes or weights tweaks. States the size first and stops at the maintainer's limit; reads sampled turns of seeded games with `npm run claude-turn`; writes each poor choice as a finding with its aim, how sure and where to replay it; turns the findings into proposals for a maintainer.
---

# Reviewing the computer realms' turns

You read computer realms' turns as their player would, and note the choices a person would call poor. The how, with
examples: [the skill that reviews the computer realms'
turns](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-reviews-the-computer-realms-turns).

1. **State the size first**
   ([how](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#the-skill-that-reviews-the-computer-realms-turns)):
   the games, realms and turns, and the minutes at about 2 to 4 a turn. ⏸ **No limit, no start.** Stop at the
   maintainer's limit, in turns or minutes, even with turns left.
2. **Sample the turns** from the balance matrix's seeded games only (BOT-C6). For each, run `npm run claude-turn` for
   the computer realm ([its options](../../../docs/architecture/claudes-turns-the-tools-and-the-skills.md#a-realms-turn-its-report-its-view-and-the-orders-its-form-offers)),
   into the review's folder. Read `sheet.md` first, then the report, view and offered orders where it leaves a doubt,
   and `bot.json` (the orders the realm gave, and the bots' record of their choices; its plan codes and Send Item's
   target: the how-to).
3. **Read only what a player has:** the turn's folder, and the rules as the player rulebook gives them. Never the saved
   game, the engine's code or the bots' code while you judge.
4. **Write each finding:** the choice; why it looks poor, in game terms; the aim it hurts, by its name in [the
   requirements](../../../docs/explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md#what-a-better-bot-means);
   how sure (sure, likely, a hunch); and the game, seed, turn and realm, with the command that shows it again.
5. **Turn the findings into proposals:** each a bot change or a weights tweak, with what it would change in play and
   how the league would judge it.
6. ⏸ **Stop for a maintainer.** They discuss the proposals; each accepted one becomes a backlog row through
   `ordering-the-backlog`. Never edit the backlog, the bots or their weights yourself.

**Where the findings go:** `~/kc-reviews-of-the-computer-realms/<date>-<game>/findings.md` (the size, the findings,
the proposals), outside the repository, unless the maintainer names another folder. If you can't write it (a
subagent), return the findings as text for the maintainer to keep.
