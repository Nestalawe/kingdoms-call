# Where a change goes: from an item in game terms to the files

A batch's items speak of the game: a spell, a title, a warning in the report. This file takes an item from those words to
the folders and files that hold it, the topic file and the traps with the detail, the rulings that bind it and the tests
that pin it. It names places and links to the rules; it restates none of them. Read [CLAUDE.md](../../CLAUDE.md) first.

## Find every place first: the search

An item's rule is often written in more than one place ([traps.md](../traps.md#a-rule-written-twice-must-change-twice)),
so find them all before you plan the change. Search; don't read the long files whole.

1. **The rulings.** Search the index for the item's nouns, `grep -i '<noun>' docs/rulings/the-index-*.md` (one file a topic, about 90 KB together).
   A ruling's own file names the tests that hold it, under "Enforced by". Read the ruling's own file before you change its rule.
2. **The tests.** Search the list, `grep -i '<noun>' tests/every-test-its-level-and-what-it-checks.md` (about 228 KB).
   A test's header says which code it reaches; that is often the quickest way into `src/`.
3. **The code, by three keys:**
   - the content's **key**: its id or slug as `src/content/` spells it (a discovery's id, an ability's slug);
   - its **nouns** as players read them (the spell's name, the title's name, "spotted");
   - its **numbers**: the figure the item changes, and when a number moves, the old figure too (in `src/views/prose/`,
     the content rows' words and both rulebooks).
4. **The function and its callers.** Once you find the function that works the rule out, search its name: every caller
   is a place the change reaches (the order, the report's forecast, the player's form). Then search the rule's numbers
   and words again outside it, for copies written inline (a battle file, a duel, the report).
5. **The player portal's copies** that restate an engine rule are the ones `the-player-portals-copies-agree-with-the-engine`
   checks, imported from their page files (its forecasts: `the-order-forms-forecasts-agree-with-the-turn`'s). A rule it shares is written once, in `src/engine/rules-on-plain-values/`.

The player portal's files are named after their first section, not everything they hold: find a field, a forecast or
a hint by its words or its function's name, not by the file's name.

## The areas of the game and their folders

| Area, in game terms | Where in `src/engine/` (and beside it) |
|---|---|
| Heroes: skills, experience, hit points, fame, death, chases | `heroes/` |
| Armies and units: marching, recruits, drill, the sea lift, Defend | `units/`, the tables in `army-tables.ts` |
| Battles | `battle/` |
| Personal combat: duels, encounters, lair guardians | `personal-combat/` |
| Spells: the cast chance, battle magic, Plague and the Bless ward | `chances-and-lair-grades.ts`, `magic/`, the Cast Spell order's `orders/spells/` |
| Magic items | `items/`, and their effects in `rules/magic-items/` |
| Discoveries | `discoveries.ts`, and their effects in `rules/discoveries/` |
| A realm's alignment: its creed's rules, its orders, the marks it leaves on a province | the rows in `src/content/alignment-abilities-their-keys-names-numbers-and-words.ts`, their effects in `rules/alignment-abilities/`, the orders in `orders/alignment/`, the marks in `world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts` |
| Imperial titles: who holds one, the reckoning (the merit toward one is added by the order or spell that earns it: search its counter) | `titles/` |
| Sight: who sees whom, spotting, what a province shows | `sight/`, and `src/engine/sight/what-each-realm-may-see-of-the-world.ts`; the numbers of `armySizeBand`, `spotEnemyInOwnedProvince` and `applySpySuccess` in `src/content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts`; the parts of the sight rule the report and the bots both read (each copy hands in its own three sets) in `src/engine/sight/the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts` |
| The warnings of a rival's hero in your land | `turn/intrusion-warnings.ts` |
| Spies: what a spy learns | `espionage/`, and the espionage orders in `orders/` |
| Relations between realms, captures | `realms/`; the three states, the Treat and the map's name for each state in `src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts` (the player portal's popup and Diplomacy card read them too: `ui/player/map-symbols.ts`), the diplomacy ladder (each declaration's step, the overture's kind, the small game's alliance limit) in `src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts`, and the key of a pair and its entry's one reader in `rules-on-plain-values/how-two-realms-stand-…` |
| The turn's steps: the new turn, the phases, Early Winter, after the phases, diplomacy and victory | `turn/` |
| The world and the map | `world/` |
| Bots: the orders a computer realm chooses | `bots/`: [the bots' guide](the-bots-how-a-computer-realm-plans-its-turn-its-weights-and-how-a-change-to-them-is-judged.md) says which file decides what |
| Graves, the Grand Designs | `graves.ts`, `grand-design.ts` |

How a turn runs, and what `resolveTurn` calls in order: [the turn engine](the-turn-engine.md) and
[the turn's context](the-turns-context-and-calling-its-helpers-and-stages-from-a-test.md#what-resolveturn-calls-in-order).

## By kind of change

### A number of a unit, spell, item, perk or discovery

- **Where:** the tables of `src/content/kingdoms-call-data.ts`, the one source both portals read (each table's name
  says what it holds: `SPELL_DEFS_P`, `ALL_MAGIC_ITEMS_P`, `SAGE_DISCOVERIES_P`, `MONSTERS_P`, `TITLE_DEFS` and the
  `KC_` tables), or an effect's row in its family's file in `src/content/`, whose names end in `numbers-and-words.ts`.
  A unit's cost is in `KC_EACH_UNIT_TYPES_PRICE_AND_WAGE`; its speed in `src/engine/army-tables.ts`.
- **The words:** a row's own text, and the tables of both rulebooks (below).
- **What a game already running holds:** whether a realm that holds the thing, or a save that copied it, gets the new
  number: [Live saves keep copies](../traps.md#live-saves-keep-copies).
- **The tests:** the static `tests/static/each-*` family checks that a row's numbers are in its words (and for most,
  in the rulebook's table), one test a family (`each-spells-numbers-are-in-its-blurb-and-the-rulebooks-table.test.ts`, and the
  discoveries', perks', unit abilities' and alignment orders').
- **The detail:** [adding or changing content](adding-or-changing-content-units-orders-and-discoveries.md); a new unit:
  [A new army unit is a dozen tables](../traps.md#a-new-army-unit-is-a-dozen-tables); keep a table's order:
  [Order is data](../traps.md#order-is-data).

### A new or changed content effect (an ability, an item's power, a spell's, a discovery's, a perk, an alignment's)

- **Where:** one row in `src/content/` and one entry in its registry, `src/engine/rules/the-registry-of-*.ts`, with the
  effect in `src/engine/rules/<family>/`. Never an `if` on the content's name inside a resolver
  ([the guardrails](../ARCHITECTURE.md#the-codes-guardrails)).
- **The detail:** [the rule registry](the-rule-registry-and-the-one-source-for-shared-rules.md#the-rule-registry); a
  spell's, a discovery's, a perk's, an alignment ability's, a rule of the economy's or a minor title's own "how to add"
  section in
  [the spells' registry](the-spells-registry-its-stages-and-how-to-add-a-spells-effect.md#how-to-add-a-spells-effect),
  [the discoveries'](the-discoveries-registry-its-stages-and-how-to-add-a-discoverys-effect.md#how-to-add-a-discoverys-effect),
  [the guardian perks'](the-guardian-perks-registry-its-stages-and-how-to-add-a-perk.md#how-to-add-a-perk)
  [the alignment abilities'](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md#how-to-add-an-ability)
  [the economy's](the-economys-registry-its-stages-and-how-to-add-a-rule-of-the-economy.md#how-to-add-a-rule-of-the-economy)
  [the minor titles'](the-minor-titles-registry-its-hook-points-and-how-to-add-a-perk.md#how-to-add-a-perk)
  and [the race gifts'](the-race-gifts-registry-its-stages-and-how-to-add-a-gift.md#how-to-add-a-gift).
- **The trap:** [An effect reads only what its hook hands it](../traps.md#an-effect-reads-only-what-its-hook-hands-it);
  for an alignment's rule, [A realm's alignment's rule is a row of its abilities](../traps.md#a-realms-alignments-rule-is-a-row-of-its-abilities).

### A battle's or a fight's rule

- **Where:** `src/engine/battle/` (a battle between armies) or `src/engine/personal-combat/` (heroes and guardians
  fighting). The cast chance and the lairs' grades are in `src/engine/chances-and-lair-grades.ts`. The battle against
  a province's defenders (`combatVsNPC`) calls its five stages in order, each a file of
  `src/engine/battle/the-battle-against-the-defenders/`; the file of the attacker's pre-battle phases types the state
  the stages share and lists each let's writer and readers by stage file. The battle between heroes (`combatVsChar`)
  calls its five stages in order, each a file of `src/engine/battle/the-battle-between-heroes/` (the command stage's
  builders, which two stages share, are a file of their own there); the set-up's file types the battle's own state and
  lists each let's writer and readers by stage file. Each battle's stage functions, with their stages (N0 to N13, H0 to H10:
  their ids, names in game terms and anchors), are listed in the order they run in
  `src/engine/battle/the-stages-of-both-battles-in-the-order-they-run.ts`, and each battle takes its functions from
  it: a stage added, moved or reworded changes its entry there (a unit test holds the list to the code; the battle
  proof reads it). A battle's figures (the margin bands, the battle grid's tables,
  the defender's edge and home, Tactical and Naval, the experience factors, ...) are rows of
  `src/content/kingdoms-call-data.ts`, each named for its rule, not for one battle (both battles, a host's strength
  `armStr` and the best commander's score read the shared ones): a figure changes in its row. The numbers left in
  `battle/`'s code are structure (a percentage, a rounding, a midpoint, a tiny margin, a list's length). Battle rules
  written outside `battle/` read the same rows (a hero's and a guard's cast chance, the sea lift, a hero who escapes
  death), and the battles' count holds each such function it lists at 0 (`THE_BATTLES_FUNCTIONS_OUTSIDE_ITS_FILES`);
  the cast base and its mastery, and the battle spells by school, are rows too, which the portal reads. A
  personal combat's figures are rows there too (to-hit, a blow, a hit taken, courage, the duels, speed, the plans, a
  flight, an arrow, a guardian's hidden traits and powers, a lair's fight, a spell's cast, the initiative and mercy);
  the numbers left in `personal-combat/`'s code are structure (a percentage, the figures a power's words name, the
  last range's index, a loop's guard, the count of a plea's lines).
- **The bots' estimate of a battle** (`bots/intel.ts`: `botBattleForce`, `botGuessDefence`, `botMarginFor`,
  `BOT_DEF_BONUS`, `botDruidShortfall`) reads the shared rows where its figure is the battle's (Tactical's and Naval's
  rise, Tactical's most, the defender's edge, a Druid shortfall's step: `KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT`,
  which `strengthLeftByADruidShortfall` reads too). The rest is the bots' own: the `battleStrength` kind of
  the bots' weights, a point of a host's strength, holds their guess at a defence they can't see (a unit's strength, a
  rival's factor, the share of its beast's on wild land: R-584) and their attack margin's floors, ease and stake. A commander's Tactical and Naval are the battle's
  (`effSkillOf` and the minor titles, to level 5). For example, a bot weighs a Naval 5 admiral's fleet at ×2.0.
- **The tests:** a battle or a fight called on its own (`tests/lib/a-battle-called-directly.ts`,
  `tests/lib/personal-combat.ts`), or a staged turn. Fix the dice so the outcome is certain
  ([Dice come from `kcRng()`](../traps.md#dice-come-from-kcrng); [tests/README.md](../../tests/README.md#the-same-answer-every-time)).
- **The balance:** an engine change carries its balance report ([CLAUDE.md](../../CLAUDE.md#rules);
  [the balance matrix](the-balance-matrix.md)).

### An order

- **Where:** `src/engine/orders/`, one file a family of orders, each file's name listing its orders. The checks before
  a hero's order are in `src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts`, and the
  registry that picks its resolver beside it
  (`src/engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts`). A new kind of order is a row of
  `THE_HERO_ORDERS` (`src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts`: its
  key, its names, its tier), from which `OrderKind` and `PHASE_ACTION_MAP` are built
  (`src/engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts`); the registry fails to
  compile until the kind has its entry
  (`tests/static/an-order-kind-with-no-resolver-in-the-hero-orders-registry-fails-to-compile.test.ts`). An alignment order is one
  row of `src/content/alignment-abilities-their-keys-names-numbers-and-words.ts`, and a mastery order one row of
  `src/content/mastery-orders-their-keys-names-skills-and-levels.ts`.
- **What a realm sends:** its shape is `src/schemas/orders-a-realm-submits.ts`; the player's form is in `src/ui/player/`.
  The bots give orders too (`src/engine/bots/`), and the balance matrix's scripted realm copies what the form sends
  (`tools/the-seeded-games-their-setup-and-their-figures/`, a dangerous path).
- **The tests:** each family's cases, `tests/lib/<family>-cases.ts`, run once called directly (`tests/unit/*-called-directly.test.ts`)
  and once in a whole turn (`tests/scenario/*-in-a-whole-turn.test.ts`).
- **The detail:** for an alignment order, [A realm's alignment's rule is a row of its abilities](../traps.md#a-realms-alignments-rule-is-a-row-of-its-abilities);
  for [a mastery order](adding-or-changing-content-units-orders-and-discoveries.md#a-mastery-order-is-one-row-and-its-resolvers-level),
  its row and level; and where the form's copies are ([A rule written twice](../traps.md#a-rule-written-twice-must-change-twice)).

### What a report says, and who reads it

A line of the report is three things in three places:
- **the fact:** the engine records what happened, as values, in the `the-facts-*-record.ts` file beside the code that
  makes it;
- **the audience:** who may read it, given when it enters the log through `emit`
  (`src/engine/turn/events-and-their-audiences.ts`);
- **the words:** written after the turn, in `src/views/prose/the-words-of-*.ts`, one file an area.

Each realm's report is put together in `src/views/every-realms-report-and-the-lines-each-realm-reads.ts`, from what
that realm may see (`src/engine/sight/what-each-realm-may-see-of-the-world.ts`); its sections and forecasts are
`src/views/turn-report.ts`; the player's screen shows it in `src/ui/player/report.ts`.
- **The detail:** [a line of the turn](a-line-of-the-turn-emit-its-facts-and-the-reports.md); the traps
  [A line goes through `emit`](../traps.md#a-line-goes-through-emit) and [Views never write](../traps.md#views-never-write).
- **The tests:** `tests/static/a-lines-facts-hold-values-not-words.test.ts`, and the runs that look for a line reaching
  a realm that may not read it (`tests/lib/report-leaks.ts`).

### The player portal's forms, forecasts and hints

- **Where:** `src/ui/player/`. A rule of the engine it uses comes through its one door,
  `src/shared/the-engines-rules-the-player-portal-shares.ts`, from `src/engine/rules-on-plain-values/`. The figures the
  GM works out for a realm (a cast chance a school, say) reach the portal in the report (`src/views/turn-report.ts`).
  The forecasts of where a hero will stand, what he will carry and lead, and what a garrison will hold, after the orders
  so far: `src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts`, with the column
  the Move note counts and its sea lift, which the march forecast reads. They read only the report and the orders
  handed to them; the page hands them, in
  `src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts` (a snapshot of the form's fields a forecast).
  The treasury ledger, the notes that quote an order's chance (the Practice Skill note), the order list and the levels
  of magic a hero's practices may raise, with the tables they read, the same way:
  `src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts`.
- **The detail:** [the one source for shared rules](the-rule-registry-and-the-one-source-for-shared-rules.md#kingdoms-call-datats-the-one-source-for-shared-rules);
  the copies left are `the-player-portals-copies-agree-with-the-engine`'s.

### The rulebooks' words

- **Where:** the full rulebook, `src/kingdoms-call-rules.html`, and the short one, `src/kingdoms-call-rules-intro.html`.
  Words players read elsewhere: a content row's text in `src/content/`, the join screen's blurbs
  (`src/ui/player/join-and-chronicle.ts`), the spell hints below the order form
  (`src/ui/player/the-hints-the-order-form-shows-below-each-spell.ts`) and the report's prose.
- **The tests:** the static tests named for what the books say (`tests/static/the-books-say-*`,
  `tests/static/the-rulebook-says-*`, and
  `tests/static/text-players-read-says-what-the-game-does-after-the-rulebook-review.test.ts` for the review's
  sentences). Search for the old words in them: a test may pin the words you change.
  Each test names the book it reads: where it reads only the full one, search the short one yourself.

### A page's screen

- **Where:** the page, `src/<page>.html`, and its code, `src/ui/<page>/` (its entry `page.ts`); the code all pages
  share is `src/ui/shared/`.
- **The detail:** [the pages](the-pages-how-a-portal-boots-and-how-a-page-builds-html.md); the traps
  [HTML is built only through `kcHtml`](../traps.md#html-is-built-only-through-kchtml) and
  [Nothing is on `window` but `globals.ts`](../traps.md#nothing-is-on-window-but-globalsts).
- **The tests:** page tests (`tests/page/`) and the browser specs (`tests/browser/`).

### The database

- **Where:** `supabase/schemas/`, then a generated migration. It is its own pull request, and the site's change another
  ([CLAUDE.md](../../CLAUDE.md#database-changes); [supabase/README.md](../../supabase/README.md#the-rules-every-database-change-follows)).
- **The detail:** [the database](the-database-and-what-it-holds.md); [A site change that needs a database change](../traps.md#a-site-change-that-needs-a-database-change).

### The save's shape

A change to what a saved game holds follows [CLAUDE.md's rule](../../CLAUDE.md#rules) and
[a saved game](a-saved-game-its-version-its-upgrade-its-check.md#a-change-to-the-saves-shape-needs-its-version).
- **The schema:** `src/schemas/saved-game-state.ts`; a new optional field is the schema alone. A mark a battle or a turn
  writes and wipes before the save is typed in `src/engine/army-tables.ts` instead
  ([A battle-only mark](../traps.md#a-battle-only-mark-is-not-part-of-the-saved-state)).
- **A numbered step or a pass on every load,** both in `upgradeGameState`
  (`src/engine/saves/upgrade-a-saved-game-and-check-it.ts`). A shape an older save can't meet as it is takes a numbered
  step, run once on a save below its version: version 2's, `src/engine/saves/version-2-an-older-saves-shapes-mended-once.ts`,
  is the pattern, and the number goes in `the-saved-games-version-this-build-writes.ts` beside it. A mend a new world
  needs too, or one that carries a table's change into running games, is a pass, safe to repeat: a step skips a world
  made at its version ([Live saves keep copies](../traps.md#live-saves-keep-copies)).
- **The fixture:** a bump adds `tests/fixtures/saves/version-<n>.json` (the newest is `version-5.json`), made by
  `npx tsx tools/saves/make-a-save-fixture-from-a-seeded-bot-game.ts`, never edited once merged.
- **The stop:** before a turn, the GM page's shell (`src/ui/gm/turn-shell.ts`) checks the save, and a place the schema
  refuses (a field it doesn't know, say) stops the turn, but for the known leaks listed in
  `src/engine/saves/the-saves-check-before-a-turn-and-the-known-leaks-it-lets-through.ts`. So a field a turn starts to
  save goes into the schema in the same change, or every live game's next turn stops
  ([The check is not the save](../traps.md#the-check-is-not-the-save)).
- **The tests:** `tests/unit/every-save-fixture-upgrades-parses-and-plays-a-turn.test.ts` (red until a step mends every
  older fixture), `tests/unit/a-saved-games-old-shapes-are-mended-before-the-turn.test.ts` (each old shape staged and
  mended) and `tests/unit/a-save-the-check-finds-a-place-in-stops-its-turn-but-for-a-known-leak.test.ts` (the stop). The
  balance matrix fails a game on any place the check finds.
- **A GM page opened before a bump's deploy** refuses a save of the new version ("Reload this page"): the PR's top
  half tells the maintainers to reload every open GM page after the deploy.

## The test for an item

The lowest level that can express it ([the levels](../../tests/README.md#the-levels)), first and failing
([Proving it fails first](../../tests/README.md#proving-it-fails-first)). Look first for a test that already pins the
rule (the search above): it shows the rule as it is today. A new file under `src/` is imported where it is used
([the build](the-build-from-src-to-site.md#edit-src-never-site)).
