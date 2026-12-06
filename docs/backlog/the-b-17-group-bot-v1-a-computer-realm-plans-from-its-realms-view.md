# The backlog: B-17's BOT-V1, computer realms that plan from their own realm's view

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)). These are
BOT-V1's rows, in order: [group 3 of the top](README.md#3-bot-v1-each-computer-realm-plans-from-its-own-view). Its hero reads read the view
(B-17cn), on B-17cm's fix of the spied set (a maintainer's answer of 4 December). They sit under
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), and its decisions apply;
[R-043](../rulings/R-043-bots-know-what-a-player-knows.md) says what a computer realm may know. B-17bf's pull request
holds the plan. At the end, a computer realm's plan draws only on its report, the player portal and its memory as R-043
bounds it (BOT-V1), and the bots' code is built so that it cannot do otherwise (BOT-V3).

None of these rows alters the database, any player's report or the saved game's shape
([R-209](../rulings/R-209-the-bots-read-last-turns-clairvoyance-target-and-their-own-war-of-this-turn-from-their-view.md)).
Parts 2 and 3, the fixes and the code's shape, are built together (a maintainer's answer of 5 December): below.

## Part 1: the move (`refactor-only`)

Every seeded game must come out unchanged: set A, set B, each realm's report and R-043's whole-game test. A row
switches a read to the view only when both give one answer; any other read is left in place with a comment pointing at
the row that fixes it, and a row whose games differ stops. Proof: tier 0, plus tier 1 unit cases, red on a planted
fault, for changed lines that no matrix game runs.

Every row of the move is built: each is in [the finished list](finished-steps-the-new-items-b-nn-part-2.md), B-17bt
last.

## Parts 2 and 3: the fixes and the shape together, led by the compiler

A maintainer's answer of 5 December: the fixes and the code's shape are one pull request, one commit a row, in the
order of the table, its risk accepted for speed. It mixes a refactor with changes in play, against the usual rule
([CLAUDE.md](../../CLAUDE.md#rules), "One concern per PR"), by that answer.

- **The compiler finds the reads.** B-17cf's input holds only what a computer realm may read. Each bots' file then
  takes the input (B-17cg to B-17cj, no game changes): a read the view can't answer goes through one named field of
  the input, the saved game kept for the reads still to fix, so every such read is listed where it stands. Each fix
  takes its reads off that field; B-17ck deletes it.
- **One proof, at the end:** tier 0 on each commit; a unit case on a fix where one is cheap; then `npm test`, the
  browser specs, the balance report with "What changes in play" written beforehand, BOT-S's figures, and one full
  league against the bots before B-17bu. A small loss in play doesn't stop it; a competence bar that newly fails does:
  `git bisect` over the fix commits with the quick league names the commit, for a maintainer. No R-043 variation a row.
- **Forks decided beforehand:** should a fix need the turn's lines saved, they are saved in this pull request. B-17cc
  needed none: R-043 counts a battle a realm only watched, through a line, as unseen.
- `## For playtesters` in the pull request; staging from [docs/staging.md](../staging.md#when-a-change-needs-staging).
- **What #1019 and #1020 built:** #1019, B-17cf, B-17cr and the fixes first, each taking its reads straight to the
  view, then the end's proof; #1020, the heir (B-17cs), the tails of B-17cd and B-17cb, B-17ct, and most of B-17cg to
  B-17cj (the passes and most of their helpers take the input), each shape push judged by the balance matrix as no
  change. Left for a later pull request, in the same way: KD-567 (ruled by R-210), the rest of B-17cg to B-17cj, then
  B-17ck.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cg | In `strategy.ts` and `intel.ts` the input replaces the saved game. After B-17ct (#1020). Built in part by #1020: the passes and most of the helpers below them take the input, each reading the saved game through the field where it still hands it on or reads it. What is left: `intel.ts`'s strength estimates (`botBattleForce`, which the GM page also calls, and the helpers only it calls), its map and relations as the realm knows them (`botMapAsKnown`, `botRelationRaw`, `botTuning`, `botTurnCache`), `strategy.ts`'s paths (`botPathLen`, held by `botRecruitableTypes`, which may be handed no saved game), `botAtWar` and `botHasMetPlayers` (which `botResearchPick` calls, B-17cj); then the reads the switched functions make themselves. | The maintainers: no game changes | The ground for the redesign | Medium | – | 🟦 | #1020 | The shape, in order |
| B-17ch | In `movement.ts`, `war.ts` and `phase-one.ts` the input replaces the saved game. After B-17cg. Built in part by #1020: the passes and their helpers take the input, `war.ts`'s whole chain from the bots' diplomacy down among them. What is left: each file's small readers of the saved game's lists (`theTurnsOrders`, `theCharactersOf` and the like), which the passes still hand it, and the reads the switched functions make themselves. | The maintainers: no game changes | The ground for the redesign | Medium | – | 🟦 | #1020 | The shape, in order |
| B-17ci | In `specialists.ts` and `spellcraft.ts` the input replaces the saved game. After B-17ch. Built in part by #1020: the passes and their helpers take the input. What is left: each file's small readers of the saved game's lists (`theTurnsOrders`, `theCharactersOf` and the like), and the reads the switched functions make themselves. | The maintainers: no game changes | The ground for the redesign | Medium | – | 🟦 | #1020 | The shape, in order |
| B-17cj | In `missions.ts`, `economy.ts` and the diplomacy file the input replaces the saved game. After B-17ci. Built in part by #1020: the passes and their helpers take the input; the bots' diplomacy, which the turn calls with its context, makes the realms' inputs as the plan's entry point does and hands each realm its own. What is left: `botResearchPick`, which the turn calls with the saved game beside the plan; each file's small readers of the saved game's lists; and the reads the switched functions make themselves. The diplomacy file's other function, which records a human realm's war on a bot, calls no bots' helper. | The maintainers: no game changes | The ground for the redesign | Medium | – | 🟦 | #1020 | The shape, in order |
| B-17cb | Things last seen stay as last seen: owners, tax, terrain, a noted hero's realm and crown, a capital, the grave lore's province. Built in part by #1019 (holders and wealth beside only the realm's own hero, capitals, a noted hero's realm and crown, the grave lore's province, a roamer's, a march's and a distant strike's wealth) and #1020 (the rest of its list of reads: the combined assault, Spring's feint and second front, the safe step, the Earthquake, the strikes by sea and air and the blockade, a thief's garrison, a scout's ground, a raider's cloak, a spy's capital); what is left is KD-567, ruled by R-210 (a sea out of sight by the beasts its map shows). After B-17ca | Players: computer realms act on old knowledge of land as a player must | The ground for the redesign | Medium | – | ⏸ | #1019, #1020 | The fixes, in order |
| B-17ck | BOT-V3 made structural: the input's field for the saved game is deleted, and a test in `tests/static/` fails if a bots' file uses the saved game's type at all (B-17ct has moved out the helpers the rest of the engine calls with it), or if anything in `src/` but the planning entry point and the bots' diplomacy (B-17cj) builds the input; the bots' record of their choices and the kept world, both keyed by the saved game, switch with it; it is red on a planted read, and R-043's test passes. Not built in #1020: the field still has reads (B-17cg to B-17cj say which), and KD-567 is not yet fixed. After B-17ct, B-17cg to B-17cj, and the rest of B-17cb | The maintainers: a bot can no longer quietly read past its view; B-17ad3 can begin | The ground for the redesign | Small | – | ⬜ | | Last: it guards the rest |
