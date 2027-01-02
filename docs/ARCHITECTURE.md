# Architecture

How Kingdoms Call works now: one line a part, each linking to its topic file under
[architecture/](architecture/), which has the detail. Read this, then the topic file your work touches, then the
entries of [traps.md](traps.md) by title. Line numbers drift; search for the names given here.

## The shape in one paragraph

A static site with no server of its own. Every published page is an HTML file and its one script and one stylesheet
(`assets/<page>-<hash>.js`, `assets/<page>-<hash>.css`), built by Vite from the ES modules in `src/`. The pages talk
straight to a Supabase Postgres database from the browser, using supabase-js and the project's public (anon) key.
**The turn engine runs in the GM's browser tab**: the GM portal generates worlds, runs the bots, resolves turns and
writes each realm's report. Players only submit orders and read what they're given.

## The parts

- **Making a change** ([its topic file](architecture/making-a-change-the-six-kinds-and-the-plans-format.md)): the six kinds of work, what differs between them, and the one format every plan takes.
- **Where a change goes** ([its topic file](architecture/where-a-change-goes-from-an-item-in-game-terms-to-the-files.md)): from an item in game terms to its files, docs, rulings and tests, and the search that finds every copy of a rule.
- **The build** ([its topic file](architecture/the-build-from-src-to-site.md)): `npm run build` (Vite) builds `site/` from `src/`, the published and tested output, and the deploy keeps the files a cached page still names.
- **The rule registry and the shared rules** ([its topic file](architecture/the-rule-registry-and-the-one-source-for-shared-rules.md); an alignment's: [its guide](architecture/the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md), with [a hero's skill and the vows](architecture/the-alignment-abilities-a-heros-skill-his-realm-raises-and-the-vows-boons-and-bonds.md); the discoveries': [the discoveries' registry](architecture/the-discoveries-registry-its-stages-and-how-to-add-a-discoverys-effect.md); the economy's: [its guide](architecture/the-economys-registry-its-stages-and-how-to-add-a-rule-of-the-economy.md); the guardian perks': [the guardian perks' registry](architecture/the-guardian-perks-registry-its-stages-and-how-to-add-a-perk.md); the minor titles' and the Imperial Titles': [its guide](architecture/the-minor-titles-registry-its-hook-points-and-how-to-add-a-perk.md), with [the Imperial Titles' effects](architecture/the-minor-titles-registry-its-hook-points-and-how-to-add-a-perk.md#the-imperial-titles-effects); the race gifts': [its guide](architecture/the-race-gifts-registry-its-stages-and-how-to-add-a-gift.md); the spells': [the spells' registry](architecture/the-spells-registry-its-stages-and-how-to-add-a-spells-effect.md); what a new unit, order or discovery touches: [adding or changing content](architecture/adding-or-changing-content-units-orders-and-discoveries.md)): a content effect is one row in `src/content/` and one entry in its family's registry, and `src/shared/` is the player portal's one door to the engine's rules.
- **A saved game** ([its topic file](architecture/a-saved-game-its-version-its-upgrade-its-check.md)): before every turn, `src/engine/saves/` upgrades the save step by step and checks it with the saved state's Zod schema.
- **The pages** ([its topic file](architecture/the-pages-how-a-portal-boots-and-how-a-page-builds-html.md)): each published file, the copy of supabase-js served with the site, the order a portal boots in, and `kcHtml`, the one way a page builds HTML.
- **The turn engine** ([its topic file](architecture/the-turn-engine.md); [a line of the turn: `emit`, its facts and the reports](architecture/a-line-of-the-turn-emit-its-facts-and-the-reports.md); [the turn's context, and calling its helpers and stages from a test](architecture/the-turns-context-and-calling-its-helpers-and-stages-from-a-test.md)): `resolveTurn` (`src/engine/run-turn.ts`) works a turn out on plain data, and `runTurn` (`src/ui/gm/turn-shell.ts`) does the database and screen work around it; how a line reaches the GM's log and the reports, and what a helper or a stage of the turn takes.
- **The bots** ([their topic file](architecture/the-bots-how-a-computer-realm-plans-its-turn-its-weights-and-how-a-change-to-them-is-judged.md)): what a computer realm does in its turn, in plain words; then, for whoever changes it, what it may know, its passes in order, its weights, how a change is judged, and what each file of `src/engine/bots/` holds.
- **The world's making** ([its topic file](architecture/the-worlds-making-its-stages-their-files-and-how-a-stage-is-moved-into-one.md)): `generateNewGame` makes a new world at Turn 0 in seventeen stages, each in its own file in `src/engine/world/the-worlds-making/`, run in the order of their one typed list; the shape every stage takes, and how one is added.
- **The database** ([its topic file](architecture/the-database-and-what-it-holds.md); [every turn kept](architecture/every-turn-kept-what-a-record-holds-who-opens-it-and-how-it-replays.md)): Supabase Postgres, its structure in `supabase/schemas/`, enforcing inside it each rule that stops a player, since there is no server.
- **The toolchain and the checks** ([its topic file](architecture/the-toolchain-the-checks-and-the-harness.md); [freeing a file of its ts-nocheck line](architecture/freeing-a-file-of-its-ts-nocheck-line.md), and the forms that keep a value: [guards, parameters and types](architecture/the-forms-that-keep-a-value-guards-parameters-and-types.md), [numbers, words and lists](architecture/the-forms-that-keep-a-value-numbers-words-and-lists.md), [the page's elements and events](architecture/the-forms-that-keep-a-value-the-pages-elements-and-events.md)): Vitest, Playwright, TypeScript, ESLint and its own rules, dependency-cruiser, knip, Prettier, the hooks, the ratchet, CI and the mutant scorer, and how a file is freed of its ts-nocheck line with every value kept.
- **The layers and the module map** ([its topic file](architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md)): which folder of `src/` may import which, the known findings, unused code, and the map generated from the imports.
- **The tests' side** ([how the tests reach the site](architecture/how-the-tests-reach-the-site.md), [the browser specs](architecture/the-browser-specs-what-only-chromium-shows-and-how-a-spec-waits.md), [the balance matrix](architecture/the-balance-matrix.md), [its games on GitHub](architecture/the-trial-games-and-the-baselines-played-on-github.md), [the league](architecture/the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md), [Claude's turns](architecture/claudes-turns-the-tools-and-the-skills.md)): how a test loads a page, the engine or the site's code, what only Chromium shows and how a browser spec waits, the matrix that measures an engine change, the league that plays two bot versions against each other (and the tuning tool that searches the weights by it), and the tools that show Claude a realm's turn.

## The code's guardrails

Every change to the code keeps these rules, and this is their one home (CLAUDE.md links it): (1) `src/engine/` and `src/views/` import no
Supabase client, `window` or UI code, so each function there runs on plain data (the imports: `npm run lint:arch`; the
page's names: lint); (2) no `Math.random` or `Date` there (lint: `Math.random` nowhere but `rng.ts`); (3) every line enters the GM's log through `emit`, with its
audience ([traps.md](traps.md#a-line-goes-through-emit)), and the engine emits events, never prose, which `src/views/` writes after [perception](#the-glossary) (`emit` throws on words, and lint refuses them); (4) a content effect lives in the rule registry, not in an `if` on its name inside a resolver; (5) an
iteration order that can change a draw or the outcome is explicit; (6) all code and tests are TypeScript, with
no `any`, `@ts-ignore` or `eslint-disable` without a reviewed allowlist entry, and data crossing a boundary
(database, saved state, content) is parsed by its Zod schema; (7) a new name (a file, a function, a test) is long
and says what it holds or does, and an old name is renamed in a change of its own, never inside a `refactor-only` move.

## The glossary

The words the docs use without stopping to explain them, one line each, with where each is explained in full.

- **A row's id:** each row of the backlog is named by its id: `P<phase>-<nn>` for a step of the first phases (`P1-16`), `B-NN` for a new item, `KD-NNN` for a known defect; a letter after it names one part of a step built in several pull requests (`P1-16q`) ([how to read a row](backlog/README.md#how-to-read-a-row)).
- **A tranche:** work too big for one pull request, split into rows of one pull request each ([a tranche: a stack of pull requests](architecture/making-a-change-the-six-kinds-and-the-plans-format.md#a-tranche-a-stack-of-pull-requests)).
- **A stack:** a tranche's pull requests, each on the branch of the one before, merged as one group from the top.
- **A run:** a session, often left to work unwatched, that builds a tranche: a conductor gives each row to an agent of its own, and writes no code itself ([building a tranche as a stack](architecture/making-a-change-the-six-kinds-and-the-plans-format.md#building-a-tranche-as-a-stack); left unwatched: [a run no one watches](ways-of-working/a-run-no-one-watches-before-leaving-it-its-heartbeat-and-its-note.md)).
- **A unit:** steps that must go live in a fixed order (expand, wait, then contract), because only part of them would break the live site. Unit C is one; which are done and which open: [how to read a row](backlog/README.md#how-to-read-a-row).
- **The balance matrix:** a fixed set of seeded games, played and compared game by game with a committed baseline, to show whether an engine change changed play ([the balance matrix](architecture/the-balance-matrix.md)).
- **The balance report:** the comment CI posts on a pull request that changes the engine: what the matrix's games show changed, or "no change".
- **The ratchet:** the counts in `tests/ratchet.json` (lint's suppressions, the engine's checks on a content name, the files still in JavaScript, and others), which may fall but never rise ([the quick check, the ratchet and CI](../tests/README.md#the-quick-check-the-ratchet-and-ci)).
- **BOT-V1:** the change by which a computer realm plans its turn from its own realm's view, as a player does, not from the whole saved game ([its rows](backlog/the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)).
- **The Overlord:** the one account above all others: it reads every game, and offers and takes back the Game Masters' role ([the database and what it holds](architecture/the-database-and-what-it-holds.md#the-database-supabase)).
- **Perception:** the part of the turn that works out, for each realm, the lines it reads and what it may see of the world (`playerEvents` and `playerView`); the realm's report reads nothing else, and the bots plan from the same view (BOT-V1) ([the turn engine](architecture/the-turn-engine.md)).

A step's id in a code comment (`P1-16q`) is a backlog id: a finished step is in the finished lists that
[the backlog](backlog/README.md) links. A step's "Decision N" is the history of an old plan with no public text: where
one still matters, the doc it applies to states the rule itself.
