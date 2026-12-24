# A saved game: its version, its upgrade, its check

A running game's save (`games.game_state`) holds what older builds wrote: its own copies of content and shapes the code
has moved on from ([traps.md](../traps.md#live-saves-keep-copies)). One place brings every save up to date before the
turn reads it.

## The upgrade: its passes and its numbered steps

- **The upgrade**: `upgradeGameState(save)`, in `src/engine/saves/upgrade-a-saved-game-and-check-it.ts`, typed.
  `resolveTurn` calls it on the save it has just parsed, before the turn's context is made. It runs six passes, in this
  order: `migrateMaxHpV2` (which calls `migrateLairGuardiansV2`), `backfillHomeRosters` (after a realm with no
  `homeProvinceId` is given its first province, else its king's place), `retireCorsairPools`, `retireDiscoveries`,
  `migrateLegacyUnitNames` and `migrateItemTiers`, then every hero's items put in order (`normaliseEquipment`: a read
  of them writes nothing). Each pass runs on every turn and is safe to repeat; it also mends what the turn before wrote
  (a hero hired last turn gets his earned-HP pool).
- **Then the three old flags' passes**: an old world's lairs renamed once (`renameLairsThematicP`, behind
  `_lairNamesV3`), its guardians made 5 HP frailer once (behind `_guardianHpV2`), and the retired Library (`sd30`)
  struck from every realm. Each runs on every load behind its flag, not as a numbered step: a world without the flag
  gets the pass, whatever its version. World generation sets `_guardianHpV2`, so a new world's guardians keep the
  guardian table's HP, and a running game, marked by its first turn, keeps its guardians as they are
  ([R-145](../rulings/R-145-new-games-keep-the-guardian-tables-hp-and-running-games-keep-theirs.md)). Beside the cut,
  with no flag, every guardian's brute strength is given its kind's words (R-137); a perk already in them is left
  untouched.
- **After the check, the four turn-start repairs**: a hero of no realm wearing a beast's race given a people's race by
  his id, a stranded neutral guard made a wanderer (`normaliseStrandedGuards`), no company, in a garrison or a hero's
  column, keeping a stranded hull's marker (`_navalHold`), and a crowned hero's " (wandering)" tag taken off
  (`normaliseOwnedNames`). They run after the check, so it names a leaked marker as loaded. The tags' count stays on the
  turn's context, and the turn's end tells the GM; the save keeps none (the set-up takes an older save's
  `_nameRepairs` off).
- **After the repairs, three old fields' passes**, so that each reader of these fields only reads: a realm's single
  `consecratedProvId` folded into its list (a realm with no list reads none, and keeps none: a new game's realms hold
  none until their first consecration), its find tally's retired `consumable` count folded into `combat`, and a
  feature discovered with no `discoveredBy` known to every realm (`_legacyAll`, an empty list). They run after the
  check, so it names the old fields.
- **It writes no line, and draws no dice but an old world's lairs' renaming** (the names, from the turn's dice: every
  save that has played a turn since that flag came in holds it). What it finds for the GM's log it returns
  (`WhatTheSavesUpgradeFound`: how many retired Sage discoveries it took, the heroes of a save from before the
  earned-HP pool it carried over, the heroes whose maximum HP fell with a gift of their realm's race set aside
  ([R-431](../rulings/R-431-the-races-own-abilities-are-set-aside-until-the-new-racial-abilities.md)), the lairs it
  renamed, the guardians it cut, the tags it took off). `resolveTurn` keeps that on the turn's context
  (`whatTheSavesUpgradeFound`), and the stages tell it: the lairs and the guardians before the bots plan, the rest at
  the turn's end. The save keeps none of it but the tags' count.
- **Version 2's step** (`src/engine/saves/version-2-an-older-saves-shapes-mended-once.ts`), between the passes and the
  check, once, on a save below version 2: each shape an older build wrote is given the value its reader works out
  today (a `{ gold }` treasure, a guardian's single `passive`, a special with no `dmgW` and no range that deals damage,
  a lair's `lairItems` and a stocked lair's `_clearGold`, a missing `_hoardGoldOrig`, a grave with no `served`, an
  item's lore, old race name and stale inline slot, a missing `botDiplomacy`, "normal"). A special's range that deals
  damage has no such value (the dice roll it): it is left, and the check names it. The readers of the treasure, the
  perk, the special's weight, the fallen's items and the first hoard read only today's shape: the step alone mends the
  older one. The grave's, the items' and the diplomacy's readers read both (tests stage graves without `served`; the
  items' readers serve today's items and the player page's copies too; the diplomacy's readers map any word).
  `ensureAllLairHoards` stays in the turn: it draws dice every turn.
- **Version 3's step** (`src/engine/saves/version-3-the-records-of-the-diplomacy-an-older-save-is-given.ts`), after
  version 2's, once, on a save below version 3: each record of the diplomacy version 3 requires, one mend a record in
  a list: the turn each alliance began (`theTurnEachAllianceBegan`, R-278), each pair allied in the save counting from
  the save's turn; and the realms that declared each war (`theRealmsThatDeclaredEachWar`, R-279), empty: an older
  save's wars have no declarer. Checked by
  `tests/unit/a-good-realm-and-its-ally-exchange-gifts-of-friendship-each-allied-turn.test.ts`.
- **Version 4's step** (`version-4-the-barrows-a-running-world-is-given.ts`): a world with an Undead realm is given its
  barrows once (R-331), drawn from a stream its own provinces' names seed, never the turn's dice. Checked by
  `tests/unit/barrows-lie-in-a-world-with-an-undead-realm-one-near-its-capital-and-reach-running-games.test.ts`.
- **Version 5's step** (R-217, `version-5-a-province-the-old-part-sea-fault-left-as-plains-turned-back-to-sea.ts`): a
  province a Part Sea fault left as `'plains'`, a ground no table knows, is sea again: its own ground, the ground a
  flood or a parted sea gives back, and each realm's memory of it. Nobody is moved, and the schema doesn't change.
  Checked by
  `tests/unit/a-province-the-old-part-sea-fault-left-as-plains-turns-back-to-sea-when-its-save-is-upgraded.test.ts`.
- **What checks it:** `tests/unit/a-saved-games-old-shapes-are-mended-before-the-turn.test.ts` (each old shape staged
  on a new world and mended, version 2's on the version-1 fixture; the upgrade run twice equals once; four new worlds
  (2 to 6 realms) change only by a known list, which is empty, and none of their guardians is cut) and
  `tests/static/no-book-or-player-portal-text-names-the-corsairs-and-letters-of-marque-lifts-the-galleons.test.ts` (the
  turn passes the loaded world through the upgrade, which calls the pass).
- **A pass that names a unit** reads the name from a content row, as `migrateLegacyUnitNames` reads its table: the
  Corsair Fleet and the Galleon Fleet in its place are
  `src/content/the-corsair-fleet-retired-from-the-pools-and-the-unit-in-its-place.ts`, read by `retireCorsairPools`
  (`src/engine/saves/retire-the-corsair-pools.ts`); the engine names no unit for it.

## What the schema knows

The saved state's schema (`src/schemas/saved-game-state.ts`) names what the balance matrix's games save, and what only
live play saves: the hero order the player portal sends with every submission (a realm's `heroOrder`), what the GM
page writes between turns (`archived`, `archivedAt`, `_gmRemovedRealms`, a realm's `_gmRemoved`), and each mark the
code keeps in the save (Sanctuary's, Veil's, a hidden lair's, …), each optional, with a comment saying what writes it.
A mark a battle writes and wipes before the save (`_flakTargeted`, `_tacticalMult`, …) stays out, so the check finds
one that leaks. What checks it: `tests/unit/the-fields-the-portal-and-the-gm-page-save-parse-strictly.test.ts`.

It also names what a human realm's orders save, and what the orders the bots never give save: an
encounter plan as the portal sends it and the merge keeps it (a duel stance; an older save's Evil conquest doctrine,
`evilMode`, read and ignored; no bot's `_botStance`), every mastery order's once-a-turn stamp (the schema names every
key of `MASTERY_ORDER_KEYS`), Release Hero's `_releasedBy`, a spied hero's entry, the Grand Design's fields, a win by
elimination, a Wild Calling's beasts; and `botDiplomacy`, required from version 2 (its step gives an older save
"normal"). What checks it: `tests/unit/the-fields-a-human-realm-and-the-rare-orders-save-parse-strictly.test.ts`. The
matrix's scripted realm sends what the portal sends (a plan for every hero, in the form's names; the matrix fails a
game on a `[Save check]` line), and its spare heroes give the form's other orders where they stand (Spy, Hire Hero with
its card, Search Lair, Research, Practice Skill, Explore, Rest, a mastery at its level, Release Hero once a game), so
the matrix's games save a human realm's plans turn after turn, Release Hero's `_releasedBy` and a spied hero's entry.

## The version and the fixtures

- **The version**: a save holds the number of its shape, `schemaVersion`, at its top level; a save without one is
  version 0. Version 1 is the shape the six passes leave; version 2, an older save's shapes mended once; version 3, the
  records of the diplomacy; version 4, the barrows; version 5, the fault's 'plains' turned back to sea (above). The
  number this build writes is in `src/engine/saves/the-saved-games-version-this-build-writes.ts`, a file that imports
  nothing, so world generation writes it on a new world without loading the passes. `upgradeGameState` refuses a save
  from a newer build, before anything changes (`resolveTurn` throws "Could not read the saved game: This game was saved
  by a newer version of Kingdoms Call (save version 3; this page knows 2). Reload this page.", and the shell puts the
  orders back); then, after the passes, it runs each numbered step (`THE_NUMBERED_STEPS_OF_THE_UPGRADE`,
  `{ version, upgrade }`) whose version is above the save's, and stamps the save with it. Version 1's step is the stamp
  alone. A GM page opened before a bump deployed refuses a save of the new version ("Reload this page"): reload every
  open GM page after it. When to bump it: [traps.md](../traps.md#a-change-to-the-saves-shape-needs-its-version).
- **The fixtures**: `tests/fixtures/saves/version-<n>.json`, one per version, each a made-up game of three bot realms
  after its third turn, one line of JSON (about 0.3 MB), made by `tools/saves/make-a-save-fixture-from-a-seeded-bot-game.ts`
  with a build that writes its version, never edited once merged. What checks them:
  `tests/unit/every-save-fixture-upgrades-parses-and-plays-a-turn.test.ts` (each fixture upgraded to this build's
  version, parsed strictly, upgraded twice as once, a turn played on it with its invariants; one fixture per version; a
  newer save refused; a new world at this build's version).

## The check and the stop

**The check**: last, `upgradeGameState` parses the upgraded save against the saved state's schema made strict
(`src/schemas/where-a-saved-game-differs-from-this-builds-schema.ts`), so a key the schema doesn't know is found, not
dropped. It returns each place the save differs (`whereTheSaveDiffersFromThisBuildsSchema`), by its path and its kind,
never a value: `characters.17.armies.2: a field this build doesn't know, _flakTargeted`; a key that isn't a number or a
name as code writes one is shown as "(a key)". **The check is not the save**: the turn plays the save as upgraded,
every key kept, never the parse's output ([below](#the-check-is-not-the-save)).

**The stop**: before the turn, the GM page's shell runs the upgrade and the check on a copy of the loaded save
(`src/engine/saves/the-saves-check-before-a-turn-and-the-known-leaks-it-lets-through.ts`, about 3 ms on a 0.3 MB save;
the copy draws none of the page's dice, so an old world's lairs' renaming leaves the turn's seed as it was). A place
not on its known list stops the turn before anything is written: the orders stay in, and the message says "The saved
game holds 1 thing this build of Kingdoms Call doesn't know, so the turn did not run." and names each place (at most
ten, then a count; `src/views/prose/what-the-saves-check-found-in-words.ts`). The known list
(`THE_KNOWN_LEAKS_A_TURN_STILL_RUNS_ON`) holds the known leaks of a battle's marks (a garrison company's
`_tempStrReduction`, `_archeryRed`, `_died` and `_fromGarrison`; a hero's `_slainBy`; the `_navalHold` of ships left
ashore, in a garrison or a hero's column), each naming its known defect or, once fixed, the older saves that may hold
it; each leak's fix removes its entry or names the older saves. On a known place the turn runs, and its end tells the
GM in one line of the GM's log, which no realm reads (`[Save check] The saved game holds 1 thing …, and the turn ran on
it as it was. …`); `resolveTurn` returns the list, and the shell's message says the same, and shows it again once the
page has refreshed the game.

`resolveTurn` itself checks and tells, never stops: the tests' staged worlds aren't whole saves, and the balance matrix
fails a game on any place (its own list lets no leak through) and on a turn the stop refuses. A special's damaging
`dmg` range with no `dmgW`, which version 2 leaves, stops the turn, as do the old shapes no step can mend (a hero's
`_speedBonus`, an item's `_spent`, a claim with no `thrPct`, a grave's `armies`): no reader of the turn reads them. A
save that isn't a game in play (no provinces, no realms, no list of heroes: the new game's settings before Turn 0) is
refused first, before anything changes, as a newer save is: the stop names no place for either, and the turn refuses
it.

What checks it: `tests/unit/a-save-the-check-finds-a-place-in-stops-its-turn-but-for-a-known-leak.test.ts` (the
version-1 fixture: as it is, with a leaked mark, with a known leak, the list, the dice, with a field of a later build,
each kind, ten then a count, the refusals) and the page test `tests/page/turn-shell.test.ts` ("the GM page plays a turn
from a version-0 save": a field this build doesn't know refused, nothing written, the orders in, the places named; a
known leak played and told, after the refresh too; Turn 0 then two turns). The balance matrix fails a game on a
`[Save check]` line and on the check of its last save
([the toolchain, the checks and the harness](the-toolchain-the-checks-and-the-harness.md)).

## A battle-only mark is not part of the saved state

A battle writes marks on its units and its commanders that last for that battle only: on a unit, `_archeryRed` (what
the arrows took off), `_tempStrReduction` (what it lost before the clash), `_flakTargeted` (a flyer a gyrocopter
harried), `_disbanded` (forced below Green) and `_phantomOf` (a spectral double's fighting copy: the unit it mirrors); on a hero, `_tacticalMult` (Telekinetic Storm). The battle wipes them at its end, before the state is saved
(a double's copy goes whole: `clearPhantomCopies`). The turn's marks last the turn instead, and the new turn wipes them
before the save: on a unit, `_laNoTerrain` (Lightning Advance's ambushed side) and `_turnStrReduction` (set
by nothing today); on a hero, `_oratoryBoost` (Oratory), `_phantasmalBonus` (set by nothing today), `_curseHalveStat`
(Curse) and `_druidNegated` (Psychic Blast). Early Winter reads five more: on a unit, `_temporary` (a unit
summoned for the turn; the new turn removes it); on a hero, `_charmControlFrom`, `_charmedByPlayer` and
`_charmedForPhase` (a Charm's hold for the rest of the turn; Early Winter wipes them, the new turn the last two too);
on a province, `_raidersMuster` (an orc victory there this turn; Early Winter wipes it). Both kinds are typed by
`ArmyInABattle`, `HeroInABattle` and `ProvinceInABattle` (`engine/army-tables.ts`), **not** in the saved state's
schema.

- **Why not in the schema:** a mark left unwiped is saved, and plays on in every later turn (an unwiped
  `_flakTargeted` makes a flyer harried once immune to Flak Screen for the rest of the game). The schemas' tests parse every state of a matrix game strictly
  (`tests/lib/strict-schema.ts`), so a mark left on a unit in a save fails them; an optional field in `ArmySchema`
  would let it through.
- **An `Army` passes where an `ArmyInABattle` is wanted** (each mark is optional), so a caller needn't change. A
  function that reads or writes a mark takes `ArmyInABattle` (or `HeroInABattle`), not `Army`.
- **A new battle-only mark** goes in the type, with a line saying what it is, and is wiped at every place the others
  are (the comment above `applyFlakScreen`, `engine/battle/strength.ts`, names them). A new turn's mark goes in the
  type under the turn's marks, with a line saying who writes it and who wipes it.

## Live saves keep copies

A running game's saved world holds its own copies of content: awarded items, the guardians in
uncleared lairs, held Sage discoveries, unit names. The engine reads those copies, so changing a table
in `kingdoms-call-data.ts` changes new games only, unless a migration carries the change into running
games.

- **Migrations run at the start of every turn**, on the world `resolveTurn` has just read, in one place:
  `upgradeGameState` (`src/engine/saves/upgrade-a-saved-game-and-check-it.ts`) runs `migrateMaxHpV2` (which calls
  `migrateLairGuardiansV2`), `backfillHomeRosters`, `retireCorsairPools`, `retireDiscoveries`,
  `migrateLegacyUnitNames` and `migrateItemTiers`, in that order, then the passes above. A new pass goes there, draws no dice and writes no
  line: what it has to tell the GM it returns, and the turn tells it ([above](#the-upgrade-its-passes-and-its-numbered-steps)).
  `ensureAllLairHoards` runs in the turn, after the merge of the orders (it draws dice). A running game picks up a change at its next turn.
- **Every migration runs on every turn**, not once, so it must be safe to repeat (idempotent).
- **Guardians:** `migrateLairGuardiansV2` re-stats uncleared lairs from `MONSTERS_P`, by name, only
  when `GUARDIAN_TABLE_VER` is higher than the save's `_guardiansVer`. When you change a guardian's
  stats, bump `GUARDIAN_TABLE_VER`, or running games keep the old guardian. The re-stat also heals a
  wounded guardian to its new full HP. A perk's words alone are re-stamped by a pass of their own, no stats touched
  (brute strength's, R-137).
- **Items:** `migrateItemTiers` re-stamps every item's tier, and the effect and words of the items whose effect
  `THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW` names, each by its ruling (R-143, R-148, R-149, R-150, R-153,
  R-191). It finds a copy's row by its name, so it re-stamps those only for a true copy: one whose own effect is its
  row's today, or an older one `THE_OLDER_EFFECTS_THE_TRUE_COPIES_OF_A_ROW_HAVE_CARRIED` names (content, with each
  shape's dates). A copy carrying another item's power under a look-alike name (some running games hold one) keeps its effect and words; its tier is re-stamped. Any
  other item's effect stays as it was when awarded, so changing an effect doesn't reach items players already hold. Whether it
  should is a design decision for the maintainers: raise it as a ruling, don't decide it in code.
  The items' registry reads each held copy's own key and numbers, and its content rows hold only the numbers the code
  wrote inline, so a held copy acts, fights and is weighed (its role, its tier's floor) by what it carries.

## A change to the save's shape needs its version

Every saved game holds the number of its shape, `schemaVersion`, at its top level. A save without one is
version 0. World generation writes the version this build
writes (`src/engine/saves/the-saved-games-version-this-build-writes.ts`), and the upgrade
(`upgradeGameState`, [above](#the-version-and-the-fixtures)) stamps it on an
older save.

- **When the shape changes, the schema changes with it.** A new optional field is the schema alone. A change an older
  save can't meet as it is (a field renamed, moved, retyped, or made required) also bumps the version: a numbered step
  in `THE_NUMBERED_STEPS_OF_THE_UPGRADE` that mends a save of the version before, the new number, and a fixture of the
  new version (`npx tsx tools/saves/make-a-save-fixture-from-a-seeded-bot-game.ts`). A step runs once, on a save below
  its version, after the passes before the check, and stays safe to repeat. A field renamed with no step: every live save keeps
  the old name, which the new code never reads.
- **A `refactor-only` change retypes no field.** Narrowing a `z.unknown()` field of `src/schemas/saved-game-state.ts`
  (or its elements) is a retype: the check would refuse a live save that holds another value there. A refactor leaves
  the field as it is and narrows the value where the code reads it.
- **A fixture is never edited once merged** (as a merged migration): it is what a build of its day saved. The script
  refuses to write over one. `tests/unit/every-save-fixture-upgrades-parses-and-plays-a-turn.test.ts` upgrades every
  fixture, parses it strictly and plays a turn on it, so an older fixture fails until a step mends it, and a version
  without its fixture fails too.
- **A GM page of an older build refuses a newer save.** The turn stops before anything changes ("This game was saved by
  a newer version of Kingdoms Call (save version 3; this page knows 2). Reload this page."), and the shell puts the
  realms' orders back. So every open GM page is reloaded after a bump's deploy.

## The check is not the save

The turn checks the save it has just upgraded against the saved state's schema made strict
(`src/schemas/where-a-saved-game-differs-from-this-builds-schema.ts`,
[above](#the-check-and-the-stop)). Zod's `z.object` returns a copy
without the keys it doesn't name, and a live save may hold keys the schema doesn't know yet (a field only live play
writes, or a battle's mark that leaked into the save).

- **Never play, save or return the parse's output.** The turn plays the object it upgraded, every key kept. A turn
  that played the parse's copy would drop each such key from every live game for good. `tests/unit/a-save-the-check-
  finds-a-place-in-stops-its-turn-but-for-a-known-leak.test.ts` keeps a field this build doesn't know through the
  upgrade and the turn. The stop's check runs on a copy too, and leaves the loaded save as it was.
- **Name a place by its path and kind, never its value.** The GM's line and the turn's message may be passed on, so
  they hold no name or text from a game: a key that isn't a number or a name as code writes one is shown as "(a key)".
- **A place reported is a fix of its own**: a field the code saves goes into the schema (optional, with what writes
  it); a battle's mark that leaked is a known defect, with its backlog row. A place not on the known list stops the
  turn on the GM page; a leak's place stays on that list, its turn played and told, until its fix removes the entry.
- **A staged world in a test is not a save.** A world made by `generateNewGame` alone lacks what Turn 0 adds (the turn
  mode, the bots' settings), and a hero a test stands on the board lacks fields a real one holds, so a turn played on
  them has a `[Save check]` line in the GM's log. A test that reads every line of the turn's end must say which it
  reads (the stage's own lines), as `tests/lib/new-turn-war-academy-to-the-final-reconcile-cases.ts` does. A test that
  plays a turn through the GM page (`runTurn`) stages a whole save, or the stop refuses it: `tests/lib/scenario.ts`
  adds Turn 0's settings, and each company a test stages has its race.
