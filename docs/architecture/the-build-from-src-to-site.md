# The build: `src/` becomes `site/`

`src/` is the source and `site/` is build output: git-ignored, published by the deploy, and opened by
every test. **Edit `src/` (or `public/`), never `site/`**: the next build overwrites it. The site's code is
ES modules, built by Vite; every file is TypeScript (`.ts`).

- **`npm run build`** (`tools/building-the-site/build.ts`, a few seconds) runs Vite once per page. Every
  `src/*.html` is a page (`index.html`, both portals, the Hall of Fame, the Overlord page, both rulebooks). Vite
  follows each page's `<script type="module" src>` through every `import`, and writes one script holding the page's
  code, with no `import` left (`assets/<page>-<hash>.js`), and its stylesheet (`assets/<page>-<hash>.css`). Built one page at a time,
  each bundle stands alone, which is what lets a test run it as a classic script in jsdom. `public/` is copied as it
  is: `kc-config.js`, `kc-staging-footer.js`. supabase-js is the pinned npm package's browser build, copied unchanged
  as `assets/supabase-js-<hash>.js` ([the pages](the-pages-how-a-portal-boots-and-how-a-page-builds-html.md#supabase-js-a-copy-served-with-the-site)).
- **The options**, in `tools/building-the-site/build.ts` (one place, for the build and for `npm run dev`): no minifying (a live error's
  stack keeps the code's names), `target: 'esnext'` and no module preload (the code is left as written, nothing is
  added), relative paths (`base: './'`), and names with a hash of the file's content: a change to a page's code
  or stylesheet gives that file a new name, and an unchanged file keeps its own, so a browser keeps its cached copy.
  Two builds of the same `src/` are byte-identical (`pages-build`), names and all, when run from the folder that holds
  `src/`: Rolldown names each module in a bundle (`//#region src/…`) from the folder it runs in. Constants are not written
  in where they are read (Rolldown's `inlineConst` is off), so every constant keeps its name. Rolldown, Vite's bundler,
  still leaves out a function or constant nothing reaches, writes each top-level `const`, `let` and `class` as a `var`,
  and lays the code out its own way. It strips the types from the `.ts` files with the settings of `tsconfig.json`,
  some of which change the code it writes (`useDefineForClassFields`, for one): so `tsconfig.json` is an engine path
  (the balance matrix plays a change to it).
- **Each page's entry is `src/ui/<page>/page.ts`** (the rulebooks': `src/rulebook/toc.ts`). It imports the page's
  files in the order they ran as classic scripts, `globals.ts` last. Each file imports by name what it reads from
  another; ES modules run each file after the files it imports, so
  a constant read as a file loads can't be read before its line has run, unless two files import each other
  ([traps.md](../traps.md#a-constant-read-at-load-time-must-live-in-a-leaf-module)). No cycle may appear; none is known,
  and the baseline is empty ([the layers](the-layers-of-src-and-the-module-map-generated-from-its-imports.md#the-known-findings)). Which files make a page is read the same way by `tools/the-sites-pages/pages.ts`, for the tests and the
  balance runner; `tests/static/pages-build.test.ts` checks it names what Vite's build holds, and that every file
  under `src/` is in some page.

## The folders of `src/`

- **Folders say what most of a file is**: `engine/` (rules, bots, world generation; `engine/sight/`, the sight rules
  the engine asks as it resolves and the report applies, and what a realm may see of the world: `playerView`, from which alone the report is built), `views/` (every realm's turn report, the lines each realm reads: `playerEvents`; `views/prose/`, the words of each line, written after the engine), `db/` (the version guard, the page's client, `Db` and the database's types),
  `content/` (the data file and the content rows), `shared/` (the player portal's one door to the engine: it re-exports the rules of
  `engine/rules-on-plain-values/` the portal calls, and nothing else; [the rule registry and the one source for shared rules](the-rule-registry-and-the-one-source-for-shared-rules.md#kingdoms-call-datats-the-one-source-for-shared-rules)),
  `schemas/` (the types of the world, and the bots' weights' shape, from Zod schemas: below), `ui/<page>/` (each page's styles,
  its entry and the rest of its code), `ui/shared/` (`kc-safe.ts`), `rulebook/`. The
  templates are at the top of `src/`. The GM portal's code is its own files, every file of `engine/`, `views/` and
  `content/`, `db/`'s three code files, `ui/shared/`'s and some of `schemas/`; `src/engine/run-turn.ts` holds the turn,
  `resolveTurn` (~250 lines in a file of ~380). The player portal's
  is its own files, some of `content/`, the files of `ui/shared/`, `db/`'s three code files, `src/shared/`'s file and
  the folder `engine/rules-on-plain-values/`. A page's count changes with most pull requests, so no doc gives it:
  `pageModules(page)` in `tools/the-sites-pages/pages.ts` lists a page's modules in the order they run
  (`npx tsx -e "import { pageModules } from './tools/the-sites-pages/pages.ts'; console.log(pageModules('kingdoms-call-gm-portal.html').length)"`).

## The types

- **TypeScript checks the site** (`tsconfig.json` includes `src/`, with the browser's types; one project), every file of
  it: lint refuses the line that switches the check off (`// @ts-nocheck`) in every TypeScript file, and an error is
  cleared with a change that keeps every value ([freeing a file](freeing-a-file-of-its-ts-nocheck-line.md)).
  `src/globals.d.ts` declares what the modules read without importing it:
  `KC_CONFIG` and `supabase` (the pages' classic scripts), `KC_RNG_SEED` (the tests' seed) and each page's declared
  globals (`tests/static/globals-d-ts.test.ts` checks it names exactly those). No file of `src/` may claim what the
  compiler can't check: a type assertion (`x as T`; `as const` is fine) or a non-null assertion (`x!`) is a lint error, in every file.
- **The types of the world come from Zod schemas, in `src/schemas/`**: the saved game state (`saved-game-state.ts`: `GameState`, `Realm`, `Character`, `Army`, `Item`,
  `Province`, `Grave`, `Mercenary`, and the shapes they share), the orders a realm submits (`orders-a-realm-submits.ts`:
  `OrdersARealmSubmits`, `PhaseOrder`, `EncounterPlan`) and the branded ids (`ids-of-provinces-heroes-and-realms.ts`:
  `ProvinceId`, `CharacterId`, `RealmIndex`, so a hero's id can't be passed as a province's). Each type is
  `z.infer` of its schema, so one definition types the code and checks a save at load
  ([a saved game its version its upgrade its check](a-saved-game-its-version-its-upgrade-its-check.md#a-saved-game-its-version-its-upgrade-its-check)), and later a database row. They are written from the balance matrix's saved states and tidied by hand. `src/` imports them as
  types only (`import type`) but once: the save's upgrade imports the check of a saved game for its code, so
  the GM page's bundle holds the check, the saved state's schema and Zod, and no other page's holds any; `pages-build`
  and dependency-cruiser refuse a second value import. Their objects are `z.object`, which drops a key it doesn't name;
  their strict version (`src/schemas/the-strict-version-of-a-schema.ts`) refuses it,
  for the check and the tests (`tests/lib/strict-schema.ts`'s `strictIssues`), and `tests/unit/the-saved-game-state-schemas-parse-every-state-of-a-matrix-game.test.ts`
  parses a whole matrix game's states and orders. What is made for one fight and never saved is a plain interface, not
  a schema, declared in the file that builds it (a file of types alone would be in no page, which `pages-build`
  refuses): the fighter of a personal combat, `AFighterInAPersonalCombat`, with the wards he wears,
  `TheWardsAFighterWears`, his status and an item's or a guardian's perk's riders, in `personal-combat/helpers.ts`
  (the wards and the riders are the items' registry's stage types, which it exports by the same names); an item as the
  slots read it and a hero as his items are read, `AnItemAsTheSlotsReadIt` and `AHeroAsHisItemsAreRead`
  (`items/equipment.ts`); a skill's level and its sources, `ASkillsLevelAndItsSources` (`heroes/skills-and-hp.ts`);
  and a discovery's effect, `TheEffectOfADiscovery` (`discoveries.ts`), which every discovery hook hands its readers.
- **The content's and the engine's own types**, types only, so no file the build makes changes with them:
  - **In the data file:** `UnitType` (the keys of `KC_UNIT_TYPE`), `PrimalUnitType`, `ElementalUnitType` and
    `HumanoidUnitType` (the rest); `Quality`, `Skill`, `MagicSchool`, `Alignment` and `HumanoidRace` (from its lists, each
    `as const`) and `Terrain`. Its tables keyed by unit type end in `satisfies` on the part each covers, so a unit
    left out of one fails to compile ([traps.md](../traps.md#a-new-army-unit-is-a-dozen-tables);
    `tests/static/a-unit-left-out-of-a-data-table-fails-to-compile.test.ts`).
  - **In the engine:** `TurnContext`, the turn's context (every field `resolveTurn` adds), in
    `engine/turn/context.ts`; `LogLine`, a line of the GM's log, in the events file; `OrderKind`, the 61 kinds an
    order's action reads as, beside `PHASE_ACTION_MAP` (`engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts`;
    both built from the hero orders' rows in content):
    `processOrder` reads an order's action as one, so a kind with no resolver in the hero orders' registry fails to compile. TypeScript
    checks these types and the map's `satisfies`, and every file that reads them against them (a line's `targets` may
    hold null: callers pass `[c.player]`). In
    `src/schemas/orders-a-realm-submits.ts`: `TurnOrder` (a hero's order for a phase as the turn holds it) and
    `TheTurnsOrders` (every hero's, `GameState.turnOrders`); in the events file
    (`engine/turn/events-and-their-audiences.ts`), `NarrativeLine` (a line of a fight's narrative: its words, or the
    fact they are written from). Engine files declare a few shapes of their own
    (`LadderRow` in `battle/ladder.ts`, `SightContext` in
    `sight/heroes-in-sight-features-discovered-and-army-size-bands.ts`, `UnitAbilityContext` in `battle/strength.ts`,
    `UnitFateOptions` and `ABattleLinesTier` in `battle/fates.ts`, `ArmStrContext`, what a caller tells `armStr` of the
    battle, and `CommandMultiplier`, a command-stage multiplier a ladder row applies, in
    `battle/terrain-and-unit-strength.ts`, whose terrain table, `TERRAIN_MODS`, is content's
    `KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND`, whose rows end in `satisfies` on the units each lists, so a unit left out fails to compile);
    `battle/lines.ts` declares the battle grid's: `BattleRow` (a unit's row as the grid takes it, and the marks the grid
    stamps on it, `_g` and `_faced`), `GridCell` (a placed unit: its row, its part in the line, its strength),
    `GridUnit` (a unit as it was scored), `BattleGridCells` (a side's grid as placed) and `BattleGrid` (the same grid
    once `battleRegrid` has added `units` and `total`, and `face` once `battleFacing` has faced it), with the facing's
    (`GridFacing`, `AFacedSide`), the engagement's (`ASidesEngagement`) and the deployment's (`ABattlesDeployment`).
    Its short unit codes, `UNIT_SHORT`, end in `satisfies Record<UnitType, string>`, so a unit left out fails to
    compile;
    `army-tables.ts` declares a unit, a hero and a province in a battle, `ArmyInABattle`, `HeroInABattle` and
    `ProvinceInABattle`: an `Army`, a `Character` or a `Province` plus the marks a battle writes and wipes before the
    save, and the turn's marks that Early Winter or the new turn wipes, which the saved state's
    schema doesn't hold
    ([traps.md](../traps.md#a-battle-only-mark-is-not-part-of-the-saved-state)). Its two master tables, the cost and the
    speed by unit type, end in `satisfies Record<HumanoidUnitType, number>` (their written part; the primal rows are
    added as the file loads), and the schemas' file names a feature
    (`ProvinceFeature`) and a minor title's key (`MinorTitleKey`).
  - `tools/the-sites-pages/pages.ts` reads a module's imports that bring code, so an `import type` (of `src/schemas/`, say) adds no file
    to a page; a package's import (Zod) adds none either: its files aren't under `src/`
    ([traps.md](../traps.md#a-package-imported-from-src)).

## The engine, and a new file

- **The engine is `engine/` and `views/`**: nothing in them reads the screen, the database or the page's other
  globals, and every name they read is imported from them or the data file: the turn's database and screen work and the reports'
  build stamp are in the turn's shell (`ui/gm/turn-shell.ts`).
  `tests/lib/engine.ts` bundles them with Vite (the data file, then the two folders in the GM page's order:
  `engineEntryFiles()` in `tools/the-sites-pages/pages.ts`) and runs the bundle in a bare Node `vm`. The Hall of Fame's GM-side code
  reads the database and the screen, so it is `ui/gm/hall-of-fame.ts`.
- **A new file is imported where it is used**, and by the page's `page.ts` if it does something as it loads. A file
  no page reaches fails `pages-build`; an import of a file that isn't there stops the build.

## Who builds, the deploy and the dev server

- **Who builds:** `npm test` and `npx playwright test` before any test (`tests/setup/global.ts`; not when `KC_SITE`
  names another copy), `npm run balance` (and the base branch's copy, with that branch's own build:
  `tools/the-seeded-games-their-setup-and-their-figures/sides.ts`), every CI job that tests, and the deploy and staging, each in a `build` job of its own. The deploy's `build` job runs just before the site is published, after production is migrated; staging's
  runs first, then the staging job waits for CI. Each installs the build's tools first (`npm ci --ignore-scripts`: without
  the packages' install scripts, which the build doesn't need), builds `site/`, and hands it on as an artifact. A
  `build` job may only read: no write permission, no environment, no secret. The job that publishes (`deploy`, with
  the Pages token; `staging`, with the staging secrets) downloads that artifact and runs no `npm` and no build; no job
  that can write, runs in an environment or reads a secret does (`tests/static/harness.test.ts` checks all of it).
- **A deploy keeps the files a cached page names** ([traps.md](../traps.md#a-deploy-keeps-the-files-a-cached-page-names)).
  GitHub Pages replaces the whole site on each deploy, and its cache hands out a page for up to 10 minutes after it, so
  a page cached before a deploy can ask for a bundle the new site has renamed. Between the build and the upload, each
  `build` job runs `tools/deploy/keep-the-previous-deploys-files.ts` (plain Node, no install): it reads the previous
  site and puts back every file that site's pages name (scripts, stylesheets, and the `url()`s in their
  stylesheets), and every file its `published-files.json` lists as live within the last 24 hours, that the new build
  lacks. A file the new build makes is never overwritten. It then writes the new `published-files.json`. The deploy
  reads the previous site from the newest Deploy run on `main` whose `deploy` job succeeded (a run can succeed with that
  job skipped, having published nothing): its `github-pages` artifact, exactly what it published (`actions: read`; kept 30 days). With no artifact (none yet, or expired: the last deploy is over 30 days
  old), it reads the live site over HTTPS. Staging reads its previous site from a shallow clone of the staging
  repository, which is public. Anything wrong (no previous site, a missing file, a failed request) stops the `build`
  job, so nothing is published and the site stays as it was (`tests/unit/a-deploy-keeps-the-files-a-cached-page-still-names.test.ts`,
  `tests/browser/a-page-opened-before-a-deploy-still-loads-its-files.spec.ts`). The site grows by about 1 to 3 MB a
  deploy while the old files are kept.
  Run `npm run build` yourself before opening a page.
- **`npm run dev`** (`tools/the-dev-server/dev.ts`) serves the pages with Vite's dev server, against the local Supabase only: it serves
  `kc-config.js` from `public/dev/kc-config.js` (git-ignored, never published; `npm run dev -- config` writes it from
  `npx supabase status`), and refuses to start without one, or with one that names another database
  (`tests/unit/dev-server.test.ts`). Its pages' footers say "build dev"; the rulebooks' say when their rules last changed.
- **Each page's version is filled in by the build** ([Versions](the-database-and-what-it-holds.md#versions)): the footer's build line and two
  metas, after Vite, and `version.json` beside the pages; then each rulebook's footer, the day its rules last changed.

## Edit `src/`, never `site/`

`site/` is build output ([above](#the-build-src-becomes-site)): git-ignored, and
rewritten from `src/` by every test run. An edit there is never committed, and the next build quietly undoes it.

- Change the file in `src/` (or `public/`, for what is copied as it is). A page's files are what its entry
  (`src/ui/<page>/page.ts`) imports, directly or not.
- A new file is imported where it is read (and by the page's `page.ts` if it does something as it loads). A file no
  page reaches fails `pages-build`.
- A page opened in a browser reads `site/` as last built: run `npm run build` first. A test run builds it itself,
  one file run alone (`npx vitest run <file>`) too.
  `npm run dev` serves `src/` as it is, against the local Supabase ([above](#the-build-src-becomes-site)).

## A deploy keeps the files a cached page names

Each page's bundle and stylesheet are named by their content (`assets/<page>-<hash>.js`), so a change
renames them. GitHub Pages replaces the whole site on each deploy, and its cache hands out a page for up to 10 minutes
after it: a page cached before the deploy asks for its old bundle, which the new build doesn't have. The build jobs
put the old files back ([above](#the-build-src-becomes-site)).

- **Never publish `site/` without the keep step** (`tools/deploy/keep-the-previous-deploys-files.ts`, between
  `npm run build` and the upload in both build jobs). Without it, every page cached before the deploy breaks for up to
  10 minutes: its bundle answers 404, and the page stays on "Loading…". `tests/static/harness.test.ts` checks the
  step is there, right after the build, and that it can't be skipped or fail quietly.
- **Never rename `published-files.json`.** The next deploy reads it from the previous site to know which older files
  to keep for 24 hours. Under another name, the next deploy keeps only what the previous pages name, and a page two
  deploys old (deploys can come minutes apart) loses its files.
- **A read of the live site in the 10 minutes after a deploy can be the previous deploy**, page or file, and a query
  string doesn't help (the cache ignores it). A check by hand or a script that reads the live site waits 10 minutes.
- **Never rename `version.json`, and never type a version by hand.** The build writes each page's version into it: the footer's build line, from the marker `<!--kc-build-->`, and the metas `kc-build` and
  `kc-page-version`. Open pages read `version.json` to learn that their page has changed (the GM tab's reload before
  a due turn). A page's fingerprint is its HTML before these are filled in, so another commit alone changes none.
- **A test that compares two builds builds each from the folder that holds its `src/`.** Rolldown names each module
  in a bundle (`//#region src/…`) from the folder it runs in, so a copy of `src/` built from elsewhere differs in every
  bundle, and so in every name (`tests/unit/a-deploy-keeps-the-files-a-cached-page-still-names.test.ts`).

## A job after a skipped job is skipped, unless its `if` says otherwise

A job whose `if` names no status function (`!cancelled()`, `always()`, `success()`, `failure()`) gets GitHub's
`success()`, which reads **every** job before it in the `needs` chain, not only the ones it names. In `deploy.yml`,
`migrate-production` is skipped on every merge that adds no migration, so a job after it with a plain `if` is skipped
too, and the run still shows "success". That is how the deploys of #184 to #186 published nothing.

- **A job after one that may be skipped says `!cancelled()` and the results it needs**, as `build` and `deploy` do
  (`deploy`: `!cancelled() && needs.build.result == 'success' && github.ref == 'refs/heads/main'`).
  `tests/static/harness.test.ts` refuses `deploy` without them, or with `always()`.
- **"Success" on a run doesn't mean it published.** Check the `deploy` job, and the live `version.json`'s commit (after
  the 10-minute cache). The keep step finds the previous deploy the same way: the newest run whose `deploy` job
  succeeded.

## A constant read at load time must live in a leaf module

The site's code is ES modules: each file runs after the files it imports. That orders almost everything by
itself, but not a cycle: when two files import each other, one of
them runs first and finds the other's top-level `const`/`let` not yet set. Read as a file loads, that is a
temporal-dead-zone `ReferenceError`, and at the top level it stops the page: the portal hangs on its spinner (the
boot-failure reporter shows the error). Rolldown, the bundler, writes each top-level `const` as a `var`, so in the built
bundle the read may instead find `undefined`, silently. Inside a function, read later, a cycle is harmless.

**A new cycle fails `npm run lint:arch`** (CI and `npm run check` run it). None is known. A cycle of `import type` only is let through: types
are erased, so no code runs in its order.

- **A constant another file reads as it loads lives in a file of its own that imports nothing**
  (`engine/items/hoard-categories.ts`, `engine/bots/specialist-skills.ts`, `engine/bots/schools.ts`,
  `ui/player/l79-orders.ts`, which imports only a content file). A file
  that imports nothing, or only `src/content/`, always runs first.
- **What files do as they load keeps its order through the page's entry** (`ui/<page>/page.ts` imports every file in
  the order the classic scripts ran). The engine's bundle (`tests/lib/engine.ts`) takes the same order. Don't reorder
  `page.ts`. The item tables don't hang on it: the treasury is built once, in `engine/items/equipment.ts`'s load pass
  (the copies, the tiers, the minted items), which fills the tables `engine/items/tiers-and-hoards.ts` declares; the
  tiers file imports nothing that reaches the equipment file, so its tables exist before they are filled, whichever
  file is reached first. The no-cycle rule keeps it so.
- Code that runs at top level calls only top-level helpers. A lifted engine helper may need the turn's context
  (`effStat(turnContext, c, stat)`; use `effSkillOf` outside a turn), and one handed to another as a value is wrapped
  with it (`(...a)=>f(turnContext,...a)`, as the bots' duel forecast is). Declare shared helpers as hoisted
  `function`s.
- Prefer building lookup tables lazily inside the function that needs them over a top-level IIFE.
- Never declare a top-level name in two files of one page: Rolldown would rename one in the bundle, and the engine's
  bundle refuses to load (`tests/lib/engine.ts`). New shared names in the data file start `KC_`.
- Never move a table that references portal code into the data file.

`npm test`'s page test `every-page-of-the-site-boots-in-jsdom-…` (jsdom) and the browser spec `chromium-boot`
(`npx playwright test`) catch a page that doesn't boot.

## A package imported from `src/`

`src/schemas/` imports Zod, the first package `src/` imports for its code (supabase-js is a served copy, not
an import). The harness reads `src/` as files, so a package needs two things:

- **`tools/the-sites-pages/pages.ts`'s `importsOf` leaves a package's import out** (a name that doesn't start with `.` or `/`): its
  files aren't under `src/`, so they are no page's sources, and `package-lock.json` (an engine path) says which version
  a page is built with.
- **A copy of `src/` outside the repository finds the repository's packages.** Node looks for `node_modules` from the
  importing file's folder upwards, so a test's planted copy in a temporary folder finds none. The site's build and the
  engine's bundle take the Vite plugin `packagesFromTheRepository()` (`tools/building-the-site/build.ts`), which resolves a package
  imported from outside the repository from the repository's root; from `src/` itself it changes nothing. A new
  builder of `src/` takes it too. A copy of the whole repository (`git archive`, `rsync`) links `node_modules` in
  instead.
- **A copy of `src/` outside the repository builds with the repository's TypeScript settings.** Vite reads the ones that
  change its code (`verbatimModuleSyntax`, the target) from the nearest `tsconfig.json`, and a planted copy has none
  above it: the site's build and the engine's bundle start from `aBuildOf(src)`, which names it. A new builder does too.
