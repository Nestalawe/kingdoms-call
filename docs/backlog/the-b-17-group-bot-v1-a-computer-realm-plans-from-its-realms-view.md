# The backlog: B-17's BOT-V1, computer realms that plan from their own realm's view

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)). These are
BOT-V1's rows, in order: [group 1 of the top](README.md#1-bot-v1-the-fixes-and-the-shape-in-one-pull-request). Its hero reads read the view
(B-17cn), on B-17cm's fix of the spied set (a maintainer's answer of 4 December). They sit under
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), and its decisions apply;
[R-043](../rulings/R-043-bots-know-what-a-player-knows.md) says what a computer realm may know. B-17bf's pull request
holds the plan. At the end, a computer realm's plan draws only on its report, the player portal and its memory as R-043
bounds it (BOT-V1), and the bots' code is built so that it cannot do otherwise (BOT-V3).

None of these rows alters the database or any player's report; B-17cd takes two marks out of the saved game. Parts 2
and 3 are built as one pull request (a maintainer's answer of 5 December): below.

## Part 1: the move (`refactor-only`)

Every seeded game must come out unchanged: set A, set B, each realm's report and R-043's whole-game test. A row
switches a read to the view only when both give one answer; any other read is left in place with a comment pointing at
the row that fixes it, and a row whose games differ stops. Proof: tier 0, plus tier 1 unit cases, red on a planted
fault, for changed lines that no matrix game runs.

Every row of the move is built: each is in [the finished list](finished-steps-the-new-items-b-nn-part-2.md), B-17bt
last.

## Parts 2 and 3: one pull request, led by the compiler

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
- **Forks decided beforehand:** should B-17cc need the turn's lines saved, they are saved in this pull request.
- `## For playtesters` in the pull request; staging from [docs/staging.md](../staging.md#when-a-change-needs-staging).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cf | A single type, the bots' input, holds all a computer realm may read (its view, its realm, its heroes, its memory) and write (orders, via the door); the planning entry point receives it. First | The maintainers: one place defines a bot's reach | The ground for the redesign | Medium | – | ⬜ | | The shape first, so the compiler lists the reads |
| B-17cg | In `strategy.ts` and `intel.ts` the input replaces the saved game. After B-17cf | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ch | In `movement.ts`, `war.ts` and `phase-one.ts` the input replaces the saved game. After B-17cg | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ci | In `specialists.ts` and `spellcraft.ts` the input replaces the saved game. After B-17ch | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cj | In `missions.ts`, `economy.ts` and the diplomacy file the input replaces the saved game. After B-17ci | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cr | A tests-only check: it fails if the kept world and a computer realm's plan disagree on a count of its own garrison or host at the turn's start (a maintainer's answer of 5 December). After B-17cj | The maintainers: the move's assumption that nothing at a turn's start changes those counts is guarded | The ground for the redesign | Small | – | ⬜ | | Guards the move before the fixes |
| B-17bw | A rival commander is taken from his realm's latest spy report on him, or, without one, from the assumed profile, no items or marks. Fixes KD-592 and KD-613. After B-17cr | Players: computer realms judge enemy commanders by spying, as players do | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17bx | Wanderers by their top skill and chieftains by the assumed profile, matching the report, and a visited province's guard counted as the report counts him. Fixes KD-566, KD-614 and KD-625. After B-17bw | Players: computer realms judge wanderers and guards on a player's information | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17by | The Broker chooses among the wanderers the view lists, on what it shows of them. Fixes KD-615. After B-17bx | Players: a Neutral computer realm hires from the same list a player gets | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17bz | Graves come only from the realm's grave lore. Fixes KD-616. After B-17by | Players: computer necromancers and infiltrators see graves as players do | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17ca | The four facts no report holds are replaced by what the view offers. Fixes KD-617. After B-17bz | Players: computer thieves, roamers and Reckoning diplomacy act on what is visible | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cb | Things last seen stay as last seen: owners, tax, terrain, a noted hero's realm and crown, a capital, the grave lore's province. Fixes KD-618 and KD-567. After B-17ca | Players: computer realms act on old knowledge of land as a player must | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cc | A realm knows of a battle only if its report told of it. Fixes KD-591. Should the fix need the turn's lines saved, they are saved here. After B-17cb | Players: computer realms respond only to battles they learned of | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cd | The bots take in everything their view holds: visited provinces as they are now, features found by exploring, ritual sites, deaths seen this turn, visible graves, the hero under Clairvoyance. Fixes KD-622 and KD-570; also KD-629 (the realm's own war without warning of this turn laid over its view). Last turn's Clairvoyance target and the realm's own war of this turn leave the saved game, and the bots' second copy of the sight rules goes. After B-17cc | Players: computer realms know what a player would, no less | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17co | `botPassable` and `botIsEdge` take a province's holder from the view's list of the realm's own provinces, not the map's memory (a maintainer's answer of 5 December). Fixes KD-630. After B-17cd | Players: a computer realm no longer marches through land it has lost as through its own | The ground for the redesign | Small | – | ⬜ | | Beside B-17cd, by that answer |
| B-17cp | `botAllyNear` counts an ally's host by its reported size, as a rival's is (a maintainer's answer of 5 December). After B-17co | Players: computer realms weigh an ally's help as a player can see it | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17cq | An unseen company has one value, 6, the defence weight's: #1015's helper drops from 8 to 6 (a maintainer's answer of 5 December). After B-17cp | Players: computer realms value a company they can't see the same way everywhere | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17cs | A computer realm's new king is used: the heir's mark is cleared for every realm, so the bots move, train and give him a role. Fixes KD-586 (a maintainer's answer of 5 December). After B-17cq | Players: a computer realm's new king acts, where today he stands idle for life | The ground for the redesign | Small | – | ⬜ | | A bots fault the assessment of 5 December placed here |
| B-17ce | A rival's race counts only where the report reveals it (a maintainer's answer of 4 December). Fixes KD-619. Then the full league checks the competence bar against the bots as they were before B-17bu. After B-17cs | Players: computer realms apply a rival's race gifts only once they have seen his race | The ground for the redesign | Small | – | ⬜ | | Closes the fixes |
| B-17ck | BOT-V3 made structural: the input's field for the saved game is deleted, and a test in `tests/static/` fails if a bots' file uses the saved game's type, or if anything but the planning entry point builds the input; it is red on a planted read, and R-043's test passes. After B-17ce | The maintainers: a bot can no longer quietly read past its view; B-17ad3 can begin | The ground for the redesign | Small | – | ⬜ | | Last: it guards the rest |
