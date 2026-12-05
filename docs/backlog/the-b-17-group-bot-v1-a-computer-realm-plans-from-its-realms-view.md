# The backlog: B-17's BOT-V1, computer realms that plan from their own realm's view

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)). These are
BOT-V1's rows, in order: [group 1 of the top](README.md#1-bot-v1-the-fixes-and-the-shape-in-one-pull-request). Its hero reads read the view
(B-17cn), on B-17cm's fix of the spied set (a maintainer's answer of 4 December). They sit under
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), and its decisions apply;
[R-043](../rulings/R-043-bots-know-what-a-player-knows.md) says what a computer realm may know. B-17bf's pull request
holds the plan. At the end, a computer realm's plan draws only on its report, the player portal and its memory as R-043
bounds it (BOT-V1), and the bots' code is built so that it cannot do otherwise (BOT-V3).

None of these rows alters the database, any player's report or the saved game's shape
([R-209](../rulings/R-209-the-bots-read-last-turns-clairvoyance-target-and-their-own-war-of-this-turn-from-their-view.md)).
Parts 2 and 3 are built as one pull request (a maintainer's answer of 5 December): below.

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
- **Forks decided beforehand:** should a fix need the turn's lines saved, they are saved in this pull request. B-17cc
  needed none: R-043 counts a battle a realm only watched, through a line, as unseen.
- `## For playtesters` in the pull request; staging from [docs/staging.md](../staging.md#when-a-change-needs-staging).
- **What #1019 built:** B-17cf, B-17cr and the fixes first, each taking its reads straight to the view, then the end's
  proof. Left for the next pull request, in the same way: the rest of B-17cb and B-17cd, B-17cs, B-17ct,
  B-17cg to B-17cj, then B-17ck.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17ct | The bots' helpers that the engine outside `src/engine/bots/` also calls (the tax income, for one; the titles call `intel.ts`) move out of `bots/` as shared rules, where [the layers](../architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md) allow; the bots call them through their input. Measured first (#1019 counted 59 such calls at 9c98773a); the module map is regenerated and the import rules' known findings only shrink (a maintainer's answer of 5 December). After B-17cf | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order: first, so that B-17ck can forbid the saved game in `bots/` outright |
| B-17cg | In `strategy.ts` and `intel.ts` the input replaces the saved game. After B-17ct | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ch | In `movement.ts`, `war.ts` and `phase-one.ts` the input replaces the saved game. After B-17cg | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ci | In `specialists.ts` and `spellcraft.ts` the input replaces the saved game. After B-17ch | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cj | In `missions.ts`, `economy.ts` and the diplomacy file the input replaces the saved game. After B-17ci | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cb | Things last seen stay as last seen: owners, tax, terrain, a noted hero's realm and crown, a capital, the grave lore's province. Built in part by #1019 (holders and wealth beside only the realm's own hero, capitals, a noted hero's realm and crown, the grave lore's province, a roamer's, a march's and a distant strike's wealth); what is left is KD-618's list and KD-567. After B-17ca | Players: computer realms act on old knowledge of land as a player must | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cd | The bots take in everything their view holds: visited provinces as they are now, features found by exploring, ritual sites, deaths seen this turn, visible graves, the hero under Clairvoyance, and the realm's own war without warning of this turn laid over its view. Built in part by #1019 (a visited province's holder and wealth, the features in the bots' lists of features and of lairs to clear, ritual sites, the dead, the hero under Clairvoyance, the own war); what is left is KD-622's four: the land beside a visited province from the view; a visited rival province's defence, still guessed from its wealth band (`botGuessDefence`); the lairs exploring revealed, still left out of the specialists' count and `botBeatableLairIn`; and the bots' second copy of the sight rules goes (`botIntel`'s sets). The saved game's shape doesn't change (R-209). After B-17cc | Players: computer realms know what a player would, no less | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cs | A computer realm's new king is used, as [R-208](../rulings/R-208-a-computer-realms-new-king-acts-from-his-crowning-his-points-unspent.md) says: for computer realms only, the succession clears the heir's mark and leaves his 4 points unspent, so the bots move, train and give him a role; a player's heir still waits for his realm's orders. Fixes KD-586. Buildable. After B-17cq | Players: a computer realm's new king acts, where today he stands idle for life | The ground for the redesign | Small | – | ⬜ | | A bots fault the assessment of 5 December placed here |
| B-17ck | BOT-V3 made structural: the input's field for the saved game is deleted, and a test in `tests/static/` fails if a bots' file uses the saved game's type at all (once B-17ct has moved out the helpers the rest of the engine calls with it), or if anything but the planning entry point builds the input; it is red on a planted read, and R-043's test passes. After B-17ct, B-17cg to B-17cj, and the rest of B-17cb, B-17cd and B-17cs | The maintainers: a bot can no longer quietly read past its view; B-17ad3 can begin | The ground for the redesign | Small | – | ⬜ | | Last: it guards the rest |
