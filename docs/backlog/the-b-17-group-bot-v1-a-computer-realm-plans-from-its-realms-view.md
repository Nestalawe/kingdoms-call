# The backlog: B-17's BOT-V1, computer realms that plan from their own realm's view

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)). These are
BOT-V1's rows, in order: [group 1 of the top](README.md#1-bot-v1-the-move-and-the-fixes). B-17cm, a fix, comes first,
then the move from B-17cn, whose hero reads need it first (a maintainer's answer of 4 December). They sit under
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), and its decisions apply;
[R-043](../rulings/R-043-bots-know-what-a-player-knows.md) says what a computer realm may know. B-17bf's pull request
holds the plan. At the end, a computer realm's plan draws only on its report, the player portal and its memory as R-043
bounds it (BOT-V1), and the bots' code is built so that it cannot do otherwise (BOT-V3).

None of these rows alters the save's shape, the database or any player's report. One pull request a row, each on the
one before. Staging: each row decides from [docs/staging.md](../staging.md#when-a-change-needs-staging); a maintainer
may ask for it on B-17bu.

## Part 1: the move (`refactor-only`)

Every seeded game must come out unchanged: set A, set B, each realm's report and R-043's whole-game test. A row
switches a read to the view only when both give one answer; any other read is left in place with a comment pointing at
the row that fixes it, and a row whose games differ stops. Proof: tier 0, plus tier 1 unit cases, red on a planted
fault, for changed lines that no matrix game runs.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cn | Switched to the view: `botSeesChar` and `botVisibleCharsIn`, where the view answers the same (B-17bj's rest). Last turn's Clairvoyance target (KD-570) and land seen under an illusion (P1-23i) stay on the saved game, each with the row that fixes it. After B-17cm | The maintainers: no game changes | The ground for the redesign | Small | – | ⬜ | | The move's hero reads, once B-17cm is in |
| B-17bn | Switched to the view: `phase-one.ts` (`botPins`, `botSafeStep` and the Spring steps). Also: the reads #1000 and #1001 left: a garrison's companies in `botUpkeep`, a unit case for the economy's idle-phase muster, `botCastPlan`'s check of a nearby rival's holding, and `botDefenceNeed`'s own-province check (`botMaxEnemyStack` is B-17bv's). After B-17cn | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bo | Switched to the view: the routing and role helpers of `strategy.ts`, the marching parts of `war.ts`, and `movement.ts`; two pull requests if too big. After B-17bn | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bp | `specialists.ts`, first half, switched to the view: hero roles, scouting, spying, theft and mage work. After B-17bo | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bq | `specialists.ts`, second half: defence, strikes, scanning, hops along a chain, and the long-range strike. After B-17bp | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17br | `missions.ts`, first half, switched to the view: each alignment's own orders, items, consecrating, rites, infiltrating. After B-17bq | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bs | `missions.ts`, second half: lair raids, strikes by sea and by air, masteries, stances in a duel, picking things up. After B-17br | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bt | Removes the uncalled code and the turn marks that never match at planning time: KD-621, and the unreached branch of KD-620, with the unit tests that call them. Proof: tier 0, the compiler, knip. After B-17bs | The maintainers: less code to keep | The ground for the redesign | Small | – | ⬜ | | Closes the move |

## Part 2: the fixes

These change the computer realms' play, not the rules, one fix a row (a maintainer's answer of 4 December). Proof, in
order: a new variation in R-043's whole-game test that alters a fact the realm only partly sees, red on its base and
adding no vm game; a unit case; the balance report, its "What changes in play" written beforehand; BOT-S's figures; and
the quick league against the previous bots. A small loss in play doesn't stop a row; a competence bar that newly fails
does. Each carries `## For playtesters`.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cm | `botIntel` takes the spied set from the realm's view, so a computer realm's spies' provinces are last turn's, the ones its report lists. Fixes KD-623. After B-17bm | Players: the bots no longer act on a spy picture one turn staler than the report's | The ground for the redesign | Small | – | ⬜ | | First of BOT-V1's open rows, since the move's hero reads need it (a maintainer's answer of 4 December) |
| B-17bu | Visible rival hosts, first half (estimates): one helper reports such a host as its band plus whatever companies the realm's spies revealed (a maintainer's answer of 4 December), and `botTargetDefence`, `botEnemyChars`, `botEnemyDefence`, `botDefenceNeed`, `botPins` and the muster call it. Fixes KD-590 and the first half of KD-612. After B-17bh to B-17bj, and the answers A and B (in R-043 and B-17's decisions) | Players: a computer realm sizes up a host it sees from the band, like a player | The ground for the redesign | Medium | – | ⬜ | | The biggest read of the view goes first |
| B-17bv | Visible rival hosts, second half: what `botUpdateIntel` stores, plus diplomacy, spells, raids, spies, the home threat and the riders coming to a target's aid, all use B-17bu's helper; `botMaxEnemyStack` compares bands. Fixes KD-612's second half and KD-620's threshold. Also fixes KD-626 (a realm never met read as its card leaves it, neutral) and KD-628 (a concession known once the report shows it), placed here by a maintainer's answer of 4 December. Its PR first sets out what remembering "like a player" would require the notes to hold and what it costs, and asks before going past the realm's own choices and its past reports within R-043 (a maintainer's answer of 4 December). After B-17bu | Players: a computer realm's memory of a host is the band it saw | The ground for the redesign | Medium | – | ⬜ | | Completes B-17bu |
| B-17bw | A rival commander is taken from his realm's latest spy report on him, or, without one, from the assumed profile, no items or marks. Fixes KD-592 and KD-613. After B-17bv | Players: computer realms judge enemy commanders by spying, as players do | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17bx | Wanderers by their top skill and chieftains by the assumed profile, matching the report, and a visited province's guard counted as the report counts him. Fixes KD-566, KD-614 and KD-625. After B-17bw | Players: computer realms judge wanderers and guards on a player's information | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17by | The Broker chooses among the wanderers the view lists, on what it shows of them. Fixes KD-615. After B-17bx | Players: a Neutral computer realm hires from the same list a player gets | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17bz | Graves come only from the realm's grave lore. Fixes KD-616. After B-17by | Players: computer necromancers and infiltrators see graves as players do | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17ca | The four facts no report holds are replaced by what the view offers. Fixes KD-617. After B-17bz | Players: computer thieves, roamers and Reckoning diplomacy act on what is visible | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cb | Things last seen stay as last seen: owners, tax, terrain, a noted hero's realm and crown, a capital, the grave lore's province; two pull requests if needed (owners first, then the rest). Fixes KD-618 and KD-567. After B-17ca | Players: computer realms act on old knowledge of land as a player must | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cc | A realm knows of a battle only if its report told of it. Fixes KD-591. Should the fix need the turn's lines saved, that becomes its own row first, for a maintainer. After B-17cb | Players: computer realms respond only to battles they learned of | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cd | The bots take in everything their view holds: visited provinces as they are now, features found by exploring, ritual sites, deaths seen this turn, visible graves, the hero under Clairvoyance. Fixes KD-622 and KD-570. Also fixes KD-629 (the realm's own war without warning of this turn laid over its view), placed here by a maintainer's answer of 4 December. B-17cn has moved `botSeesChar` to the view where it answers the same; here last turn's Clairvoyance target leaves the saved game too, and the bots' second copy of the sight rules goes. After B-17cc | Players: computer realms know what a player would, no less | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17ce | A rival's race counts only where the report reveals it (a maintainer's answer of 4 December). Fixes KD-619. Afterwards the full league checks the competence bar against the bots as they were before B-17bu. After B-17cd | Players: computer realms apply a rival's race gifts only once they have seen his race | The ground for the redesign | Small | – | ⬜ | | Closes the fixes |

## Part 3: the code's shape (`refactor-only`)

Mechanical work. Proof: tier 0 and the compiler.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cf | A single type, the bots' input, holds all a computer realm may read (its view, its realm, its heroes, its memory) and write (orders, via the door); the planning entry point receives it. After B-17ce | The maintainers: one place defines a bot's reach | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cg | In `strategy.ts` and `intel.ts` the input replaces the saved game. After B-17cf | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ch | In `movement.ts`, `war.ts` and `phase-one.ts` the input replaces the saved game. After B-17cg | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ci | In `specialists.ts` and `spellcraft.ts` the input replaces the saved game. After B-17ch | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cj | In `missions.ts`, `economy.ts` and the diplomacy file the input replaces the saved game. After B-17ci | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ck | BOT-V3 made structural: a test in `tests/static/` fails if a bots' file uses the saved game's type, or if anything but the planning entry point builds the input; it is red on a planted read, and R-043's test passes. After B-17cj | The maintainers: a bot can no longer quietly read past its view; B-17ad3 can begin | The ground for the redesign | Small | – | ⬜ | | Last: it guards the rest |
