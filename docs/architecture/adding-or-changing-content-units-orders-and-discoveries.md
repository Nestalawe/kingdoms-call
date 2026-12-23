# Adding or changing content: units, orders and discoveries

What adding or changing a unit, an order, a discovery or another rule of the content touches, and the places a rule is still written twice. Each section is a trap's full text; the trap in brief is under the same title in [traps.md](../traps.md).
How to add a discovery's effect, kind by kind: [the discoveries' registry](the-discoveries-registry-its-stages-and-how-to-add-a-discoverys-effect.md#how-to-add-a-discoverys-effect) (from P1-19aa).
How to add a guardian perk, or a kind of perk: [the guardian perks' registry](the-guardian-perks-registry-its-stages-and-how-to-add-a-perk.md#how-to-add-a-perk) (from P1-19ai).

## A refactor that changes a container's type needs a test that calls the consumers

When the shared tables were collapsed into the data file, one table became a `Set` while five call
sites still used `.includes`. The equivalence check compared table **contents** before and after, so
it passed. Every turn report then threw.

- When a refactor changes a type (array ↔ `Set`, object ↔ `Map`), test through the **consumers**
  (e.g. build a turn report for a realm that has a fleet), not by comparing contents.
- Grep for every method used on the name (`.includes`, `.has`, `.length`, `.size`, indexing) before
  changing what it holds.

## A rule written twice must change twice

The most common root cause in this project's history is two copies of one rule disagreeing. The shared
tables now have one source, and so do the rules of a hero, an army, an item, a level or a number that the player
portal uses: it calls the engine's own function, in `src/engine/rules-on-plain-values/`, through
`src/shared/` ([the rule registry and the one source for shared rules](the-rule-registry-and-the-one-source-for-shared-rules.md#kingdoms-call-datats-the-one-source-for-shared-rules)). Change such a
rule there, once. Rules are still restated:
- in the player portal's projections (forecasts, order validation, hints): the copies still left are the ones
  `the-player-portals-copies-agree-with-the-engine` checks (`effMagicLvl`, which feeds the engine's `theLevelAHerosSkillCountsAt` the
  report's items and aura since R-135; the Explore forecast's march-in share `exploreMoveGainBefore` (since R-125); the level of a hero's Druid that `druidNeedP` and the army card's Druid lines
  feed the engine's Druid rule, and the Explorer, Trailblazer and discoveries' factor `exploreGainFor` feeds the engine's Explore gain (P1-11d14); and the Naval 8 the Move notice and the army card's sea line (R-135) work out from the report's skills to feed the sea
  lift, `seaLiftOfAColumn`; the army card's upkeep hands the report's Druid and Wonder to the Druid's half wage,
  `aLeadersBeastsPayHalfWages` (R-135), and its strength of a unit hands the report's trained levels, items and titles to
  `theStrengthAUnitHasBeforeTheGroundAndTheFoe`, armStr's steps on no ground (R-135; the realm's discoveries not yet); since P1-11c1 the order form's casting count; its Cast Spell tables are the engine
  folder's, made by calls since P1-11c3, and its target field's "the caster's province only" asks the engine's mark
  check since P1-11c4: the parity test checks the form's eight declarations and pins each target list; the army card's
  kin and feud ask the battle's own rule since P1-11c5, `theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt`, after a Druid
  shortfall taken off in the battle's order since R-122: the parity test holds them in agreement; since P1-11d1 the
  march's forecasts, `predictedLocation` and `lastMoveDirOf` (their hex step, and the Move field's, is the engine's since P1-11d6, and a Move's or a Forced March's target is read by the engine's `whatAMarchsOrderNames` since R-128, and a march the turn refuses at a border, by the sea or with ships over land asked of the engine's rules on the Move note's column since P1-11e10, and past his pace, the report's pools spent a step by the engine's `theMovePoolAStepSpends`, since P1-11e11, and one step toward a far province, by the engine's route and its safe-ground preference on the report's map, since P1-11e12), and since P1-11d2
  what a hero will hold, `predictedItems`, `projectedLedArmies` and `projectedGarrison` (with `predictedLocation`, the page's calls, in `src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts`, into `src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts`; the three read one replay of the phases' orders since P1-11e17, `theFormsReplayOfThePhasesBefore`), since P1-11d3 the order
  list, `actionsFor`, and the creed orders' target fields, and since P1-11d4 the treasury ledger,
  `computeOrderLedgerP` (the engine's Druid and Host-Leader cuts, and the discoveries' wage cuts under the report's room, since R-134), the Practice Skill note (the engine's
  `theChanceAHeroPractisingAloneRaisesHisSkill` since R-134) and the comrades it counts beside a hero, each difference from the turn pinned), and the other forecasts and
  order checks
  whose engine rule is written inline (P1-11b, P1-19);
- at order time and again at resolution time in the engine;
- in the balance matrix's scripted realm: what the player portal sends, `doSubmitOrders`
  (`src/ui/player/briefing-and-submit.ts`), is copied in `tools/the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts`, and
  which heroes the form lists, the Encounter Character list's sight, what Recruit Armies and the declarations
  offer, and the heroes a spare hero's Spy and Hire Hero list beside him, the lairs his Search Lair lists
  and the masteries the form offers at their level (a copy of `L79_ORDERS`, `src/ui/player/l79-orders.ts`, held
  equal by `tests/unit/balance-scripted.test.ts`) are read from the saved state in `tools/the-seeded-games-their-setup-and-their-figures/scripted.ts`. The
  page test `tests/page/the-scripted-realm-sends-what-the-player-portal-sends.test.ts` holds them to the portal: a change to the
  form's payload or to what it offers turns it red until the copy follows;
- in the turn-report forecast versus the end-of-turn collector;
- in narrative strings, both rulebooks, join-screen blurbs and tooltips.

Before changing a rule, grep the engine and both portals for its nouns **and its numbers**, and change
every place in the same commit. When a number moves, grep the old number in narrative strings and the
rulebooks.

## Order is data

- `KC_*` arrays are iterated for random picks, tie-breaks and dropdowns, and object keys are walked.
  Append; never re-sort.
- The few GM-portal tables marked `NOT a copy` are deliberate re-orderings (tie-break priorities). Don't
  collapse them into the shared table.
- Never reorder a character's `items` array. Send Item addresses items by index.
- A stage of the rule registry runs its effects in the order its list gives (`THE_ORDER_OF_EACH_STAGE` in
  `src/engine/rules/the-registry-of-content-effects.ts`), not in the order of the registry's entries or of the content's
  rows. The list is the battle code's order before the registry took the effects: moving a slug in it changes a product
  of decimals or the ladder's words (Shieldwall after Sergeants: 9 of the matrix's 60 games differ). Add a new effect at
  its place; never re-sort.

## A new army unit is a dozen tables

A unit type is keyed by its name in tables spread over three files, and nothing throws when one is
missed: a unit with no cost recruits for 2g, one with no speed never marches, one with no names is "the
Guard". When adding (or renaming) a unit, touch:

- `src/content/kingdoms-call-data.ts`: `PROVINCE_ARMIES_P` (append to the cell: order is data, a king's two
  starting companies are the first two non-garrison types of his home's cell), `ARMY_UNIT_NAMES` (40
  names for most), `KC_UNIT_CLASS` (cavalry / missile / lightFoot / flying …), `KC_UNIT_TYPE`, `KC_DRUID_LEVELS`,
  `KC_UNIT_BASE_STR`, `KC_EACH_UNIT_TYPES_PRICE_AND_WAGE` (its price, which is also its wage),
  `KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND` (its factor on each land ground; the engine reads it as `TERRAIN_MODS`),
  and a unit of the four races its race in `THE_RACE_OF_EACH_UNIT_TYPE_OF_THE_FOUR_RACES` (the engine reads it as
  `ARMY_RACE_OF_TYPE`).
- The engine and the words: `ARMY_SPEED_MASTER` (`src/engine/army-tables.ts`), `UNIT_SHORT` (`src/views/prose/the-words-of-a-battles-lines.ts`),
  `DISC_CLS_SETS` (`src/engine/rules-on-plain-values/`) and the magic items' reach lists (`THE_CAVALRY_THE_LANCERS_ITEMS_REACH`
  and its three siblings, `src/content/magic-item-effects-their-names-numbers-and-words.ts`).
- `src/content/unit-abilities-their-names-numbers-and-words.ts`: the unit's blurb in `UNIT_ABILITIES` (the player
  portal shows it). Player portal: the race blurbs. Rulebook: the roster, home-roster, move-rate and
  kinds-of-unit tables and the light-foot list. The intro's list of kinds.

Add the unit to `tests/lib/roster-decided.ts` first: `tests/unit/the-engines-tables-give-each-army-unit-as-the-roster-table-decides.test.ts` and `tests/static/the-rulebooks-and-the-player-portal-give-each-army-unit-as-the-roster-table-decides.test.ts`
then list every table and sentence that is still missing it. Running games' capitals pick a new unit up on their next
turn (`backfillHomeRosters`); other provinces keep the pool they were generated with.

**The compiler now catches part of it**. The data file's unit type is `UnitType`, the keys of `KC_UNIT_TYPE`.
`KC_UNIT_BASE_STR` (every humanoid unit and elemental), `KC_EACH_UNIT_TYPES_PRICE_AND_WAGE` (every humanoid unit) and `ARMY_UNIT_NAMES` with `PRIMAL_UNIT_NAMES` (every unit type)
end in `satisfies`, so a unit in `KC_UNIT_TYPE` that is missing from one fails `npm run typecheck` (TS1360). A unit
that `PRIMAL_ARMY_DEFS_P`, `ARMY_UNIT_NAMES` or `KC_CARRIER_BERTHS` names but `KC_UNIT_TYPE` doesn't fails too
(TS2353). Add the unit to `KC_UNIT_TYPE` first, and the compiler names the data file's tables that still need it.
The engine's `ARMY_SPEED_MASTER` (`engine/army-tables.ts`) ends in `satisfies Record<HumanoidUnitType, number>` too
(a primal unit's cost and speed come from `PRIMAL_ARMY_DEFS_P`; the engine reads the price table as `ARMY_COST_MASTER`), and `UNIT_SHORT` in
`satisfies Record<UnitType, string>` (every unit type). `DISC_CLS_SETS` is keyed by class name and its sets hold any string, so a unit missing from them still compiles;
the magic items' reach lists (`readonly UnitType[]`) and `THE_RACE_OF_EACH_UNIT_TYPE_OF_THE_FOUR_RACES` refuse a misspelt unit but not a missing one; the ground's table refuses both, but in the sea's row. The
lists above are still the whole job. `tests/static/every-unit-order-and-effect-the-content-names-is-in-every-table-that-must-list-it.test.ts` finds
what the compiler can't: a name in a class list, a Druid level, a province's cell, a discovery or the wild pools that is no
unit type, a unit of the four races with no race in `ARMY_RACE_OF_TYPE`, and a unit the rulebook never names.

**A Creature or Monster** is the same list with its own tables. Mark it `live` in `tests/lib/primal-decided.ts`
first (`tests/unit/the-engines-tables-give-each-beast-as-the-wild-roster-table-decides.test.ts` and `tests/static/the-rulebooks-and-the-player-portal-give-each-beast-as-the-wild-roster-table-decides.test.ts` then list what is missing), then:
`PRIMAL_ARMY_DEFS_P` (the one place a beast's cost, strength, move, sub-race and pre-battle strike are written:
the master tables and the player portal's speeds are built from it), `PRIMAL_UNIT_NAMES` (28 names),
`KC_UNIT_CLASS` (`creature` or `monster`, plus `aerial` for a flyer, `cavalry` for a horse, `primalSea` for a
swimmer, `carrier` for a ferry), `KC_UNIT_TYPE`, `KC_DRUID_LEVELS`; `UNIT_SHORT`, the ground's table's rows, and the wild pools
(`THE_WILD_CREATURES_BY_TERRAIN` / `THE_WILD_MONSTERS_BY_TERRAIN` in
`src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts`, one
list each, which the province pass, the creed's neighbour and the wild country all read); the player portal's alignment
texts; the rulebook's Druid ladder and the Druidic or Evil section. The player portal's `PRIMAL_SUBRACE_CLASS` (a
sub-race's Creature or Monster) needs nothing: it reads the beast's sub-race and class. Renaming one also needs `LEGACY_UNIT_RENAMES` and
`LEGACY_RACE_RENAMES` (`migrateLegacyUnitNames` runs at the top of every turn), the old sub-race's name in
`PRIMAL_SUBRACE_CLASS` (an older report holds it) and the discoveries whose `effect.types` name it.

**The wild's race and the race of none** are content constants beside `KC_HUMANOID_RACES` (B-06ac):
`THE_RACE_OF_THE_WILD` (`Primal`; a wild province's `Primal:<sub-race>` starts with it) and
`THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS` (Human). The engine asks whether a race is the wild's through
`isTheRaceTheWildsOrOneOfItsSubRaces` in `rules-on-plain-values/`; beside it, the world's making makes a wild
province's race with `theWildsSubRaceOf` (a beast's noun) and asks `isTheRaceOneOfTheWildsSubRaces` (B-06ad). Beside
them (B-06ag): an old save's race words, which the
save's upgrade mends (`AN_OLD_SAVES_RACES_OF_THE_WILD_WHOSE_BEAST_WAS_RENAMED`, read as `LEGACY_RACE_RENAMES`; the
beasts' classes a neutral hero of an old save may wear as his race). Each
humanoid race's heartland is content's `THE_HEARTLAND_OF_EACH_HUMANOID_RACE`, and the one fleet a home of a race offers
is the first of its `THE_FLEETS_A_HUMANOID_RACE_BUILDS_ON_A_COAST` (`theFleetAHomeOfItsRaceOffers`, world/tables.ts).
The player portal asks them through `src/shared/` (B-06ak): the practice note asks
`isAHeroAQuickLearnerByHisRaceAndHisRealms` (Quick learners' row, the answer of the race gifts' runner).

**A temper's rules are its row of `TEMPER_TRAITS`** (B-06ai): beside its fight figures, whether a hero's auto plan
(a neutral's or a bot's) keeps an exit and five actions (`anAutoPlanKeepsAnExit`: Cautious, Cowardly) or charges,
firing once (`anAutoPlanChargesFiringOnce`: Berserk), how a commander with no orders answers single combat
(`theDuelStanceOfAHeroWithNoOrders`; `''` accepts) and its shift of terror's courage test (`terrorsCourageMod`). A
hero of no temper fights as `THE_TEMPER_A_HERO_OF_NO_TEMPER_FIGHTS_WITH` (Brave: `effTemper`), and `temperOf` reads a
name no row has as that row; the stance and the terror ask `theRowOfATemperByItsName`, so such a name accepts and
shifts nothing, as before. The GM's turn zero gives a king whose setup names no temper that temper, and the player
portal shows a hero of none with it (B-06ak). The join form's temper descriptions restate the rows' figures:
`tests/static/the-join-forms-temper-descriptions-state-each-figure-as-the-tempers-rows-give-it.test.ts` holds them.

## The bots' worth of a temper

The rule says what, the bot says how much, as for
[the bots' worth of a race's gift](the-race-gifts-registry-its-stages-and-how-to-add-a-gift.md#the-bots-worth-of-a-races-gift)
(B-06aj). The bots name a temper only as the keys of their two tables by temper (the duel worth in `bots/spellcraft.ts`,
`BOT_WAR.temper` in `bots/war.ts`), each taking its numbers from their weights; a static test holds both tables' keys
to `KC_TEMPERS`.

- **What the rules say:** what a temper does in a fight is its row of `TEMPER_TRAITS`. The bots' duel rating
  (`botDuelRating`, `bots/spellcraft.ts`) reads the hero's own temper, not the one his items give him (`effTemper`):
  the bot's figure, kept in T7 (KD-467). The war bar (`botWarAssess`, `bots/war.ts`) reads the king's temper in
  `BOT_WAR.temper`.
- **What the bot says:** the `temper` kind of the first version's weights, one weight a temper each (answer 135: one
  kind; weights by kind come after T7): a hero's worth in a duel (Berserk 6, Brave 4, Cautious 5, Cowardly 0) and what
  a king adds to the bar a war of his realm must clear (Berserk −0.25, Brave −0.1, Cautious +0.15, Cowardly +0.3). A
  temper no weight names, or none, adds nothing. For example, a Berserk king's realm goes to war on a lower bar than a
  Cowardly king's.

## A sea unit must be a carrier or a primal sea beast

The engine's "crosses the sea under its own power" set (`SEA_TYPES`, and the bots' `BOT_SEA_ALL`) is built from
`KC_UNIT_CLASS.carrier` plus `KC_UNIT_CLASS.primalSea`, **not** from `KC_UNIT_CLASS.sea`, which several other
consumers read. A unit listed in `sea` alone is a land unit the moment it is at sea: it needs a berth, is
stranded by `settleStrandedAtSea` and blocks the column's move. Put a new swimmer in `primalSea` (it swims,
carries nothing, is raised only at sea and cannot march inland) or, if it ferries troops, in `carrier` (one
berth, or its `KC_CARRIER_BERTHS` entry); the first run of the old shark-waters script showed the shoal left behind as
a garrison for exactly this reason. World generation's prosperous-seas pool is `primalSea` less the poor seas' beasts
(`KC_THE_POOR_SEAS_BEASTS_DEALT_TURN_ABOUT_WITH_THEIR_RACE_TAGS`), each sea dealt the one held least so far, as every wild
beast of a new world is (R-252). A sea beast raised Primal whoever
raises it is in `KC_SEA_BEASTS_RAISED_AS_THE_PRIMAL_RACE_WHOEVER_RAISES_THEM`; a unit raised two a turn besides the
garrisons and the humanoid fleets, in `KC_UNIT_TYPES_RAISED_TWO_A_TURN_BESIDE_THE_GARRISONS_AND_THE_HUMANOID_FLEETS`.

## A beast joining a column checks its leader's Druid

Since 2026-10-12 (item 24) a realm's hero leads at most as many Creature and Monster units as his Druid level
(`beastCommandCount`, `beastsLed`, `beastCommandRoom`, module level beside `druIdPenaltyMult`). The rule is enforced
where a beast joins a column: Recruit Armies (overflow musters into the garrison), Pick Up Army, Leave/Transfer to a
hero and Wild Calling. A new path that puts a living beast into a hero's `armies` must ask `beastCommandRoom` first,
or the cap is quietly broken. The player portal's hero card counts with the same `countsAgainstBeastCommand`
(`engine/rules-on-plain-values/`, through `src/shared/`).
The orders' cases marked "(item 24)" in `tests/lib/recruit-hire-and-realm-works-order-cases.ts` and
`tests/lib/item-and-army-order-cases.ts` hold the three orders.

## Terror goes only when its province changes hands

`weakenTheDefendersByTheTerrorThere` (`src/engine/battle/evil-terror.ts`) runs at the start of every battle and
weakens the defenders only when the attacker is Terror's own realm or its ally; it never spends the mark (R-309).
`setProvinceOwner` (`src/engine/realms/relations-and-captures.ts`) lifts every stack when the province changes hands
(R-307), through the marks' module's `liftEveryStackOfTerrorFromAProvince`
(`src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts`), which deletes the province's
`_terrorStacks`, `_terrorisedBy` and the rest. A path that changes an owner without `setProvinceOwner` leaves the
Terror behind. Where Terror's own realm holds the province (an old save), the battle lifts it
(`liftTheTerrorFromAProvinceItsRealmHolds`): no defender is shaken.

## A realm's alignment's rule is a row of its abilities

A rule a realm holds by its alignment is one row of
`src/content/alignment-abilities-their-keys-names-numbers-and-words.ts` and one entry of
`src/engine/rules/the-registry-of-alignment-abilities.ts`, its effect at a stage in `src/engine/rules/alignment-abilities/`;
the resolver keeps its name and asks the stage's runner, which is handed the alignment the rule reads. The engine's
names of an alignment outside `src/engine/rules/` are counted by the ratchet (`alignmentChecksInEngine`), and none is
left: a new one fails it. The marks such a rule leaves on a
province (consecrated ground, Terror, Enslave) are laid, lifted and faded by
`src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts`, each mark keeping its field of the
save. The stages, the marks, what stays outside the family and how to add an ability:
[the family's guide](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md).

The sixteen alignment orders are its rows given as an order, which `THE_ALIGNMENT_ORDERS` holds, each with
its key, its name, the other names the turn reads, its creed (`alignment`), whether the king alone gives it (`howItIsUsed`), and the numbers the books
state, each with its words. `ALIGNMENT_ORDER_KEYS` (the Charmed-hero gate) is built from the rows (and so is the
order dispatch's prose's own set, for the charmed hero's line), and so are the
rows of the hero orders for them (each row's key, its name in lower case and its other names, which
`PHASE_ACTION_MAP` reads: the section after this one);
the hero orders' registry keys their resolvers by their row's key. Who may give one is two checks of
`src/engine/rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts` (a realm of
the row's creed; the king, where the row marks it his alone): each resolver asks them through the registry's
runner (`src/engine/rules/alignment-abilities/who-may-give-an-alignment-order.ts`), in the order's own order, and so does the player portal's
order list (`actionsFor`), whose `ACTIONS`, `ACTION_DISPLAY_ORDER` and `ALIGN_ACTIONS` read the names and rows from that file too, and so does its target widget (`buildTargetField`: the same two checks). The numbers the books state come from the row (the price of word,
the Wild Hunt's beasts, grade and turns, the Blood Offering's tiers); the target widget's words, the Move note's bound beasts (their grade too), the Blood Offering's hint and the gold ledger's prices read them there, each the report's figure first where the turn's differs (the Wild Hunt's term, Consecrate's home and limit: questions 36 and 41); the companies a Blood Offering may take, gives and raises (its rows and hint) are the turn's own rules, through `src/shared/`. The report's price of word is the row's. The bots write each key from
its row and read the price of word they budget from it: the engine names no key outside
`src/engine/rules/`. A new row's order still needs its own resolver and its entry in the hero orders' registry.
`tests/static/each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says.test.ts` reads each row
against both rulebooks and the player page's two texts of its creed (the turn report's `ALIGNMENT_SUMMARIES`, the join
form's `DESCS`): a number's optional phrase for a place (`inTheReportsSummary`, `inTheJoinForm`) says where that text
states it. The GM's statistics label each of the sixteen by its row's name
([R-189](../rulings/R-189-the-gm-page-names-each-creed-order-as-its-row-does.md)). The ratchet's `alignmentOrderChecksInEngine` counts the keys the engine writes itself.

Call from the Pit (2026-10-13; removed with Awaken the Wild on 2026-10-12, item 22) touched: the engine's resolver of the order, the order-name map
(`'call from the pit':'call_pit'`), `ALIGNMENT_ORDER_KEYS`, the short label map, the
bots' `botSignaturePre` case and their two lists of muster-like orders; the player portal's `ACTIONS`,
`ALIGN_ACTIONS` (both the rows' since P1-11d7), `ACTION_DISPLAY_ORDER` (the rows' names since P1-19ba1), the target widget `case`, the army projection and the gold ledger; the
rulebook's orders table and alignment section, the intro's table and the player portal's three alignment
texts. Nothing
throws when one is missed: the order is simply refused, hidden or priced wrong. The content test above finds part of it: a name
the form offers that the order-name map lacks (it reads as Defend), one left out of `ACTION_DISPLAY_ORDER`, a row the
form doesn't offer, and an order the rulebook never names. Copy Spread Dread's
occurrences (grep `spread_dread` and `Spread Dread`) and mirror each. Removing one touches the same places;
keep its resolver as a plain refusal, so an order a save still holds is answered rather than silently dropped.

## A kind of order is one row: its names and its tier

Each kind of order a hero is given is one row of `THE_HERO_ORDERS`
(`src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts`, B-06al): its key (the
kind), every name the turn reads it by (in lower case, as the form or a bot writes it) and its tier in a phase (0 it
stays put, 1 a Move or an Encounter, 2 a Defend; a Forced March 0). An order of its own (neither a creed's, a
mastery's nor a removed one) also has its `name`, as the order form writes it; the GM's Statistics tab labels it by
that name (R-447, `tests/static/the-gms-statistics-tab-names-each-order-by-its-rows-name.test.ts`). One more row,
Pursue, is an old name that reads as an Encounter. `OrderKind` is the rows' keys, and the turn's names for the orders (`PHASE_ACTION_MAP`) and a blank or
unknown order's Defend (`normaliseAction`) are built from them
(`src/engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts`). The creed orders' rows are
built from their alignment rows; the mastery orders' rows join theirs (below) by key. A new row with no resolver in
the hero orders' registry (`src/engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts`,
B-06ao: every kind but Forced March's, a Move by then) fails to compile
(`tests/static/an-order-kind-with-no-resolver-in-the-hero-orders-registry-fails-to-compile.test.ts`). The phase's order reads the
tier (`theTierAnOrderActsIn`, and the phase's stages through it); a name no row writes acts in tier 0. The checks
before an order runs (`processOrder`, before it hands the order to the registry, B-06an) read its row's fields: `aMasteryOrder` (once a turn,
and no mastery from a hero who joined the realm this turn or is seized by a charm), `aCastOfAMasterySpellIsAMastery`
(Cast Spell: a mastery spell counts as a mastery), `aSeizedHeroRefusesIt` (Disband Army, the creed orders) and
`pinnedByTheBattleLock` (Move, Encounter); a check of one kind compares with its row's key. So does every other check
of an order's kind in the engine but the bots' (B-06ap), and a blank phase reads
`THE_KIND_A_BLANK_OR_UNKNOWN_ORDER_READS_AS`; the ratchet's `orderKindChecksInEngine` keeps it so. So do the bots
(their Spring pass B-06as, the rest B-06at), each set of orders a named list of the rows' keys (what the bots count as
a march, `BOT_P1.reloc`, holds Lightning Advance, which stays put: KD-468); `orderKindChecksInTheBots` keeps them so.

## A mastery order is one row, and its resolver's level

Each of the 20 mastery orders (a hero's level 7 or 9 of a skill) is one row of `THE_MASTERY_ORDERS`
(`src/content/mastery-orders-their-keys-names-skills-and-levels.ts`, P1-11d10): its key, its name, its skill and its
level. The turn's `MASTERY_ORDER_KEYS` (the once-a-turn stamp's keys; each is a kind of order) and the prose's
`MASTERY_ORDER_LABEL` (`src/views/prose/the-words-of-a-unit-a-list-of-items-a-hit-point-rise-and-a-mastery-order.ts`) are
built from the rows, and so is the order form's `L79_ORDERS` (each order's name, skill and level; its target and hint
are the form's own, by the row's key). Each resolver reads its level from its row (`theTrainedLevelTheSaveHolds(c, …) <
THE_MASTERY_ORDERS.<key>.level`, P1-11d11, inside the function), but each hint still writes its skill and level
("Spy 7: …"): change a level in the row and the hint. The level is pinned as a number in `order-dispatch-called-
directly.test.ts` (a hero one level short is refused, one at it is not, for each of the 20); the forecasts' test
(`tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts`) holds the form's skill and level to the
resolver's; the door's static test checks the form's table reads the rows.

## A fate line names two companies

Since 2026-10-12 a casualty line names the enemy company too: "— Aldric's Levies (Shieldwall Levies, Average),
facing the Red Hand (Gorbash's Gnomish Gyrocopters), were annihilated in the rout!". The line opens with the
company's own reference (`unitRef`, in the prose) and puts the clause after it. Two things follow:

- the losses tally reads the line's fact, not its words (since P1-12d35: `theWordsOfABattlesLossesTally`,
  `src/views/prose/`): the owner its reference names, its type and its name. A new fate (or a new fate kind) is
  counted only once the tally's switch says how (lost, disbanded, demoted, promoted or not at all): lint refuses a
  fate the switch leaves out;
- the clause comes from `battleFacedClauses`, read from the deploy's grids right after `battleDeploy`. Anything
  that faces the rows again later (the stay-or-retreat estimate does) overwrites the rows' `_faced` stamps, so
  read the map once, early, and pass it to `rollUnitFates` as `faced`.

`tests/unit/each-companys-fate-line-names-whom-it-faced-from-its-place-in-the-battle-grid.test.ts` holds the wording of every branch;
`tests/unit/a-battles-losses-tally-is-written-from-the-facts-of-its-lines.test.ts` the tally's crediting.

A new fate line, like any new kind a battle's lines hold, also takes a tier in its area's table beside its audience
(`THE_TIER_OF_EACH_KIND_OF_A_BATTLES_LINE` and its neighbours): a casualty list's line is 'd' once the lists begin and
'k' before ([the lines' topic file](a-line-of-the-turn-emit-its-facts-and-the-reports.md)).

## Retired discovery ids are never reused

`RETIRED_DISCOVERY_IDS` lists Sage discoveries that have been removed. `retireDiscoveries(G)` strips them
from live saves at the start of every turn. Reusing an id would hand the new power to every realm whose
save still carries the old one. Add to that set; never remove from it. Removing a discovery touches
three places: its row in the data file, its effect in the engine (the discoveries' registry, for a kind it holds; the
readers in `src/engine/discoveries.ts` that still name its id or its kind, for the rest), and anything the player
portal shows for it.
