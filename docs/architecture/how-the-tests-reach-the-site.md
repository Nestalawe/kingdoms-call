# How the tests reach the site

## A page, and the engine's bundle

- **`lib/boot.ts`** is the one way to load a page from `site/`, which the run builds from `src/` before any test
  (`setup/global.ts`, `npm run build`; not when `KC_SITE` names another copy). A test script run on
  its own reads `site/` as last built:
  - `readPage` returns the page ready for jsdom, which runs no module script and loads no stylesheet: its bundle
    (`assets/<page>-<hash>.js`) as a classic script at the end of the body, `"use strict"` first (a module runs once the page
    is parsed, after the classic scripts, in strict mode); its stylesheet inline where its `<link>` was;
    `kc-config.js` and the staging footer inlined; the supabase-js tag removed. `pageFiles` names the files it read.
    In jsdom every top-level function and `var` of the bundle is on `window`, listed in `globals.ts` or not; in
    Chromium only what `globals.ts` puts there ([traps.md](../traps.md#nothing-is-on-window-but-globalsts));
  - `bootJsdom` boots it in jsdom;
  - `serve` and `routeExternal` do the same for Chromium (Playwright): the pages are served from one
    folder, as deployed (`browser/server.ts`); `assets/supabase-js-*.js` gets a stub, `kc-config.js` a database
    address that never answers (so a missed stub reaches no database) and the fonts nothing;
  - the database a page is handed (the fake, or a stub of a client) answers its version (`kc_db_version`) with
    `DB_VERSION`, the newest migration in `supabase/migrations/`, so pages pass their database version guard. `bootJsdom`'s
    `opts.dbVersion` sets another answer (an older version, `null` for a missing function, `'offline'`, or a
    list used in order) and `opts.dbCalls` records the page's database calls.
- **`lib/engine.ts`** loads the engine's bundle in Node, for the tests left on it: `loadEngine({seed})` runs its
  bundle (Vite's build of an entry that re-exports the data file and every file under `src/engine/` and
  `src/views/`, in the GM page's order, `tools/the-sites-pages/pages.ts`'s `engineEntryFiles`) in a bare `vm` context with nothing but
  the seed and `console`, and returns the context, where the bundle's top-level names are the globals. It reads
  `src/`, not the built site (`src` names another copy, built again whenever the copy changes). The run builds this
  checkout's bundle once (`setup/global.ts`, into `node_modules/.cache/kc/`, its path in `KC_ENGINE_BUNDLE`); another
  copy's is built the first time a process asks (about a second). Every other test reaches the engine on its modules
  ("The engine's modules", below). The ratchet counts the test files on the loader
  (`vmLoaderTests`), which only falls: `unit/engine-loads` (the bundle loads alone, and the modules hold what it
  holds), `unit/engine-purity` (a whole game with no screen and no database) and `scenario/pursuit-one-battle`
  (below: a question for the maintainers, in #691).
  There the turn is `resolveTurn` (`src/engine/run-turn.ts`): give it the saved state (JSON), the slot rows
  and the turn, and it returns the new state, the GM's log, the Spy-stealth step and `whatTheReportsRead`, which the
  shell calls in that order after the save, then hands what the second returns to the views' `buildReports`
  (in the same bundle; `unit/engine-purity.test.ts` plays a whole game this way). `runTurn`, the shell that loads, saves and writes the reports, is the page's. To play a turn on
  chosen dice, set them with `kcRng.use` around the call and give no seed; given a seed (as the shell gives one), the turn and its Spy stealth play on the seed's dice and draw nothing from yours, and the reports draw none. `botWorld(engine, realms, size, opts)` makes a new world of bot realms there, as
  JSON, and `quietEngineLog(engine)` quiets the line `emit` echoes to the console.
  **`lib/matrix-game.ts`** sets up one game of the balance matrix (`scripted-05`) for it: `newWorld(engine)` and the
  slot rows for a turn (`slotRows`, or `slotRowsJson` as JSON), for `engine-purity`; `newWorldOnFreshEngineModules(seed)`
  (`lib/the-matrix-games-world-made-on-fresh-engine-modules.ts`) makes the same world on fresh modules, byte for byte (`turn-shell`'s same-result test, the old swords, the turn's
  own dice).

## The engine's modules, and a case staged on them

- **`lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts`** (the turn's board) is how a test stages a
  case for a helper lifted out of `resolveTurn`, on the engine's modules: the middle of a bot world, cleared (open
  plain, nobody there; realms 0 and 1 at war, 0 and 2 allied). `loadTheEngineOnItsModules({ seed })` gives fresh
  modules, seeded, and its `botWorld` is the `vm`'s, byte for byte (`unit/engine-loads`); `board()` makes the
  context, `hero()` stands a hero there with troops and points of movement, `withDice` and `firstDie` pin the dice.
  `playTurn` plays a whole turn from the board; its third argument adds orders a realm sends under a
  key of its own (`hired_<hero>_via_<hirer>_ph<phase>`, written for a hero it means to hire). The board makes the
  realms plain as it is made (`plainRealms`: the bot world deals them differently from seed to seed), so a case stages
  what it needs on top. **`lib/the-board-a-case-is-staged-on-either-way.ts`** is what the board gives a case: the
  types, `hero`, `playTurn`, `withCaseDice`, and the members that reach the engine (the dice, a function or table by
  name, a stand-in, values made in the engine's realm); the case files (`lib/*-cases.ts`) import it, not the board. For a test that calls the engine itself, the board gives
  `withCaseDice(engine, …)` and `recordExperienceRolls(engine)`; the recorder stands in `trySkillGain` on its module, so it misses the one call inside that file (a
  voyage's roll: `unit/xp-naval-passenger` pins the dice so the roll rises, and reads the rise it holds back). `withThesePercentileRollsInTurn` fixes a list of `d100` rolls, and
  `aFreshTurnsContextOnTheWorld(engine, state)` makes the turn's context as `resolveTurn` holds it before the first
  phase, with everything `resolveTurn` adds to it made empty (the movement pools, the collectors, the battle count, the
  held-back skill rises, …).
- **The engine's modules**: how a new test, or one moved off the loader,
  reaches the engine.
  - It **imports the functions it calls from their modules**, typed (`import { generateNewGame } from
    '../../src/engine/world/generate.ts'`), and **imports `lib/the-whole-engine.ts` first**: it imports `run-turn.ts`,
    `world/generate.ts` and `clock.ts`, so every file has run its load-time set-up (as `engine/items/equipment.ts`
    re-tiers two of the content's tables), as in the bundle and on the GM page
    ([traps.md](../traps.md#a-test-on-the-engines-modules-loads-the-whole-engine-first)). `unit/engine-loads`
    checks that every export then holds what the bundle holds.
  - **Fresh modules for a test whose outcome depends on the dice:** it calls `vi.resetModules()` and imports what it
    needs (`await import(…)`, still typed) before it seeds the dice (`kcRng.seed(…)`), so its world doesn't depend on
    the tests before it and `-t "<name>"` repeats it. A file of tests on tables and pure functions imports statically
    (Vitest gives each file fresh modules).
  - **A stand-in is `vi.spyOn` on the module that exports the function** (`restoreMocks` puts it back after each
    test). It reaches calls from other files only, so the test shows its stand-in is reached; a function called
    inside its own file is staged around (the state, or `kcRng.use`), not stood in
    ([traps.md](../traps.md#a-stand-in-on-a-module-reaches-calls-from-other-files-only)).
  - **A variant of the engine's code** is a planted copy (`plantedSrc`, below), its modules its own, beside this
    checkout's: `await ofAPlantedCopysEngine(edits, read)` (`lib/the-engine-of-a-planted-copy-imported-as-the-file-loads.ts`)
    at the top of the file. Never in a hook: the copy and its import can outlast a hook's limit on a busy computer.
  - **Its fail-first proof is a planted copy of the branch**, not `KC_SITE`: these tests read `src/`, as the loader
    does. Copy the branch, plant the fault in the copy's `src/`, and run the test there.
  - **`lib/a-staged-turn-on-the-engines-modules.ts`** plays one real turn on a small staged world on the modules:
    the same staging and results as `lib/scenario-in-the-vm.ts`'s `turn()` and `play()` (`S`, `S2`, `log`,
    `reports`, `collected`, `text`, `extra`, `reportEveryRealm()`), with no `W`: its `prepare(S)` calls what it needs
    from the modules, and a test stands a function in by `vi.spyOn`. Each call gives fresh modules, the dice seeded as
    asked (`scenario/battlefield-surgery-lines-sit-inside-the-battle` seeds them from `KC_SEED`).
  - **`lib/a-battle-called-directly.ts`** fights one battle on the modules with no turn: `aWorld(seed)` (two
    bot realms on a 10×6 map), `theTurnsContext(G)`, `aFieldAndTheGroundBesideIt` (a free province beside free land,
    cleared), `aGuardMadeByTheTest`, `attackFrom`, then `aBattleAgainstTheProvince` (`combatVsNPC`) or
    `aBattleBetweenHeroes` (`combatVsChar`), whose lines come back in words (`theWordsOf`). The modules are imported
    once a file, so a world made after another in the same file has the same dice but the name pools moved on.
  - **`lib/hand-made-battle-lines.ts`** makes the rows a side brings to the battle grid (`rows`, `aRow`, a
    table of strengths), places and faces two sides (`fight`), and feeds the width's roll planned dice that throw on
    a draw past their plan (`plannedDice`, `withTheDice`): the grid's pure functions, with no world and no turn.

## The site's code, a turn in the vm, and a page's names

- **`lib/source.ts`** is the one way a test reads the site's code: `src/`, by its syntax tree (TypeScript's
  parser), never by its lines or layout, so a reformat changes no answer. It gives a file's named declarations as one script (`sourceOf`, `sourceFrom`, `scriptOf`: `export`
  and types taken out), a stretch of a function (`statementsBetween`), the values a file declares (`initializersOf`,
  `pageInitializer`, `entriesOf`), the strings a file or a page holds (`stringsOf`, `pageStrings`, `pageText`: every word
  the page can show, its template's too, and the words of the lines its code imports from `views/prose/`), the
  files as written (`pageSource`, for a comment), its calls (`callsTo`), and its code in one canonical layout for a
  regular expression written in the dense style (`compactOf`, `compactPage`, `compactDeclaration`, `compactCode`,
  `statementsFollowing`). And copies: `plantedSrc` (for `loadEngine({src})`) and
  `plantedSite` (a site built from it, to boot a page that fails where nothing outside can make it), with
  `plantBefore`, `plantAtStart` and `replaceInitializer` to plant by the syntax tree.
  `unit/the-source-read-by-its-syntax-tree.test.ts` checks every file reads the same as written and after Prettier.
  These read `src/`, not `KC_SITE`.
- **`lib/scenario-in-the-vm.ts`** plays one real turn on a small staged world in the engine's bare vm (for the
  every-realm half and `pursuit-one-battle`), as the
  shell plays it (a seed from the dice, `resolveTurn`, the Spy-stealth step, the views' `buildReports` on what the turn
  hands over), with `lib/scenario.ts`'s staging; `play(state,
  rows)` plays a saved world on slot rows of the test's own, and `reportEveryRealm()` has every realm reported, bots'
  too (an all-bot game writes no report otherwise), as on the modules. Its `log` (and `text()`) is the GM's
  log in words, as the views write it for the shell to save (`buildReports`' `gmLog`), and so is
  `lib/a-staged-turn-on-the-engines-modules.ts`' and the turn's board's `lines()`: a typed
  line has no words in the engine's own log. In either harness, `recordTheEvents()` has
  `play` return `perception` too: each event's line as the gate reads it, with its whole audience and its fact's kind
  and realm, as the line keeps them in memory (nothing stood in), with its
  line's words as the views wrote them (a battle's tally place left empty is no event), and the turn's sight, for the leak check's audience check. Its `W` is the engine's global scope,
  where a top-level function can be stood in for the turn (`W.pursuitCatchChance = …`): `scenario/pursuit-one-battle`
  plays here, as its certain catch reaches a call no spy reaches and no staging can make (Spy counts to 5, so 95%).
- **A page's own names**: its scripts are modules, so in a browser a test reaches only what the page
  puts on `window`: the two lists of `src/ui/<page>/globals.ts` (the names its inline handlers call, and the names its
  tests reach: functions and constants) and its declared globals (`globalThis.<name> = <value>;`: a variable its files
  or its tests share, which a copy on a list would leave stale). jsdom reaches more (above), so
  `static/page-globals.test.ts` checks the lists: a name a test reaches on a page (`W.eval('…')`, `W.name`,
  `page.evaluate(() => …)`, a screen tour's code, read as a whole `+` chain too) that isn't there fails it, and so does
  a variable reached that isn't a declared global, or a page function a test stands in (`W.f = …`: it would reach
  nothing in a browser; stage what it reads, or call it on the engine's modules and stand it in by `vi.spyOn`). Name a
  page's function as code (`typeof f`), not in a string handed to `eval`, which it can't read. `lib/page-globals.ts`
  says how it reads them.

## A staged turn, what must hold after it, and what no report may show

- **`lib/scenario.ts`** stages one real turn on a small world for scenario tests: it boots the GM
  portal, lets the test edit a fresh world, gives every human-held
  character its orders (Rest by default), runs `runTurn` and returns the saved world and the GM's log.
  `alignments` (and `races`) name a realm's crown by index, with the skill build a bot of that crown is dealt.
  `now` pins the page's clock; `telemetry` has the page write its statistics rows, returned as the turn's `events`
  (the named balance scenarios read them).
- **`lib/invariants.ts`** is what must hold after every turn, as pure checks on one turn: the saved state
  before and after, the GM log's lines, the telemetry and the `game_players` rows. No `NaN` or `undefined` in the state
  or the log; every character's HP from 0 to their maximum; unique ids (characters, provinces, mercenary bands,
  items); found items unique and on the ledger (`_awardedItems`; Mithril Armour, every dwarf's, is off it); every living
  character and mercenary band on the map; no line of a dead character's own after the phase they died in (battle
  lines excepted: a fallen commander's leaderless host fights on under his id, R-019); `orders_submitted` cleared.
  The turn fuzz (`simulation/whole-games-on-random-orders-…`) and the balance matrix run `checkTurn` after every turn: the invariants, then the leak checks.
  `KNOWN_BREACHES` lets through, in exactly its form, a breach known on `main` whose fix waits (a maintainer, 2026-10-17: no
  engine fixes during the refactor); the fix's pull request removes its entry. Today: none.
- **Property tests** (fast-check; `unit/combat-properties.test.ts`, `scenario/turn-properties.test.ts`) state a
  rule and let fast-check make up the inputs: heroes, guardians, hits, small worlds, orders. Every dice roll in the
  page comes from a seed that is part of the input (the page's dice are reseeded, `kcRng.seed`, and its clock starts again,
  for each one), so an input plays the same every time. When one fails, fast-check shrinks it to the smallest input
  that still fails and prints it as "Counterexample", with its `seed` and `path`. fast-check's own seed is `KC_SEED`
  (`setup/fast-check.ts`), so the footer's command repeats it. Pin a counterexample found as an entry in that
  property's `examples` (fast-check's parameters), so every later run tries it first. A property tries 100 inputs
  unless it sets its own number (cheap ones more, whole turns fewer); `npm run test:full` tries ten times as many.
- **The nightly run** (`.github/workflows/nightly.yml`) runs `npm run test:full` every night with a random
  `KC_SEED`, printed first in its log and summary (and, in a job beside it, every check and test on Windows:
  [tests/README.md](../../tests/README.md#what-each-level-is-for-and-what-the-tests-dont-do)). A red night blocks nothing: repeat it with that seed (locally, or
  Run workflow with the seed), then add a test at the lowest level that shows the problem, or, while the refactor
  runs, give it a `KD-` row in [Not yet assessed](../backlog/README.md#not-yet-assessed) and ask a maintainer whether
  `KNOWN_BREACHES` lets it pass until that row is fixed.
- **`lib/report-leaks.ts`** is what no realm's report may show it, as five pure checks on one turn and its
  reports (`turn_logs` rows with `player_index` ≥ 0), run by `checkTurn` (and `checkLeaks`, the leak checks alone):
  - **another realm's private line**: a line on the `PRIVATE_LINES` list (a hit-point rise, a maximum-HP fall, a new
    reckoning of vigour, Invisibility, moving unseen, Call to Arms, Resurrect, Divine Resurrection, Phantasmal Armies,
    Phantom Host), in any part of the report
    that holds lines (the chronicle, province events and spy activity), read by a realm the hero it names
    didn't serve this turn (his realm before or after it, or the realm whose Charm seized him), or, naming none, by two
    realms. In spy activity only the first three count (`inASpysFeedToo`): a spy who stays sees a rival's deeds, his
    Resurrect among them (R-118). Clairvoyance's scried lines are allowed (the rulebook);
  - **an unmet realm**: before the game is over, a realm's name anywhere in the report of a realm that hasn't met it
    (`_encountered`, or a hero of it in the report's sightings whom the realm's own sight shows, not only an ally's), but in
    a chronicle line the reader is a party to
    (R-046). A met realm's name that holds an unmet one is matched first;
  - **an unseen hero**: a hero whom Invisibility hid this turn and who leads no armies at its end (R-158), in another
    realm's sightings (`SIGHTINGS`: the map, sightings, province intelligence, Encounter targets), or, if he led none
    when the turn began, named in its lines from the line that hid him, whoever wove it (R-480). Allowed:
    Clairvoyance on him; title intelligence; and, from the phase he first acts on the reader, every line (acting on a
    realm reveals him to it: R-119, part 2). A line of the reader's own order naming him is a breach too: every order
    and reaction of another realm aimed at him finds no one (R-119);
  - **a line its audience does not admit** (answer 84): every line a realm reads came through the
    gate (`theLinesOfTheTurnTheRealmReads`, `src/views/`), asked on the turn's events, the world after it and its
    sight, by the way its part of the report needs: a line of the chronicle or the province events by told, its deed,
    its hero, the world, eyes there or the battle; a line of the spy feed by a spy's lingering sight in that province;
    a Clairvoyance line by Clairvoyance (but where the watched hero ends the turn, which the views write from the
    world). The check keeps no audience model of its own: the gate's case table states each way and edge. A line
    matches by its words and phase, an unmet realm's name read as "an unknown realm"; one the gate gives only another
    way says which. It runs only where the harness records the turn's events (`Turn.perception`: the matrix's
    every-realm half, `simulation/every-realms-report-…`, the turn fuzz, a staged grove and a staged invisible hero);
  - **a line for one realm alone**: a line of a kind whose audience, in its table, is
    its hero's realm's alone (`THE_KINDS_WHOSE_AUDIENCE_IS_ONE_REALMS_ALONE`, read from the engine's tables: a
    hero's hit-point rise in a fight, the surgeons' word to a fallen duellist's realm, a hero's maximum-HP rise or fall outside
    a fight, R-117 and R-179, and a hero hardened after a fight outside one, R-118) is read by another realm than the one its fact names or one its hero served this turn,
    whatever audience the engine gave it (the recorder notes each event's kind and the realm its fact names).
    Clairvoyance's lines are allowed. It runs where the harness records the turn's events.

  What they can't see yet: in a harness that doesn't record the events (the page's matrix), a private line not on the list (a skill rise, say); a fault in the gate (the audience check asks it; its case table is its guard) or a line it keeps from the realm that should read it; whether the engine gave an event the right
  audience, but for the kinds for one realm alone (their type takes only their realm; the audience check takes the rest as given: every realm's report against its baseline sees a change; a kind whose caller gives its audience is held to the forms pinned for it, where a pinned game files it: `simulation/each-kind-of-line-whose-caller-…`); the
  portal's name tables (`LOOKUP_TABLES`, for colouring names; until P2-06 trims a report to its reader); Spy stealth and the spotting roll in your own land (only Invisibility is checked); a name two heroes share.
  They read only the reports a harness has: the turn fuzz's human realms, the matrix's scripted realm, every realm in
  the matrix's every-realm half and in `simulation/every-realms-report-…`.

## The other helpers, the seed, and the copy of the site a test reads

- **`lib/strict-schema.ts`** is the one way a test parses with the schemas of `src/schemas/`: `strictIssues(schema, value)` lists where a value fails the schema's strict version, `strictVersionOf(schema)` (in `src/schemas/the-strict-version-of-a-schema.ts`, for the check of a saved game at load too): the same schema with every object `z.strictObject` (the schemas' `z.object` drops a key it doesn't name; this refuses it, at any depth). A kind of schema it doesn't know stops it.
- **`lib/personal-combat.ts`** (on the engine's modules) gives a test personal combat:
  `await personalCombatEngine()` gives it fresh modules, the dice seeded (1 unless asked), and a turn's context on a
  new bot world, the world the bare `vm` made from the same seed, byte for byte. `call(name, …)` calls an engine
  function by name, with that context first if it takes one; `base`, a living hero of a realm to build heroes from;
  `MON`, the guardian table; `pinned` fixes the engine's dice (`kcRng.use`) for one call; `wordsOf(narrative)` a
  fight's lines in words, as the views write them (a personal combat's lines record facts), and
  `wordsForEveryoneInTheFight(narrative)` those of the lines for everyone in it (not those for one realm alone). A table, `kcRng` or a function
  to stand in by `vi.spyOn` is imported after it (`await import(…)`), so it is the same fresh module the functions use
  (`bolt-damage` stands in `d100`; `xp-fight-win` and `xp-fled-fight`, `trySkillGain`). The context is the one
  `createTurnContext` makes, whole at birth.
- **`lib/hostile.ts`** and **`lib/screens.ts`** are the hostile-name harness. `screens.ts` has one tour per
  page: a staged world whose player-chosen strings come from `names(kind)`, the page's modes (who is looking) and its
  screens, run in jsdom (`runJsdom`) or Chromium (`runChromium`, given a browser and a server's address, or a folder
  to serve) against any copy of the site. Each page is handed the fake database (`lib/fake-db.ts`) holding its tour's
  world, as data (`fakesWorld`): the Hall of Fame's, the Overlord's, or the GM's tables, which the player's tour reads
  too. A step reaches that world as `kcTheFakesWorld` (its tables, and the calls that fail: `failing["table.op"]` or
  `failing["rpc.name"]`) and the fake as `kcTheDbATestHandsThePage` (a step may put its own answer in place of one of
  its functions, such as a refused sign-in). `hostile.ts` gives the
  names (`'hostile'`: every payload at once, with the field's name in front; `'ordinary'`: apostrophes, accents and
  hyphens) and `inspect(document)`, which finds a value that became an element or code, or a handler that doesn't
  parse. `lib/each-screen-of-a-pages-tour-shows-hostile-names-as-text-in-jsdom.ts` makes a page's hostile-name tests
  in jsdom (`page/the-*-hostile-names-show-as-text-…`); `browser/hostile-names.spec.ts` is the same in Chromium.
  Converting a page to `kcHtml` adds its tour. A tour
  may give its page longer to start (`bootWait`), and a mode with `bootError` is a page that can't start: its error is
  expected, and its screen is the boot-failure message. In jsdom, a promise the page leaves rejected is a page error (jsdom
  doesn't fire `unhandledrejection`, so Node would otherwise end the test). A step may hold the page's own short timers:
  the player portal's orders mode queues them and runs them in order at the end of each step, so no screen is caught
  halfway; every player-portal mode holds the Dispatches poll. The report and Dispatches modes run the orders' running
  account's timers at once, and the GM watcher's failed run reads a fixed time, so two runs of one site show the same
  screens (10 runs, none differ).
- **`tests/tools/same-dom.ts`** (run by hand, not in `npm test`): every screen of a tour, with ordinary names, on two copies of
  the site (e.g. `main`'s and the branch's), compared as parsed DOM; a string in a handler is compared by its value, however
  it's quoted, and what a build or the clock writes (a build line, the GM records' build, a retry time) reads the same. A pull request that converts a page shows its output.
- **`lib/fake-db.ts`** is the tests' one fake of the database, a small in-memory `Db`: a page test hands it to the
  page; it answers each query as asked and never imitates the access rules, which the access layer's tests check
  against the local Supabase ([the access layer](the-database-and-what-it-holds.md#the-access-layer-srcdb)).
- **Fixed seed.** `npm test` sets `KC_SEED`. `boot.ts` then replaces the test process's `Math.random` with a seeded
  generator (sfc32), and gives every jsdom page a seed (`KC_RNG_SEED`) before its scripts run. The page's dice,
  `kcRng()` (`src/engine/rng.ts`), are the same generator seeded the same way; the page's `Math.random` gets
  the same seed, for anything outside `src/`. So a run's random choices repeat with the same seed. To fix dice in a
  page that has booted, use the page's own hook, never its `Math.random` (nothing in `src/` draws from it):
  `kcRng.seed(n)` starts again from seed `n` (the property tests, for each input), and `const was=kcRng.use(fn)` …
  `kcRng.use(was)` draws from `fn` for a while (`lib/personal-combat.ts`' `pinned`, `arrow-damage`, `bolt-damage`,
  the screenshot tour; on the engine's modules, `lib/hand-made-battle-lines.ts`' `withTheDice`) ([traps.md](../traps.md#dice-come-from-kcrng)).
  Around `runTurn` that pins only the turn's seed: each turn plays on dice of its own, made from one number of the
  page's.
  A test that cuts code out of `src/` by its syntax tree and runs it on its own gives it a `kcRng` or `kcClock` of its own
  (`tests/unit/the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing.test.ts`). A page's clock (`Date`) is pinned only when a test
  asks: `bootJsdom(html, {seed, now})` gives the page its own seed and a clock that starts at `now` and moves on 1 ms at each reading, so a turn
  run that way is byte-identical every time (`deterministic-boot`). Otherwise runs are repeatable in practice but
  not guaranteed byte-identical. The engine reads that clock through `kcClock()` (`src/engine/clock.ts`). Pages opened
  in Chromium are not seeded: their dice seed themselves from the browser's `crypto`, as on the live site
  (`chromium-boot` checks it); a browser spec's own jsdom turn is (`map-fits-panel` gives its page the seed the
  script's got).
- **Staged games are in manual turn mode** (`staged-turn-mode`). In "auto" or "deadline" mode the GM portal's
  auto-turn watcher checks the game 3 s after sign-in, then once a minute: it reads the page's clock at a moment that
  depends on load, and runs a turn by itself once every realm's orders are in.
- **`KC_SITE=<folder>`** points every test, and the browser specs' server, at another copy of the site, e.g. a
  deliberately broken one to prove a check fails. Not the tests that read `src/` (`lib/engine.ts`, `lib/source.ts`,
  the engine's modules, [above](#how-the-tests-reach-the-site)): their fail-first proof is a planted copy of the branch.

## CodeQL reads the tests too, and any alert fails the merge

The rule, and what checks it, are in [traps.md](../traps.md#codeql-reads-the-tests-too-and-any-alert-fails-the-merge).
The forms CodeQL calls safe in test code:

- Strip a pattern until the text stops changing: `text = text.replace(…)` in a loop, the result flowing back into the
  same name.
- Replace every match (`/…/g`) and escape every special character, the backslash too.
- Match a tag with the `i` flag, and an end tag like `<\/script\b[^>]*>`.
- Resolve a path a test reads (`path.resolve(root, name)`), check it starts with `root + path.sep` in an `if`'s
  condition, and read it in that branch (a check held in a variable isn't seen).

CodeQL follows the value, not the meaning: `[was, text] = [text, text.replace(/<[^>]*>/g, '')]` in a loop is still an
alert, and `was = text; text = text.replace(…)` is not.
