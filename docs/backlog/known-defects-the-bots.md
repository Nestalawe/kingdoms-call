# The backlog: known defects in the bots

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-961 | **The Pagan computer realms call the mist in about 4 games in 10, under the competence bar's half** (found by a full league of 2,240 games on 30 December 2026). Call the Mist, a Pagan main order, was used in 144 of 360 normal games and 154 of 360 hostile ones (99% ranges 33.3 to 47.0 and 36.0 to 49.0 in 100), clearly below the bar of 50 in 100; it is not on the bar's list. The Pagan realms win about the average (14.7 and 16.1 games in 100). Not yet known: whether a computer king misses turns where a mist would serve, or whether its bar should be lower, as for the King's Arm and Grow the Wild | Not yet assessed | – | – | – | ⬜ | | |
| KD-958 | **Three choices of the computer realms still read a hero's trained level in a school, or forget that his items may be gone** (found 29 December 2026 building batch 6 of the known defects; read in the code, not played). `botInfiltrateSchool` (`src/engine/bots/missions.ts`), which sends a caster behind the enemy's line to conjure a host, and `hisNecromancy` (`src/engine/bots/the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts`), which picks who raises the dead, read the trained level alone, so a hero whose staff gives him Necromancy is never sent. `botCastPlan` (`src/engine/bots/spellcraft.ts`) counts his items' levels even when his first order sends them to a comrade, so the cast that follows may be wasted. Fix: each asks `theSchoolLevelAHeroCastsAtAfterTheseOrders` (`src/engine/bots/strategy.ts`); a unit case each | Not yet assessed | – | Small | – | ⬜ | | |
