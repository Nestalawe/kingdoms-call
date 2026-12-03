# The backlog: B-17's BOT-V1, a computer realm plans from its realm's view

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)): BOT-V1's rows,
[the top's group 1](README.md#1-bot-v1-the-move-and-the-fixes), in their order. They belong to
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), whose decisions bind
them; what a computer realm may know is [R-043](../rulings/R-043-bots-know-what-a-player-knows.md). The plan is in
B-17bf's pull request. When it is done, a computer realm plans from what its report and the player portal show, and what
it remembers within R-043's limits, and nothing else of the saved game (BOT-V1); the code's shape then holds it (BOT-V3).

No row changes the saved game's shape, the database, or what a player's report shows. Each row is one pull request
from the row before. Staging is not needed: no game changes in parts 1 and 3, and in part 2 only the computer realms'
play changes, which the balance report and the league show.

## Part 1: the move (`refactor-only`)

Every seeded game stays the same: set A, set B, every realm's report, and R-043's whole-game test. Each row moves
only the reads the view answers the same way; a read the view answers differently stays on the saved game, with a
comment naming its fix row, and a game that changes stops the row. Proof: tier 0, and tier 1 unit cases for the
changed lines no matrix game reaches, each red on a planted fault.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17bg | The realm's view (`playerView`) moves from `src/views/` into the engine (`src/engine/sight/`), and the files that import it follow; the module map is made again, the import rules unchanged (a maintainer's answer of 4 December) | The maintainers: the bots can read the view; no game changes | The ground for the redesign | Small | – | ⬜ | | First: every row reads the view |
| B-17bh | The view a computer realm plans from: the turn keeps aside, in memory and not in the save, the world as the last turn ended, and reads each computer realm's view of it once a turn, without the turn's lines; `botIntel`'s province sets read it. A unit case: on a staged world (a spied province, a war without warning, a Clairvoyance watch), the view the bots plan from equals the one the realm's last report came from. The PR says that a fact learned only from a line of the last turn counts as unseen, and checks whether KD-579 goes with it. After B-17bg | The maintainers: the bots' one source of what their realm sees | The ground for the redesign | Medium | – | ⬜ | | The view the rest read |
| B-17bi | The province gates read the view (`botSees`, `botScouted`, `botKnows`, `botBelief`, `botMapAsKnown`, `botGuessDefence`, `botKnownFeatures`, `botKnowsGraves`) where it answers the same; the live owner on the border stays for B-17cb, the true land under an illusion for P1-23i. After B-17bh | The maintainers: one copy of the sight rules for provinces | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bj | The hero and realm gates read the view: who is seen (`botSeesChar`, `botVisibleCharsIn`, still returning the whole hero until B-17bu to B-17bx), `botKnownSkills`, the word of a fall, the relations as known, the Loremaster's board. After B-17bi | The maintainers: the gates' second copy of the sight rules goes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bk | Diplomacy, the concessions (`runBotConcessions`), the Reckoning's call (`runBotReckoning`) and `war.ts`'s diplomacy helpers read the view. After B-17bj | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bl | The economy (`economy.ts`) and the bots' ledger (`botLedger`) read the view. After B-17bk | The maintainers: no game changes | The ground for the redesign | Small | – | ⬜ | | The move, in order |
| B-17bm | The actions (`runBotActions`, the reads of `botCastPlan` the view gives, `botTargetTitles`) read the view. After B-17bl | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bn | The muster and Spring's orders (`phase-one.ts`: `botPins`, `botSafeStep`, Spring's steps) read the view. After B-17bm | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bo | Movement's routes, roles and wars (`strategy.ts`'s helpers, `war.ts`'s movement, `movement.ts`) read the view; split in two if it grows. After B-17bn | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bp | The specialists read the view, part 1: roles, scouts, spies, thieves and mages (`specialists.ts`). After B-17bo | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bq | The specialists, part 2: defenders, strikes, scans, chain hops and the distant strike. After B-17bp | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17br | The missions read the view, part 1: signature orders, items, consecration, rites and infiltration (`missions.ts`). After B-17bq | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bs | The missions, part 2: lairs, sea and air strikes, mastery, duel stances and pick-ups. After B-17br | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The move, in order |
| B-17bt | The dead code and the marks never set when the bots plan leave: KD-621, and KD-620's unreached branch. Proof: tier 0, the compiler and knip. After B-17bs | The maintainers: less code to read | The ground for the redesign | Small | – | ⬜ | | Ends the move |

## Part 2: the fixes

Each changes how the computer realms play, never a rule of the game, and stays its own row (a maintainer's answer of 4
December). Proof: first a variation of R-043's whole-game test that changes the fact the row fixes where the realm sees
it only in part, red on its base (it adds no vm game); a unit case; the balance report with "What changes in play"
predicted; BOT-S's figures; the quick league against the bots before it. It lands even if the bots play a little worse,
and stops only if the competence bar newly fails. Each has `## For playtesters`.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17bu | A seen rival host weighed as the report shows it, part 1, the estimates: one helper gives a seen host as its band, plus the companies the realm's spies showed (a maintainer's answer of 4 December), and `botTargetDefence`, `botEnemyChars`, `botEnemyDefence`, `botDefenceNeed`, `botPins` and the muster ask it. Fixes KD-590 and KD-612's first part. After B-17bt | Players: a computer realm judges a host it sees by its band, as a player does | The ground for the redesign | Medium | – | ⬜ | | The largest read first |
| B-17bv | Part 2: the bots' notes (`botUpdateIntel`), diplomacy, spells, raids, spies, the home threat and the ride-ins weigh the host as B-17bu does, and `botMaxEnemyStack` reads the band. Fixes KD-612's second part and KD-620's count. Its plan says what "like a player" would make the notes keep, and its cost, and asks before going beyond the realm's own choices and what its reports showed within R-043's limits (a maintainer's answer of 4 December). After B-17bu | Players: a computer realm remembers a host as the band it saw | The ground for the redesign | Medium | – | ⬜ | | After its first part |
| B-17bw | A rival commander as his realm's spies last showed him, else the assumed profile with no items or marks. Fixes KD-592 and KD-613. After B-17bv | Players: a computer realm judges a rival commander by its spy reports | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17bx | Wanderers and chieftains as the report shows them: a wanderer by his best skill, a chieftain by the assumed profile. Fixes KD-566 and KD-614. After B-17bw | Players: a computer realm judges wanderers and guards as a player can | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17by | The Broker hires only from the wanderers the realm's view lists, by what it shows. Fixes KD-615. After B-17bx | Players: a Neutral computer realm hires only wanderers a player's list would offer | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17bz | Graves only from the realm's grave lore. Fixes KD-616. After B-17by | Players: computer necromancers and infiltrators judge graves as a player can | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17ca | Four reads no report gives each read what the view gives instead. Fixes KD-617. After B-17bz | Players: computer thieves, roamers and the Reckoning's diplomacy decide on what they see | The ground for the redesign | Small | – | ⬜ | | The fixes, in order |
| B-17cb | What the report shows as last seen is read as last seen: owners, tax, land, a noted hero's realm and crown, the capital and the grave province; split in two if it grows (owners; tax, land and notes). Fixes KD-618 and KD-567. After B-17ca | Players: computer realms act on remembered land as a player would | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cc | The battles a realm heard of are those its report showed. Fixes KD-591. If it needs the turn's lines kept in the save, that is a row of its own first, for a maintainer. After B-17cb | Players: computer realms react only to battles they heard of | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17cd | The bots read all their view shows: a visited province live, revealed features, the ritual sites, the dead seen fall, graves in sight, and Clairvoyance's hero. Fixes KD-622 and KD-570. After B-17cc | Players: computer realms know as much as a player, not less | The ground for the redesign | Medium | – | ⬜ | | The fixes, in order |
| B-17ce | A rival's race only as the report shows it (a maintainer's answer of 4 December). Fixes KD-619. Then the competence bar on the full league, against the bots before B-17bu. After B-17cd | Players: computer realms weigh a rival's race gifts only where they have seen his race | The ground for the redesign | Small | – | ⬜ | | Ends the fixes |

## Part 3: the code's shape (`refactor-only`)

Mechanical. Proof: tier 0 and the compiler.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17cf | The bots' input: one type for what a computer realm may read (the view, its own realm and heroes, its memory) and write (its orders, through the door); the plan's entry takes it. After B-17ce | The maintainers: one place says what a bot may read | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cg | `strategy.ts` and `intel.ts` take the input, not the saved game. After B-17cf | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ch | `movement.ts`, `war.ts` and `phase-one.ts` take the input. After B-17cg | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ci | `specialists.ts` and `spellcraft.ts` take the input. After B-17ch | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17cj | `missions.ts`, `economy.ts` and the diplomacy take the input. After B-17ci | The maintainers: no game changes | The ground for the redesign | Medium | – | ⬜ | | The shape, in order |
| B-17ck | BOT-V3 by the code's shape: a static test (under `tests/static/`) that no bots' file reads the saved game's type, and only the plan's entry builds the input; red on a planted read. After B-17cj | The maintainers: the bots can't read beyond their view again unseen; B-17ad3 can start | The ground for the redesign | Small | – | ⬜ | | Last: it holds the rest |
