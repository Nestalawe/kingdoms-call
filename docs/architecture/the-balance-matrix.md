# The balance matrix

`npm run balance` (`tools/balance/`, P1-02a; its games and figures are in
`tools/the-seeded-games-their-setup-and-their-figures/`, shared with the league and Claude's tools) plays 60 seeded games in the GM portal and compares them, game by game,
with the committed baseline in `balance/baseline/`. It answers "did this engine change change anything, and how
much?". Then it plays them again with every realm's report (below). It isn't part of `npm test` or `npm run check`: it
takes about 40 s on 14 cores (20 s for the page's games, 17 s for every realm's report).

- **The games** (`matrix.ts`): 48 all-bot games (3 to 6 realms, each on its rung of the map ladder ×
  sea 20% or 50% × normal or hostile bots × 3 seeds, races and alignments rotating; up to 30 turns, which almost
  every game needs to reach the Reckoning) and 12 with a **scripted realm** (`scripted.ts`): one realm
  held by the runner, which chooses its orders from the saved state each turn, with no randomness, and sends them as
  the player portal sends them: every field of the portal's payload, five orders for every hero its report
  lists, a plan for every living hero, in the form's names, and only what the form offers. It does what bots don't:
  war on the nearest realm it has met, Encounter Character after the nearest enemy it sees (the armed king is the
  chaser, so the chase meets battles), a plan for every hero varied by hero and turn (tactics, a pre-battle school, a
  battle cry, each duel stance, an Evil realm's doctrine), and, since P1-15e3, an order for every spare hero (one
  who isn't chasing or recruiting) of those the form offers him where he stands, by hero and turn: Spy on a wandering
  hero or a rival beside him, Hire Hero (a wanderer who will serve, with his card and its plan), a mastery at its
  level, Search Lair (a Weak lair his realm knows there, with the province it was planned in), Research (Sage 1),
  Practice Skill, Explore or Rest; and once a game, in the orders for turn 6, Release Hero for its first unarmed hero
  if it has three or more. The payload is a typed copy of the portal's
  (`the-orders-the-player-portal-sends.ts`), held to it by
  `page/the-scripted-realm-sends-what-the-player-portal-sends.test.ts`. Its report is hashed too: an all-bot game
  writes none. The run fails if Encounter Character never happens in a set's games. A chase held by an unresolved
  battle is still counted in them and printed ("Scripted cases: …"), but the games meet it only by luck (none in
  P1-15e3's), so since P1-15e2b it is required of a named scenario instead (below): every `npm run balance` plays
  `a-chase-held-by-an-unresolved-battle` first, on this site or `KC_SITE`'s, and fails if it misses (not with
  `--only`, nor when a scenario is named).
- **The invariants after every turn** (`lib/invariants.ts`, P1-04b), as in the turn fuzz (`simulation/whole-games-on-random-orders-…`), and the **report-leak check**
  on the scripted realm's report (`lib/report-leaks.ts`, P1-04c): a breach fails the game with its turn, the check and
  what broke ([how the tests reach the site](how-the-tests-reach-the-site.md#how-the-tests-reach-the-site)). They only read: the games are identical with them and without.
  The invariants add about 11 ms a turn (about 13 s of work over set A, 1 s on 14 cores).
- **The save's check fails a game** (P1-15e1, `tools/balance/a-game-fails-on-the-save-check.ts`): after every turn,
  a `[Save check]` line in its GM log (the check of the save the turn loaded, P1-15d: what the turn before wrote that
  the saved state's schema refuses) fails the game with `turn N:` and the places it names; after the last turn, so is
  the check of the last save, which no turn loads (`upgradeGameState` from `src/`, on a copy: a game's end is written
  by its last turn). With `KC_SITE` the line is that copy's and the last save's check this checkout's. Not an
  invariant: `checkTurn` also runs on the staged worlds of the turn fuzz and the fixtures test, which lack what Turn 0
  adds. A place found on `main` whose fix waits gets its backlog row and is let through by a narrow entry (one path and kind) in
  its `KNOWN_PLACES_THE_SAVE_CHECK_FINDS`, empty today; its fix removes the entry. Since the scripted realm sends what
  the portal sends, the matrix also sees what a human realm's plans and orders save (a plan's duel stance
  and doctrine, with no bot's marks), but only for the orders it gives: since P1-15e3 those above, so also Release
  Hero's `_releasedBy` and a spied hero's entry. Not the orders it never gives (Cast Spell, the item orders, the
  masteries that need a target, the Grand Design, the raise and charm cards) nor a mastery no scripted hero reaches
  the level of.
- **One fresh page per game** (`tools/balance/play.ts`), booted through `lib/boot.ts` with an explicit `seed` and
  `now`, in manual turn mode, stopping at the Reckoning. Games run side by side, one worker process per core
  (`--jobs N` to change it). The results are identical one game at a time and many side by side, and on a second
  run.
- **Exact:** per game and turn, 12-character hashes (`hash.ts`) of the saved state without its prose,
  the prose on its own, the GM log's structure and its text, the telemetry, the scripted realm's report
  (structure and text apart; per section over the game), and **every write** the turn sends to the database
  (`writes`, P1-02c: `tools/balance/writes.ts`). The games play on the typed fake of the GM's world
  (`lib/fake-db.ts`, since P1-17s1), and that last hash is every call to the page's `Db` that writes or calls a
  database function, in order, with its area, function and arguments, so a changed argument (the turn a save waits
  on, a field dropped from the save's `meta`), a row left out or two writes swapped show even when nothing in play
  changed. The recorder wraps the `Db` the page is handed, before the page boots, and copies each write as it is
  called; a call is a write when a query it runs on the fake is one. Reads aren't recorded. Left out: the fake's
  ids and stamps, the build stamp, and clock readings (the pinned clock moves on at each reading). In the writes,
  the JSON held as a string (`game_state`, `turn_report`, a report handed whole) is parsed first so this reaches
  inside, and words are left out as in the other play hashes. Recording adds about 1.5–2 s on 14 cores.
  A baseline from before a column was added reads with it not kept: never a difference, and `npm run balance`
  refuses to compare with it.
- **Statistics** (`stats.ts`), per game, from the telemetry and the GM log: battles (attacker win % by
  kind, terrain and the realm side's leading unit type; units lost), lairs by grade, heroes' deaths by how, spells by
  school, realms at turns 10 and 20 and at the end, items, titles, game length and how it ended, chases (the GM log's
  lines found by the kind each is stored with, not by their words).
- **The noise rule** (`paired.ts`): the two runs paired by seed, each statistic's change with its 95%
  and 99% ranges from resampling whole games 2,000 times (fixed resampling seed): "clear change", "possible change",
  "within the noise" or "too few to tell". The overall answer looks only at the bot games' headline statistics, with
  the bar raised for their number. `balance/baseline/noise.json` is the same matrix on other seeds, set B. On made-up
  unrelated games (`unit/balance-paired.test.ts`) the rule must call a zero or tiny difference no change, find a real
  one, and measure their spread as it is worked out by hand; never on the committed games, whose answer hangs on luck.
- **Every realm's report** (`tools/balance/every-realm.ts`, P1-12a1; P1-12's Decision 1): the matrix hashes only the
  scripted realm's report, so a bot realm's report, and so most of what perception does, was never compared. The second
  half plays the same games again in the engine's bare `vm` (`lib/engine.ts`, one worker process per core), each the
  matrix's own game (the set-up, seed, scripted orders and the shell's work around a turn: `lib/matrix-game.ts`), with
  a report for every realm every turn, bots' too (`lib/scenario-in-the-vm.ts`'s `reportEveryRealm`: built from copies
  of the slot rows, after the turn is saved). It checks that each turn's saved state hashes as the page's did (the
  turns are untouched), runs the leak checks on every realm's report (the audience check among them, on the turn's
  events, as their lines keep them in memory: `recordTheEvents`, P1-12b3, B-18b), and hashes each report, play and words apart,
  against `balance/baseline/reports.json` (both sets: about 5,800 reports a set). A difference names the game, the
  first turn, the realms and the report sections. It reads `src/`, so with `KC_SITE` it isn't played: its fail-first
  proof is a planted copy of the branch. `--out FILE` writes its run beside FILE (`every-realm.json`), and the balance
  report says in one line whether every realm's report is identical to the base branch's.
- **Each alignment ability's use, counted by its key** (`the-count-of-each-alignment-abilitys-use-by-its-key.ts`,
  B-17c): the every-realm half counts, per realm per game, the uses of each of the 51 alignment abilities, by one typed
  rule a key (`satisfies Record<AlignmentAbilitySlug, …>`: a new ability with no rule doesn't compile): a line's kind
  (from where the line names the realm: a battle's lines name the attacker's realm first, the defender's second; the
  Terror doctrine's two lines, whose fact names no realm, from the saved world's Terror mark on the line's province), an
  order that takes effect (each line its order writes when it does, for its actor's realm: a line the turn writes when
  it refuses the order is no use, A14), a fact, the state after the turn, or once at the set-up. A use is an act or the
  ability's own effect; three are typed stand-ins (what the world holds where the ability could act: the risen dead
  held, beasts led without the Druid), not uses. Only a realm of the ability's alignment counts (an Undead hero in a
  duel: his own). It reads kinds, facts and state, never words (BOT-S6). One is "not countable yet": the home of the wild (its
  strength line names no side: KD-533). The counts ride on each game's result (`abilityUses`);
  the bots' statistics (below) take them into the baselines.
- **The bots' statistics** (B-17d, BOT-S1 and S2: [below](#the-bots-statistics-by-alignment-and-race)): each bot
  realm's figures a game, summed by its alignment and by its race, as slices the noise rule judges.
- `KC_SITE` plays another copy of the site. `-- --set B` plays the noise set; `-- --only bots-03,scripted-01` plays
  some games; `-- --out <file>` writes the run in the baseline's form, e.g. to compare two runs.
- When a change is meant to change play, or a realm's report, `npm run balance:update` rewrites the baselines (both
  sets, and both sets of `reports.json`); commit them with it.
- **In CI** (the `balance-part` and `balance` jobs in `ci.yml`, P1-02b; `ci` needs both). Each job's first step,
  `tools/balance/engine-paths.ts`, runs in plain Node before `npm ci`. It compares the commit with a pull request's
  base, or, in `deploy.yml`'s run on `main`, with the commit before the push. If no **engine path** changed, the job ends
  there. The engine paths are what the matrix loads, and only that (a maintainer's decision of 3 December 2026): the GM
  portal and every script its page loads, the data file, `tools/balance/` with the games' library, `tests/balance/`,
  the helpers in `lib/` the matrix loads, and the tools it runs on (`package-lock.json`, `.nvmrc`: a jsdom or Node bump
  can change the games). `tests/static/harness.test.ts` walks the imports from the matrix's entry points (its two
  commands, the workers they start and the named scenarios), through the libraries and the helpers, a side-effect
  import too, and is red when a file they load is off the list, or when a tool or helper is on it that the matrix
  never reaches. The league, the tuning tool and Claude's tools run only by hand, so a change to them alone plays no
  matrix. The committed recording in `tests/balance/recordings/` is Claude's tools', not the matrix's, but stays an
  engine path with its folder. The runner refuses to
  play if its page loads a file that isn't on the list. Otherwise three `balance-part` jobs side by side each play a
  third of set A on the page and for every realm's report (`npm run balance -- --shard 2/3 --out
  FILE`; part 1 plays the required scenarios too), and judge nothing; the `balance` job joins them (`--join DIR`,
  `tools/balance/parts.ts`) and judges them as one run, with every check above, so it fails if any game differs from
  the committed baseline: commit the new baseline with a change that is meant to change play. A joined run's `--out`
  files are byte for byte one unsplit run's. A pull request labelled `refactor-only` fails at the first step of each
  job if it changes `balance/baseline/` at all. CI plays
  only the branch: the base branch's figures are its committed baseline. Adding or removing a label runs CI again.
- **The balance report** (`tools/balance/report.ts`, `npm run balance:report`, P1-03a). On a pull request the
  `balance` job compares its games with the base branch's committed baseline, game by game, and writes the report CI
  posts as a comment (`.github/workflows/balance-report.yml`, run when CI finishes; it runs only the default branch's
  `tools/github/balance-comment.ts`, never the pull request's code). The report first names the **class of change**:
  - **no change:** every game identical (a pure refactor);
  - **wording only:** every game played out the same (the state, the log's structure, the telemetry, the results, the
    scripted realm's report structure), and only words differ (if the database writes changed too, it says so);
  - **writes only**: every game played out the same, in the same words, and only what the turns wrote to the
    database differs. Nothing in play changed; it lists the games and the first turn that wrote differently, and
    replays nothing. That's expected only of a change to how the game saves: a move of these writes that keeps what
    they send must come out "no change";
  - **a reshape:** at least 90% of the games played out differently (`RESHAPE_SHARE`), as when the order of the dice
    changes, counting the games still being played at the first turn any game differs (a change from turn 18 can't
    reach a game that ended at 15). Every game differs, so it's judged as a whole, by the strict overall answer, which
    must be "no meaningful change";
  - **a rule change:** fewer games played out differently, and the rest are identical. It's judged by where the
    changed games first differ and by every figure and slice beyond the noise, so a change confined to one slice
    still shows in the verdict.

  Then: where the changed games first played out differently (up to 12, replayed on both sides to their first
  differing turn: the base's side on a copy of its site from `git archive`, through `KC_SITE`), the figures that
  moved, biggest first, each with one fixed label (`labels.ts`), the slices that moved, and how sure
  each is. With no report (no engine path changed, or the job stopped first) the posting workflow says so in an
  earlier report's comment, and posts nothing on a pull request that never had one. It also warns (never blocking)
  while a pull request whose report isn't "no change" or "writes only" has no "What changes in play" section. A base
  baseline without a column is compared on the rest, and the report says what wasn't compared.
- **Named scenarios** (`npm run balance -- <scenario>`, `tools/balance/scenario.ts`, P1-03c). A scenario measures one
  rule's direct effect in one staged scene; the matrix measures the knock-on effects in whole games. Each is a file in
  `balance/scenarios/`: a scene staged through `lib/scenario.ts`, its number of runs (400), and the figures it
  reports, named and labelled as the matrix's statistics. Run *n* plays on a fresh page with seed *n* and the matrix's
  clock, so the base's runs and the branch's pair by seed and the noise rule judges them. The base's side plays a copy
  of `main`'s site (`-- --base REF` for another; `git archive`, through `KC_SITE`), then this side plays this site
  (or `KC_SITE`'s), each with every core. The result is a table to paste into a pull request: each figure before and
  after with its own 95% range and the cases behind it, the change with its range and how sure it is, and the runs it
  changed in. `-- --runs N` plays fewer runs for a quick look. Not in CI or `npm test`: about 45 s a side on 14 cores.
  A scenario may also **require** figures (`requires`, P1-15e2b): each in every run or in some run. Such a scenario is
  played by every `npm run balance` too, before the games (once with `--update`), on this site only, with every core,
  and prints one line: its runs, its seconds, and "every requirement met" or each requirement missed with how many runs
  showed it; a miss, or a run that fails (it couldn't be staged, or the page reported an error), fails the run. Four
  are required today (about 3 s each); the rest are played by hand.
  - `a-chase-held-by-an-unresolved-battle` (required, 20 runs): an enemy king with 12 Elite Heavy Infantry besieges a
    province held by two hosts of one Green Light Infantry each, in a ring of the hunter's realm's provinces; the
    hunter, with 4 Veteran Heavy Infantry, rides after him (Encounter Character) in Spring. The siege can't end in
    Spring (the besieger is more than four times the stronger, the fortune of battle's bound, and only one holder
    fights a round), so the chase is held in Early Summer in every run ("the chase after … must wait"), and on the
    catch in Spring whenever the catch roll succeeds ("the reckoning must wait"; 70%). It checks its own staging
    ("could not stage" if the siege isn't more than four to one, or a Spy isn't 0). Required: held in Early Summer in
    every run, held on the catch in some run;
  - `a-neutral-realm-hires-a-mercenary-band-at-its-discount` (required, 20 runs; B-17e): a Neutral king stands where a
    band of Veteran Gilded Lances roams, his treasury holding exactly its price after the Neutral discount (4g less
    2g), and hires it (Recruit Armies) in Spring; no die is rolled. At the full price he couldn't, so the hire is the
    discount used, counted by the line's kind as the matrix's count reads it. Required: in every run. It stands in
    for the discount in the ability check (below) until the bots hire mercenary bands (KD-528);
  - `an-undead-king-fights-a-duel-before-a-battle` (required, 20 runs; B-17au): an Undead king who challenges marches
    on an enemy hero who accepts, 4 Veteran Heavy Infantry each; the duel's line comes before any die. Required: an
    Undead hero in a duel, in every run;
  - `a-beaten-skeletal-host-with-no-road-out-stands-its-ground` (required, 20 runs; B-17au): an Undead hero with 20
    Green skeletal Shieldwall Levies, on plain with no ground of his realm's beside him and no discovery on either side,
    is attacked by 20 Elite Men-at-Arms, about 7.2 times the stronger on any front (it checks its own staging). A beaten
    skeletal company only rolls to die, at most 60%, so all 20 fall with a chance of at most 0.6^20 a run. Required: the
    deathless march, in every run;
  - `battle`: 6 Elite Yeoman Longbows (a Human realm) attack 6 Average Dwarven Guard (a Dwarven realm) in the hills,
    plain commanders on both sides, measured on the first clash: attacker win %, units lost on each side;
  - `lair`: a young hero (Melee 2, 20 HP, no items) searches the Weak lair in their home: cleared, fled, killed;
  - `encounter`: Encounter Character on an enemy hero in the same province, catch rolls by Spy level (0 or 3 each
    side, 100 runs each).

## The bots' statistics, by alignment and race

`the-bots-statistics-by-realm-summed-by-alignment-and-race.ts` (B-17d) gives each game, for each bot realm
(a scripted game's scripted realm is none), these figures, each a statistic in `stats.ts`'s form under a base of its
own starting `bots: `:
- from the telemetry: the orders given, by kind (`bots: orders given: move`); the gold left unspent at each turn's end;
- from the bots' record (B-17b): the orders the order hygiene dropped, in all and by reason (its changes, such as a
  hand-over trimmed to the living, aren't drops); the heroes' phases with nothing else to do, in all, by each padding
  kind and left empty; the casts left unused: each hero's room under his cast limits as the hygiene applies them,
  summed over his schools, but no more than his phases padded or left empty (the casts he could really have made);
  and beside it that room alone (`bots: room under the cast limits`);
- from the count by key (B-17c): each ability's uses (`bots: ability used: consecrate`), a stand-in's figure under
  `bots: an ability's stand-in: `, and nothing for the one not countable yet.

Each is sliced `| by alignment: Divine` and `| by race: Human`, a [sum, count] pair a game whose count is the realms of
the slice (the gold's: their turns). An ability counts only for the realms of its alignment. Every base is in every
game, from fixed lists (every kind of hero order, `THE_HERO_ORDERS`; every padding kind; every drop reason; the casts'
two; every ability), 0 where none, so the mean keeps every game and a game's figures never hang on which other games
a run plays (`--only` too). The page half gives the telemetry's
and the record's figures (`play.ts`), the vm half the abilities' (`every-realm.ts`): `run.ts` plays the vm half
first and joins them by game id and seat (`theGamesWithTheBotsStatisticsJoined`); both seat realm *i* as
`lib/matrix-game.ts`'s `setupsOf` does (the bot realms: its `isBot`), and the vm's states are checked to be the page's. With `KC_SITE` the vm half isn't
played, so the abilities' figures are left out of that comparison.

**Reading it.** `npm run balance` prints its answer after the games; the balance report ends with a section, "The
bots' choices, by alignment and race", from the branch's bot games: its answer in game terms first (the abilities used
and those never used, by name, the least used of each alignment, the stand-ins and those not countable yet, then
each realm's orders, drops, idle phases, unused casts and gold), then four tables in folds (each ability, for its
alignment's realms; the results, below; the other figures by alignment; by race), each column with its games. Their change against the
base is judged where any slice's is, in "The slices that moved". Its limits:
- a slice never reaches the overall answer, and none of these is a headline figure;
- hundreds of slices are judged at the usual bar, so a few look like a change by chance: read a single one as a hint;
- a figure with under 20 cases in either run is "too few to tell" (a rare ability's: try a scenario);
- each alignment's figures rest on its own games, about 30 of the 48 bot games.

**The ability check** (`the-check-that-every-alignment-ability-is-used-in-some-game.ts`, B-17e,
BOT-S3): after the games, a run fails if an alignment ability is used in none of the set's games (by the bot realms
of its alignment; a set-up ability when the world is made with it), naming it, unless it is on the check's list
(`THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW`): a stand-in, with its backlog row and its named scenario ("no scenario yet"
for the three stand-ins from the state and the one not countable yet), or "cannot act" (an Undead realm's zeal, 0%:
the maintainer's line is its reason, and the check fails if the number changes; its one known exception, KD-483's
War Chants, passes the zeal of Orcish Undead realms, while War Chants is the only share of zeal an Undead realm can
hold, until KD-483 is fixed: a maintainer's answer of 1 December). One of these seen used in a game
fails the run too, so it leaves the list: these only shrink, meant to empty (A2), and its test holds them to their six
entries: three by the maintainers' answer of 28 November (BOT-S3, A13: the set-up, which needs no entry, the
mercenary discount and the zeal), four ("no scenario yet") by the run's tooling choice, a question for a maintainer.
A stand-in's scenario must be a required one that requires the ability's own use in every run, or the run fails.
**"Shown by its scenario"** (B-17au, a maintainer's answer of 1 December): an ability the games show in only one or two
games, with its required scenario, held to the same; it passes whether or not the games show it, names no row, and
stays. Not with `--only`, nor with
`KC_SITE` (it reads the vm half's count). The bots' section names each entry under "what isn't measured yet".

**Each bot realm's results** (B-17ax, for BOT-L3 and A1): `theBotsResultsOfAGame` reads the game's end (`gameOver`'s
`winner` and `standings`) and each turn's rows: won the game [0/1] (a game not ended by turn 30 has no winner), the
Reckoning's score (none if unended), and at turns 10 and 20 (the last turn if sooner) still in the game, by the
elimination rule (a province or a living character, not conceded), and still holding land (not sea). From the count by
key: each ability used at all [0/1] a realm, so two realms of one alignment count apart. Each is sliced by alignment,
by race and `| by alignment and mode: Divine, hostile`. The page's telemetry gives the rows; a game in the vm writes
none, so `theRowsOfAStateAsTheResultsReadThem(state, turn)` builds them from each turn's state.
The section's answer gives the win share by alignment and the games no one won.

Two groups, the bots' results and the bots' other figures, are each added or retired as a whole when no game of one
side has any of it: no game differs by it, and the report names how many (`theStatisticsOnlyOneSideHas`), so the pull
requests that added them read "no change". Within a group nothing is added or retired: a kind that appears in, or goes
from, every game is a change, judged.

## A weights file a seat (B-17ad2)

A game can seat each bot realm on a weights file of its own (BOT-L1): the league's set-up does (B-17ae); no matrix game
does, so every bot realm plays the newest weights. A `GameSpec`'s `seats` (`matrix.ts`) give each bot realm's index its
`weights` (the whole file, `TheWeightsOfABotVersionSchema`) and, if any, its `overlays` (each alignment's, by the
overlay's schema), as plain data. The vm half (`every-realm.ts`) hands them to each turn's `resolveTurn`; the page half
(`play.ts`) puts them on the GM page under `THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER`
(`src/ui/gm/the-name-the-league-hands-the-page-the-seats-under.ts`), and the turn's shell hands them on, as plain data
only. Before it reads the save, `resolveTurn` refuses a seat whose file lacks a weight, holds a name the newest weights
file lacks or a number that isn't finite, or whose overlay isn't under an alignment's name. So an older weights file
that no longer fits the newest version's names is refused: the league compares files that fit the version it runs, and
filling in or carrying over an older file is B-17ad3's. Given seats, a bot realm that plans with none stops the turn. A read outside any realm's plan takes the
newest weights, and so does the game's set-up (the league deals the alignments itself); the lair rating the hunting
rumours save is the rule's own, never a weight. Nothing is saved (A3); a live game
hands no seats (A15).

## What the games don't reach, and the proof tools

The matrix sees only the code its games run. A change to a line no game reaches changes no hash, so the run says "no
change" without having looked. Local tools in `tools/proof/` (its
[README](../../tools/proof/README.md); none runs in CI) cover that gap:

- `npm run proof:coverage`: the 120 games (both sets, as every realm's report plays them) under Node's V8 coverage,
  turned into lines by c8 through the engine's bundle's source map. It writes `coverage/matrix/`: each line of
  `src/engine/` and `src/views/` with how often the games ran it, and c8's report. About 60 s on 14 cores.
- `npm run proof:unreached -- --base <ref>`: the lines a branch changed that no game reaches, or reaches only in part
  (the right of a `??`, an `else` no game took). Each needs a unit case that fails on a fault planted in that line.
- `npm run proof:plant -- <patch>`: a fault planted in a copy of the tree, then both sets, every realm's report and the
  tests named: which games and reports differ, and which tests are red.
- `npm run proof:plants -- <plants.json>`: a row's faults, each in a line no game reaches, planted in copies of the tree
  several at a time and run on only the tests that guard each line: which are red, and which no test catches.
- `npm run proof:gm-logs -- --base <ref>` and `npm run proof:two-engines -- --cases <module> --base <ref>`: the GM log
  of every game, byte for byte, base against branch; and two engines, each in its own process, on the staged cases a
  row brings, for the lines no game reaches.
- `npm run proof:tours -- --base <ref>`: for a page's code, the lines of `src/` a branch changed that no screen tour
  reaches (nor the matrix's page half, when the GM page's bundle changed), or reaches in part.

The coverage is measured on the vm's half only. The page's half plays the same games and saves the same states, but it
also runs the portal's shell, so a line only the page reaches reads "not reached".

## The GM page's shared files are engine paths by name

`ENGINE_PATHS` (`tools/balance/engine-paths.ts`) takes `src/ui/gm/**` whole, but the files of `src/ui/shared/` one by
one: the folder's other files are other pages' code, and a change to them can't change a game. So when a GM page's file
starts importing a shared file (the element helper, the reload banner), add that file to the list in the same pull
request. Without it, a change to that file alone would skip the balance job, and a change in play could merge unseen.
`tests/static/harness.test.ts` is red until the engine paths under `src/` are exactly the GM page's sources
(`tools/the-sites-pages/pages.ts`), the pages' templates, `src/schemas/` and `src/db/`, and the runner refuses to play a page that
loads a file not on the list. The file is a dangerous path (`tools/balance/**`), so the pull request names it.
