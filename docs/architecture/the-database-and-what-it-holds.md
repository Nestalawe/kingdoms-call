# The database and what it holds

## The database (Supabase)

The structure is in `supabase/`: `supabase/schemas/` is the desired state, one file per
table with its access rules, and `supabase/migrations/` the changes that build it
([supabase/README.md](../../supabase/README.md)). Merging a migration to `main` applies it to production once the
owner approves, and only then deploys the site; staging gets a migration only from a pull request put on it
([below](#staging))
([supabase/README.md](../../supabase/README.md#how-a-migration-goes-live)). The GM portal carries no SQL. Each feature probes for its table or column first, degrades
quietly while it's missing, and says so on the game list (`kcMissingMsg`).

| Table | Holds |
|---|---|
| `profiles` | One row per account: display name |
| `games` | One row per game: settings, `turn`, `status`, `game_state` (the world), `meta` (below), `block_eliminated_msgs` (the GM's switch "Block eliminated realms from sending dispatches"; off by default). Created only by a Game Master, in their own name; never by the Overlord. The Overlord reads, saves and deletes any game, as Master GM; no save changes a game's GM: only `reassign_game` (Overlord only, to a Game Master) hands a game over |
| `game_players` | One row per realm slot: who plays it (a bot slot has no `user_id`), its orders, `orders_submitted`, its latest `turn_report`. No slot is ever the Overlord's, but the Overlord reads, changes and removes any slot and adds bot slots, as Master GM; one realm per slot number in a game. An account adds its own slot only in a game in setup that is public or invites it (`is_game_open_to_join()`, which the read rule of `games` asks too); its GM adds only bot slots, and no change of a GM's gives a slot to another account or moves it to another game (`gm_keeps_realm()`). Other realms' slots are seen through `get_game_slots()` (number, bot or not, orders in or not, alignment while in setup), never read directly (Unit B). `submit_orders()` saves orders for a realm's player, in a running game, for this turn, before its deadline (R-184): the order form saves through it |
| `turn_logs` | Per-turn log and report snapshots (`player_index: -1` is the GM's full log). Written by the game's GM or the Overlord |
| `turn_events` | Telemetry: one row per realm per resolved turn (orders, before/after snapshots, outcomes) |
| `game_results` | One row per realm when a game ends |
| `game_records` | Hall of Fame: one precomputed row per finished game |
| `site_admins` | The Overlord: at most one account, above all others. No API role can read or change it; rules ask `is_site_admin()`. Set only by `kc_set_overlord()`, through `.github/workflows/overlord.yml` (live) or the staging seed. The GM portal asks `is_site_admin()` after sign-in |
| `game_masters` | Game Masters by offer: one row per account the Overlord has offered GM to, open (`accepted_at` null) or accepted. Written only by the `gm_*` functions; an account reads its own row, the Overlord reads all. Rules ask `is_game_master()`: creating a game needs it, and so does every GM write. The player portal reads the account's own row for the offer banner (Accept / No thanks call `gm_accept_offer` / `gm_decline_offer`); the GM portal lets in only a Game Master or the Overlord. The Overlord offers, withdraws and revokes GM on the Overlord page |
| `game_messages`, `game_message_reads`, `message_reports` | Dispatches between players, each realm's read markers, and the dispatches players have reported |

### Where a rule is enforced: access rules or database functions

There's no server: every page talks straight to the database with the public key, so any rule that stops a
player doing something must be enforced **inside the database**. Two tools do that (a third, Supabase Edge
Functions, would add a server runtime and deploy path, and isn't used):

- **Access rules** (row-level security) on the table, with the page reading or writing it directly. Use them
  for **plain reads and writes of a row**: who may see which rows, who may insert, update or delete their own.
  Most tables work this way. Rules are normally permissive: a write is allowed if any one allows it. A
  **restrictive** rule is ANDed with them instead, so it narrows a write without rewriting the others ("only
  Game Masters create games" on `games`, "the Overlord holds no realm" on `game_players`; "a save keeps the game's GM" on `games`; "GM writes need a Game Master" on every table a GM writes but players don't: a revoked GM keeps no write to their finished games).
- **Database functions** that the page calls by name (`rpc`), on a table no API role may write. Use them for
  **actions with conditions**, which rules express badly:
  - the check spans other tables (`gm_revoke` is refused while that GM runs an unfinished game);
  - only one column may change, once, and nothing else (`gm_accept_offer` fills in your own `accepted_at`;
    rules can't limit *which* columns an update touches without column grants plus a trigger);
  - the refusal needs to say why. A rule's refusal is always the same "violates row-level security policy";
    a function can say "That Game Master runs an unfinished game: hand it over first", which the page can show;
  - it reads what the site otherwise can't (`overlord_accounts()` reads accounts' emails, for the Overlord
    only);
  - it writes what no API role may: `account_suspend()`, `account_unsuspend()` and `account_delete()` change Supabase
    Auth's own `auth.users` (its `banned_until`, or the account itself), for the Overlord only. A suspended
    account can't sign in or refresh its session; one already open lasts until its token expires (up to an hour).

  One function per action keeps each rule in one place to read and test, and leaves the table no other way
  in. The examples are the Game Master functions and `kc_set_overlord()`.

**The price of functions.** They're `security definer`: they run with the owner's rights and bypass the
access rules, so **each must check its caller itself** (`is_site_admin()`, `auth.uid()`), set
`search_path TO ''`, revoke Supabase's default grants and grant `execute` only to the roles that need it
(`supabase/README.md`). A missed check is a real hole, so each has access-rule tests from every point of view
in `supabase/tests/database/`. Their logic is SQL (plpgsql), not JavaScript, and lives in
`supabase/schemas/public/functions/`.

**`games.meta`** is a ~1 KB summary of the world (turn mode, which realms are exempt from orders, map
size, bot set-up, archived flag, …), built by `buildGameMeta` and written by every path that writes
`game_state` (through `metaPatch`). Lists and the watcher read `meta` with light column lists
(`theGameMastersGames`' light lists) instead of loading every world, which drains the database's Disk IO
([traps.md](../traps.md#select-on-big-tables)).

**Telemetry, results and records** use `game_id` as text, with no foreign key, so they outlive a
deleted game unless deleted explicitly. `deleteGame` removes them; **Archive** (`setGameArchived`)
keeps everything and hides the game from the active list and the watcher. Every telemetry hook in the
turn path is wrapped in `try/catch`, so a telemetry bug can never cost a turn.

## Hall of Fame

The leaderboard page reads only `game_records`. The rows are built in the GM portal by
`buildGameRecords`, because turning snapshots back into strengths and titles needs engine tables. It
runs at game over (inside its own `try/catch`) and on demand from the Stats tab. The builder emits
record **keys**; the leaderboard's `KC_ACH` catalogue gives them labels, and an unknown key still
renders under "Other records", so a new record can't be lost.
Each key holds a list: the best entry of every realm in that game, best first (an older row
holds one entry, the game's best; the page reads both). Searching for a realm or player on
the page narrows the lists to their own entries.

## Dispatches (player messaging)

Three tables, outside the turn path: nothing in `runTurn` or the reports touches them. The player portal
polls every 8 s while Dispatches is open (less often otherwise, never in a hidden tab). It fetches only
messages newer than the last id seen. Unread markers compare message **ids**, not timestamps. Messaging
is hidden in games with fewer than two human realms.

A dispatch is at most 500 characters, 10 a minute and 300 a day per player per game (enforced in the
database). A private dispatch is read by the realms in the conversation and the Overlord. A player can
**⚑ Report** a dispatch they received (`message_reports`); the game's GM sees reports on the game's screen
(`gm_reported_messages`), unless the GM plays in that game, when only the Overlord does.

Until the game is over, a realm that has conceded or been extinguished sends no private dispatches, and none at
all while the game's `block_eliminated_msgs` switch is on (R-075). The player portal decides this from the
realm's own turn report (`kingdom.conceded`, `kingdom.eliminated`) and the game's light row (`status`,
`block_eliminated_msgs`); the database doesn't check it yet, because who is out lives in `game_state`.

## Versions

Each page's version is in its HTML, filled in by `tools/building-the-site/build.ts` after Vite:
- **The build line**, in the footer of the four pages that use the database (the GM portal, the player portal, the
  Hall of Fame, the Overlord page), where the template has `<!--kc-build-->`: `build <7-character commit> · <date and
  time, New Zealand>`, e.g. "Kingdoms Call — GM Portal · build 3f2a9c1 · 22 Oct 2026, 10:15". The commit is git's
  (`git log -1` beside `src/`), its time the commit's, so the same commit always builds the same bytes;
  `KC_BUILD_COMMIT` and `KC_BUILD_TIME` override them. With no git (a copy of `src/` elsewhere) it says "build
  unknown"; `npm run dev`, "build dev".
- **The rulebooks' date** ([R-461](../rulings/R-461-a-rulebooks-date-is-the-day-a-change-to-its-own-file-merged-into-main.md)),
  where a rulebook's footer has `<!--kc-rules-changed-->`: "Rules last changed 19 Dec 2026", the day (New Zealand) of
  the newest commit on the first-parent line that changed that book's file (`git log -1 --first-parent`), on main
  the merge. `KC_RULES_CHANGED` overrides it. With no git, or in a shallow clone, "Rules last changed: unknown":
  deploy's and staging's build jobs fetch the whole history (`fetch-depth: 0`); CI's stay shallow. It is filled in
  after the fingerprint.
- **Two metas**, on every page: `kc-build` (the commit) and `kc-page-version` (the page's fingerprint: the first 12 hex
  digits of the SHA-256 of its HTML before the build line and the metas are filled in). The HTML names its hashed
  files, so the fingerprint changes exactly when the page or one of its files does; the bundles never hold the commit.
- **`version.json`**, beside the pages: `{ "commit", "time", "pages": { "<page>.html": "<fingerprint>", … } }`.
- **Who reads them.** `KC_BUILD_STAMP` (`ui/gm/startup.ts`) and `runningBuildStamp()` (`ui/gm/sign-in.ts`) are the
  meta's commit, 7 characters: telemetry rows (`GM 3f2a9c1 tel1`), Hall of Fame records (`lb3`), the Stats export and
  each report's `engineStamp` carry it. `src/ui/shared/a-newer-version-of-this-page.ts` compares this page's
  fingerprint with the one `version.json` names for it: another one counts once this page has known of it for 10
  minutes (GitHub's cache can hand out the old page for 10 minutes after a deploy). The decision itself is a function
  on plain values (`whatVersionJsonSaysOf`). The GM tab's reload before a due turn asks it
  ([the turn engine](the-turn-engine.md#the-turn-engine-gm-portal)), and so does the reload banner.
- **The reload banner** (`src/ui/shared/the-reload-banner.ts`), on the four pages that read the database: each
  page's entry (`page.ts`) imports it, which starts the watch as the page loads. It reads `version.json` then, every 5
  minutes, and when the tab is shown again (at most once a minute), never from the browser's cache; a failed read is no
  news, and where `version.json` can't be read (`file://`, jsdom without a `fetch`) it watches nothing. Once a newer
  version of the page counts, a bar at the top says "A new version of Kingdoms Call is ready. Save what you're doing,
  then reload.", with a **Reload** button: 10 to 15 minutes after a deploy that changed the page, never after one that
  didn't. It never reloads by itself, since a player may be writing orders. The rulebooks and the landing page have no
  data to go stale and have no banner.

## Staging

A second copy of the site at <https://kingdoms-call-staging.github.io/>, with its own Supabase project and
no real players. A pull request labelled `staging` is tested; then the staging database is rebuilt for it
(emptied, `main`'s migrations, the test accounts, the made-up games of `supabase/seeds/staging.sql`, then the
pull request's own migrations and the seed again: `.github/scripts/migrations.ts reset staging`); then the
site, built from the pull request by a job of its own that may only read, is published there with a `kc-config.js`
pointing at the staging database (`.github/workflows/staging.yml`: its `build` job, then its `staging` job). One pull request is on staging at a time, and its PR comment says so;
merging changes nothing there. That `kc-config.js` also carries `deployed: {pr, sha}`, so every page's
footer says which pull request and commit is on staging, linking to the pull request.

## `select('*')` on big tables

`games.game_state` is hundreds of KB per game, and `game_players.turn_report` tens of KB per realm.
Selecting `*` reads those columns from disk every time, however little of the row is used: a once-a-minute
watcher doing exactly that drains the database's Disk IO budget (~810 KB a tick, against ~1 KB with named
columns).

- Pollers, lists and anything that runs often select named columns (`Db`'s light lists) and read
  summaries from `games.meta`.
- Load the full world only when it's really needed (resolving a turn, opening one game), once.
- Before adding a big column or a new poller, grep every `.select('*')` on that table. The poller is
  the multiplier.
- Lint refuses every column of `games`, `game_players`, `turn_logs` or `profiles` (`*`, also inside an embedded
  `games(*)`, or `.select()` with no list, as after an insert), and `profiles`' `email`
  (`kc/big-tables-and-profiles-are-read-by-named-columns`). No read in `src/` takes every column of them:
  each of `Db`'s reads names the columns its readers use, and its answer is typed by them: a page that reads a
  column left out fails the compiler. The compiler doesn't hold a one-row read (`.single()`) to its type,
  so each read's access-layer test checks its columns. Nor does it see a column a reader's type makes optional, or
  one read off a row of any kind (`isBotRow`): follow the row into each function it is handed. The GM's open game
  keeps every column the GM page reads.
- The leaderboard reads `game_records` with `*`. A row keeps every realm's best for each record, not just
  the game's: roughly 10–40 KB a row, growing with the number of realms. If the page gets slow, the list tabs
  take a lighter select.

## A new column must be optional at the write site

The live site deploys only after its migration, but a site pull request labelled `staging`
without the database pull request it needs (not stacked on it) meets a staging database without the
change, and old copies of the site can't be ruled out. So code can still meet a database without the new column. Writing an unknown column fails the whole save, which in `runTurn` is a failed turn. Probe once
(as `probeGameMeta` does), and spread `{}` instead of the field while it's absent (`metaPatch`). Readers
prefer the new column and fall back to the old source. Prove it with a test that hides the column
(the fake's `missingColumns`, `tests/lib/fake-db.ts`), as `tests/page/the-gm-page-runs-and-saves-a-turn-while-the-games-meta-column-is-missing.test.ts` does. This is why database
and site changes go in separate PRs ([supabase/README.md](../../supabase/README.md#database-and-site-changes-go-separately)).

## The access layer: `src/db/`

Pages reach the database through one typed interface, `Db`:
- **The client:** each page makes its supabase-js client and its `Db` with `makeThePagesDatabase(url, key, options?)`
  (`src/db/the-pages-database-client.ts`), the page's own arguments kept (the Overlord page's `storageKey`). Only
  `src/db/` reads the `supabase` global (ESLint) or imports the package, and only its types (dependency-cruiser).
- **`Db`** (`src/db/the-db-interface-and-its-areas.ts`): one object of areas, made from the client by
  `makeTheDbFromItsClient`. Its first area is the version guard's, `db.theDatabasesVersion.askTheDatabaseItsVersion()`
  (`rpc('kc_db_version')`). Then sign-in and accounts, on all four pages: `db.signingIn` (the session, signing in, up
  and out, the password and the name kept with the sign-in), `db.theAccountsNames` (`profiles`: id, name, joining day)
  and `db.theRoles` (`is_game_master`, `is_site_admin`, the Game Master offer and its answer). Then the Overlord page's
  `db.theOverlordsAccounts` (`overlord_accounts`, suspending, lifting, deleting, offering, withdrawing and revoking Game
  Master) and `db.theOverlordsGames` (every game a page at a time, `reassign_game`, the realms' names). Then the Hall of
  Fame and the statistics (the leaderboard, the GM page's Hall of Fame, Stats tab and probe): `db.theHallOfFame`
  (`game_records`, `rename_player`), `db.theStatistics` (`turn_events`, `game_results`) and `db.theHallOfFamesGames`
  (the games they read). Then the messages: `db.theDispatches` (`game_messages`, `game_message_reads`) and
  `db.theReportedDispatches` (`message_reports`, `gm_reported_messages`). Then the player's games and realms:
  `db.thePlayersRealms` (`game_players`, joining, `get_game_slots`), `db.thePlayersGames` and `db.theChroniclesLogs`
  (`turn_logs`). Then the orders: `db.theOrders` (the draft, the hero order, Revise and Submit, through
  `submit_orders()`). Then the GM's games:
  `db.theGameMastersGames` (the list, a game, making, changing, archiving, the backfill) and `db.theGameMastersRealms`
  (removing a realm), then the GM's turn log, `db.theGameMastersTurnLogs`, and deleting a game,
  `db.theDeletionOfAGame` (its rows in each of 8 tables, one function a table). Then the turn's shell,
  `db.theTurnAsTheGameMasterRunsIt` (the game and its realms read, the orders cleared and put back, the save while on
  its turn, the reports, the logs), and the statistics it writes (`db.theStatistics`). Then turn 0,
  `db.theTurnZeroAsTheGameMasterRunsIt` (the realms read, the bots' realms made afresh, the start saved, the first
  reports and logs). A `Db` function
  sends the query the page sent before and answers as supabase-js does (`data`, `error`, `status`; the sign-in's `data`
  and `error`), so the page's error paths stay the same. No page code but `src/db/` calls the client, and no page
  puts it on its window.
- **The generated types** (`src/db/database.types.ts`) type the client, so a misspelt table, column or function is a
  compiler error. They write every function's argument as never null: `TheDatabase` (beside `Db`) widens the ones that
  take null on purpose (`account_suspend`'s `p_until`), and a dispatch's sender, which the player page sends as null
  with no account signed in. They write every function's answered column as never null too: `TheDatabase` widens the
  ones whose column may hold none (`gm_reported_messages`' `turn` and `reason`, `get_game_slots`' `alignment`).
  Never edit them by hand: run `npx supabase@2.120.0 gen types typescript --local > src/db/database.types.ts`
  against the local database with every migration applied, then `npx prettier --write src/db/database.types.ts`.
  CI's `db` job generates them again from its own local database and compares: a stale file fails it. So a
  migration's pull request carries them (the one `src/` file it may change).
- **The access layer's tests** (`tests/db/`, `npm run test:db`; not in `npm test`): each `Db` function called on a
  supabase-js client of the local Supabase as each role that matters (signed out, a player, a rival, the game's GM,
  another GM, the Overlord), checking what it returns or refuses: the query and the access rules together. CI's `db`
  job runs them beside pgTAP. Each file makes its own made-up world through the local service role
  (`makeAMadeUpWorld`, `tests/lib/made-up-accounts-in-each-role-on-the-local-supabase.ts`: six accounts, two games)
  and removes it; the files run one at a time (a database has one Overlord). The setup refuses any address but the
  local one (`tests/setup/the-local-supabase.ts`). Locally: `npx supabase@2.120.0 start`, then `npm run test:db`.
- **The fake:** `tests/lib/fake-db.ts` is a small in-memory `Db`, kept in step by the compiler. A page test hands it to
  the page before its scripts run (`bootJsdom(html, { db })`, which sets it on the window under
  `THE_NAME_A_TEST_HANDS_THE_PAGE_ITS_DB_UNDER`); only `src/db/` reads that name (a static test). The fake doesn't
  imitate the access rules; beyond the version, it holds no account (no session, no names, no role) and no game, and
  the Overlord's functions refuse. Five fakes hold a world a test stages and reads back: the Overlord's
  (`makeAFakeDbHoldingTheOverlordsWorld`: accounts, offers, games, realms, reported dispatches, the Overlord's
  functions with the database's refusals), the Hall of Fame's (`makeAFakeDbHoldingTheHallOfFame`: its entries and
  the changes sent), the player's (`makeAFakeDbHoldingThePlayersWorld`: the signed-in account, names, games,
  realms, a join's unique numbers, a dispatch's refusal, each read asking for another account's realms, and, when a
  test gives them, the dispatches and read marks), the GM's turn (`makeAFakeDbHoldingTheGameMastersTurn`: the game and
  realms each read finds, the changes sent) and the GM's world (`makeAFakeDbHoldingTheGameMastersWorld`: the tables
  each query reads and changes, a missing column or table, a failing call). In Chromium, `handThePageTheFakeDb(page, world?)`
  (`tests/browser/the-fake-db-handed-to-chromium.ts`) bundles the fake (Vite, once a worker) and an init script sets it
  under the same name, with the world on the window (`kcTheFakesWorld`) for the spec to stage.

## A site change that needs a database change

Every page that uses the database (both portals, the Hall of Fame and the Overlord page) declares `KC_DB_MIN`, the oldest
database version it works with (a migration's 14-digit version), and starts through
`kcDbGuard(thePagesDb, KC_DB_MIN)` (`src/db/kc-db-guard.ts`). Before the first read, it asks the database for
its version (`kc_db_version()`, the newest migration applied). On an older database, or one without the
function, or no answer after one retry, the page stops with "The game is being updated" and nothing is read
or written.
- **Raising `KC_DB_MIN` is how a site PR says "needs migration X".** Use it when the page can't sensibly
  work without the change; otherwise cope ([traps.md](../traps.md#a-new-column-must-be-optional-at-the-write-site)).
  Raise it in every page that needs the change, not only the one you edited.
- [A static test](../../tests/static/every-page-on-the-database-starts-through-its-guard-and-needs-no-unmerged-migration.test.ts) fails if a `KC_DB_MIN` is newer than the newest
  migration: merge it first, or stack the site branch on its pull request.
- Never lower `KC_DB_MIN` to get a page past the stop. It means the database is missing something the page
  relies on.
- The GM tab's reload before a due turn (`refreshIfNewerBuild`) boots a newer GM page when one is ready, so the
  check runs again before that page's first turn.
- Tests: the fake database answers with the newest migration (`DB_VERSION` in `tests/lib/boot.ts`).
  `bootJsdom(..., {dbVersion})` sets another answer (an older version, `null` for a missing function, or
  `'offline'`); `makeAFakeDb` does for a fake `Db`.

## `game_state` is a string

On a `games` row, `game_state` is a JSON **string**. Always use `parseGameState(game)`; never read fields
off it directly. A function that guards with `typeof state !== 'object'` turns a raw string into a
silent no-op. Before adding a new reader, grep for `game_state` reads that don't parse.

## Hooks in the turn path must never fail a turn

Telemetry and Hall-of-Fame writes inside `runTurn` are each wrapped in `try { … } catch {}`. That's a
contract: a statistics bug must never cost a turn. The price is that a broken hook is silent, so test
hooks by checking the rows they write.

**The statistics' one door**. What `turn_events` records of a turn's battles, lair fights, captures, deaths
and spells is a fact of its own, typed in its area's facts module beside the lines' kinds (a battle fought, a hero's
death, a province changing hands, a spell worked in a fight or cast by the order, a lair fought): not a line, with no
audience and no words. Each hook files its fact with `recordForTheStatistics(turnContext, fact)`
(`engine/turn/events-and-their-audiences.ts`, beside `emit`), inside its own `try`, into `turnContext._tel`'s
`factsInTheTurnsOrder`; never into the GM's log. The realms' two snapshots (`_tel.pre`, `_tel.orders`) are taken
where they are. `buildReports` hands the writer `theStatisticsOfTheTurn(_tel)` (`views/the-statistics-of-the-turn.ts`):
the snapshots, then one list a kind (`battles`, `encounters`, `captures`, `deaths`, `spells`), each record key for key
in the turn's order, so the rows are the same. The lint rule `kc/narrative-lines-go-through-emit` refuses a write to
`_tel`'s lists anywhere else.

- Read hook values from the scope they're in. The NPC and player-vs-player combat paths name the same
  thing differently.
- Coerce numbers with `Number()` and `isFinite`, not `|| 0`: `NaN || 0` is `0`, but `'nonsense' || 0`
  is `'nonsense'`, which reaches the page as a literal "NaN".
- A render bug that only produces "undefined" throws nothing. Page tests scan the rendered HTML for
  `undefined`, `NaN` and `[object Object]`.

## Other realms' slots come only from `get_game_slots`

The player portal reads its **own** `game_players` row directly, and every other realm's slot only through
`fetchGameSlots` (`rpc('get_game_slots')`): number, bot or not, orders in or not, alignment while in
setup. The database answers a direct read of another realm's row with nothing, so a new feature that
reads other slots directly would quietly see only its own. If it needs more than `get_game_slots` gives, that's
a database change first. Its checks: [traps.md](../traps.md#other-realms-slots-come-only-from-get_game_slots).

## Another game reads as nothing

An account (D-10) reads a running or finished game, and its turn logs, only if it runs the game
or holds a realm in it; the Overlord reads every game. A game in setup is read by any signed-in account if it's
public, or by the accounts it invites if it's private. Asking for any other game gives no row and no error, so a new
feature that reads another game directly would quietly find nothing. The access layer's tests check the rule as
each role (`tests/db/the-players-games-realms-and-logs-answer-each-role.test.ts`, "the games" and "the turns' logs").

The same goes for **access rules that look at `games`**: a rule's subquery on another table runs under the caller's
own read rules on that table. "Is there no such game?" asked that way is also true of a game the caller can't read.
Ask a `security definer` function instead, as the Hall of Fame record rules ask `game_exists`.

## A migration waiting for approval holds every deploy

Why every later deploy waits, and what the owner approves:
[how a migration goes live](../../supabase/README.md#how-a-migration-goes-live). What follows from it:
- A rejected migration is asked for again at the next push to `main`, because it is still new compared with the live
  site. A pull request whose migration undoes it ends that: production gets both in order and ends up unchanged.
  (Deleting the rejected migration's file also works, and CI allows it with a warning; staging is rebuilt for each
  pull request anyway.)
- Approval requests expire after 30 days.

## A new table is open to signed-out visitors until its migration says otherwise

Supabase gives every new table, sequence and function in `public` to every API role, signed-out visitors
(`anon`) included, with every privilege (`truncate` too, which ignores the access rules). A `grant` line in a
schema file doesn't take those away: the file must say `REVOKE ALL … FROM "anon"` and `… FROM
"authenticated"` first, then grant what the site uses
([supabase/README.md](../../supabase/README.md#changing-the-structure)). Without the revokes, the generator
doesn't just leave a new table open: it **gives back** what an earlier migration took away, the next time
anyone generates a migration (it nearly happened once). `supabase/tests/database/00_privileges.test.sql`
checks every table, sequence and function, so either mistake turns the `db` check red.

## A stacked pull request merges into its base branch, not `main`

A site pull request stacked on its database pull request ([staging.md](../staging.md#a-change-that-needs-both))
targets the database change's branch. GitHub moves it onto `main` only when that branch is **deleted**
after its merge. If the branch stays, merging the stacked pull request puts it on the leftover branch: GitHub
says "Merged", nothing deploys (two pull requests did this, and were opened again as #56 and #57).
Once its base moves to `main`, GitHub may still test the stale merge with the old base (a label added or removed
reuses it), so CI's "Merge … into <`main`'s commit>" line can name an older commit than `main`'s head. What to do,
and what checks it: [the trap of the same title](../traps.md#a-stacked-pull-request-merges-into-its-base-branch-not-main).
