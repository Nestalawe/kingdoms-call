# The alignment abilities' registry: its stages, and how to add an ability

The rule registry is described in [the rule registry and the one source for shared rules](the-rule-registry-and-the-one-source-for-shared-rules.md).
This file is its part for a realm's alignment's abilities.
The family is modelled on [the discoveries'](the-discoveries-registry-its-stages-and-how-to-add-a-discoverys-effect.md):
its abilities belong to a realm and act all through the turn.
Its trap: [A realm's alignment's rule is a row of its abilities](../traps.md#a-realms-alignments-rule-is-a-row-of-its-abilities).

## What an alignment ability is

An **alignment ability** is a rule a realm holds because of its alignment: Neutral's Markets, a creed's zeal, a creed's
order. It is one row in `src/content/alignment-abilities-their-keys-names-numbers-and-words.ts` and one entry in
`src/engine/rules/the-registry-of-alignment-abilities.ts`, keyed by the same slug (`'neutral-trade'`). Its effects are
in `src/engine/rules/alignment-abilities/`, a file per group of stages.

- **A row** gives the alignment that holds it, **how it is used**, and every number the books state for it. How it is
  used is a union: `'always on'` (it acts at its stages whenever they are reached), or an order (`"a king's order"` or
  `"a hero's order"`), whose row adds the key the turn dispatches it by, its name and the other names the turn reads.
  Each number is `{ value, writtenAs, inItsCreedsSection, … }`: how the books write it (as it is, as a word, as the turn
  it lasts until, as a percentage) and the words around it in each place that states it (the rulebook's creed section
  and its paragraph on gold, the intro's table, the report's summary, the join form). An effect reads its numbers from
  its row, and keeps the code's sum (`income / (100 / 20)`, as `income / 5`; `income * 0.2` would drift by a gold).
- **A row's key** is unique against the discoveries' names and their effects' slugs (a key may not read as a
  discovery's name). The sixteen alignment orders (`ALIGNMENT_ORDER_KEYS` names them) are rows given as an order (`howItIsUsed`: `"a king's order"` or `"a hero's order"`), each with its `key`, `name` and
  `theOtherNamesTheTurnReads`, and an entry at who may give it (below); what each does is its resolver's,
  one file each in `src/engine/orders/alignment/`. `THE_ALIGNMENT_ORDERS` holds them
  in the order of `ALIGNMENT_ORDER_KEYS` (one left out, or a row not given as an order, fails to compile), so the
  order kinds are the five, never an always-on row's key. A removed order (Awaken the Wild, Call from the Pit, Call to
  Arms) has no row: its hero-orders row and its resolver refuse it in plain words.
- **The registry** ends `satisfies Record<AlignmentAbilitySlug, AlignmentAbilityEntry>`, both ways, as the other
  registries do: a row with no entry, or an entry with no row, fails to compile. Its stages are the hook points' own
  (one union, `TheStagesOfEachHookPoint`, in `the-registry-of-content-effects.ts`); its orders are its own list,
  `THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES`. Within a stage the effects run in the order the list gives,
  and every multiply keeps today's order.
- **A runner is handed the alignment the rule reads**: the realm's today; the leader's or the fighter's own where the
  rule reads his (mercy), never another one. A rule gated by something else today is handed that
  instead (a sworn hero's bond: his vow), and no alignment: the consecrated tax is gated by the realm's consecration list. It asks, in the stage's order, the effects of the
  abilities that alignment holds, and adds, multiplies or picks them as the old code did. The resolvers keep their
  names and ask the runner.
- **No effect draws a die.** An effect that rolls returns its chance, and the resolver draws where it drew before.

## The stages written so far

**The turn's end** (P1-19at1, `alignment-abilities/a-realms-alignment-at-the-turns-end.ts`):

- `turnEnd`'s **a realm's alignment adds to its tax** (Neutral's Markets, slug `neutral-trade`; `neutralTradeGold`, which Early Winter's
  collection and the report's forecast ask, both with the provinces' income after their own tax, the discoveries'
  and the Wonder's). It is handed the income, and returns the gold. The runner adds them.
- `turnEnd`'s **a realm's consecrated ground raises a province's tax** (P1-19at2; Divine's Tithes, +30%: R-289. Its
  key stays `consecrated-ground-tax`, the slug the balance baseline's figures are keyed by; discovery ad04, once
  "Tithes", is "Parish Dues"). Early Winter's collection and the
  report's forecast ask it for a province the realm's consecration list holds (`isConsecrated`, as before), after Bless,
  an earthquake and Sabotage, and before Enslave and the discoveries. It is handed the tax so far and returns the new
  tax, `Math.round(t * (1 + 30 / 100))`; the caller notes the uplift.
- **Shield of the Realm**'s `turnEnd` **a realm's alignment cuts the wage of a company on its own ground**: Early
  Winter asks it for each company in a province the realm owns, after the Druid's half, handing on the half golds (the
  forecast, `botUpkeep` and the portal ask the same). Its `movementCost` **a realm's alignment lengthens a Defend's
  ride-out** (R-264): `runDefendReactions` and `botZoneOf`; none keeps next door.

**A side's zeal and fervour in a battle** (P1-19au1, `alignment-abilities/a-sides-zeal-and-fervour-in-a-battle.ts`),
asked by both battles (`combatVsChar`, `combatVsNPC`) where they read the old table and constants:

| Stage (`strength`) | Its abilities | What it is handed, and gives |
|---|---|---|
| **a realm's alignment gives a side its chance of zeal** | the seven creeds' zeal rows (each 0%) | nothing; the creed's chance (a realm of none's for one no row holds). The discoveries' share is added after it (`theChanceOfZealOfASide`), not to an Undead realm's (R-213) |
| **a realm's alignment strengthens a company its commander leads** | the dead fear nothing (Undead: ×1.5, +0.05 a blighted province held, ×2 at most; R-325) | whether the company is skeletal, the blighted provinces its realm holds; the factors multiplied, or null. Each battle's command stage asks it for each company a king or hero leads, never a garrison with no leader; zeal's ×1.3 is `theFactorZealLiftsASideBy` |

The battles still draw the rolls themselves, where they did: between heroes the attacker's, then the defender's, both
always (even at 0, and when a fervour wins); against a province's defenders the attacker's alone.

**The other battle factors** (P1-19au2, `alignment-abilities/the-other-battle-factors-of-a-realms-alignment.ts`):

| Stage | Its ability | Where it is asked, and what it gives |
|---|---|---|
| `strength`: **a realm's alignment strengthens its defence of its own ground** | Good's Shield of the Realm | both battles, after the siegecraft and before the own-ground discoveries; `defBonus *=` the row's ×1.5 (R-258: they multiply) |
| `strength`: **a realm's alignment strengthens its defence of its consecrated ground** | Divine's Holy defence (B-09d) | both battles, for the realm's consecrated province, after Shield of the Realm's; `defBonus *=` ×1.5 (R-284) |
| `strength`: **a realm's alignment smites its foe** | Divine's Smite the Unholy and a crusade's ×1.5 (B-09d) | both battles, each side (a garrison too) by the foe's realm's creed (R-290) or the realm's crusade: the best factor, never a product (R-285), among its whole-force factors |
| `strength`: **a realm's alignment strengthens a side's whole force** | Evil's Savage Fury and Dominion of the Pits (B-09f), Druidic's Home of the Wild and The beasts are yours (B-09i) | both battles, each side, a garrison too (R-313): each factor, among its whole-force factors; the ladder names each |

**Prices and the scholars** (P1-19av1, `alignment-abilities/the-prices-and-the-scholars-of-a-realms-alignment.ts`):

| Stage (`orderOutcome`) | Its ability | Where it is asked, and what it gives |
|---|---|---|
| **a realm's alignment sets the share of a mercenary band's price it pays** | The League hires best (half) | the hire and the report's price, rounded down, at least 1g, before the discoveries'; the shares, multiplied |
| **a realm's alignment lifts a hired band's quality** | The League hires best (a tier) | the hire; the tiers, added |
| `turnStart`: **a realm's alignment draws the mercenary bands to its capital** | The bands come to the League (R-390) | the mercenaries' move; true or false |
| **a realm's alignment marks a band it hires** | Condottieri (R-393) | the hire; both battles read the mark alone, whoever leads it later |
| **a realm's alignment musters a recruit at a grade** | Divine's Blessed levies (B-09d) | the Recruit Armies order, for each company, before the Druidic Wonder and the discoveries' roll: Veteran for a humanoid company on the realm's consecrated ground, with no die; or null |

Some rows are read in `src/engine/rules-on-plain-values/`, which the player portal shares and which may import only
`src/content`; their entries have no stage (the registry's unit test lists them): `mayRealmsOfTheseAlignmentsBeAllied` (R-275: the turn, the bots, the Diplomacy card),
`theRealmsAnAllysSightShows` (R-276: the view) `theTributeOfFearARealmTakes` (R-315: Early Winter, the report) `druidMasteryGainOver` (R-355: the battle, the army card, the bots) `doesTheWoodProvideForACompany` (R-358: the wages, the report, the army card, the ledger, the bots) `theHealersFeeAHeroEarns` (B-09i: Early Winter, the report), `doOpenRanksLeadACompanyOfThisRaceWithNoDruid` (R-387), Condottieri's factor (R-393), the Embargo's (R-391) and `theMostBeastsALeaderLeads` (R-304, R-357: the beast
command, the order form, the hero card). The portal reads one more row from `src/content` (B-06bs): the beasts' guide names Home of the Wild's and Savage Fury's
factors, for a realm of its row's alignment. The words that restate a
creed's rule read its rows too (B-06bt): Bless Province's hint, consecrated ground's tax and cut, war without warning,
the kings' first skills and the one Divine and one Undead realm a game in the portal
(`ui/player/the-words-the-player-portal-writes-of-an-alignments-rule-read-from-its-rows.ts`), the battle lines' and
the realm works' lines; a number written as a word ("twice") stays, held to its row by a static test.

**Who may give an order** (P1-19aw2, `alignment-abilities/who-may-give-an-alignment-order.ts`) is a stage
of the registry: each alignment order's checks of the hero's king and creed are its entries.

| Stage (`orderValidity`) | Its abilities | Where it is asked, and what it gives |
|---|---|---|
| **who may give an alignment order** | the sixteen orders | each order's resolver, first; the first check that refuses the hero, in the order's own order (Broker, Embargo, Lend the King's Arm, the crusade's two, Night Attack, Bind the Bones, Hidden Paths and Call the Mist the creed, then the king; the others the creed alone), or null. The resolver writes the line, and keeps its other refusals |
| **a sworn hero's bond forbids an order** | Swear a Vow | `processOrder`, before a sworn hero's order: the vow whose bond (`THE_BONDS_OF_THE_VOWS`) forbids it, or null; then the order comes to nothing, with a line |

The runner is handed the order's row (`THE_ALIGNMENT_ORDERS.consecrate`), so the resolvers name no order's key. A hero
who walks a ritual site is told "a Pagan may Perform Rites here" when his realm is of Perform Rite's creed
(`aRealmOfThisCreedMayGiveTheAlignmentOrder` on its row, P1-19bb5).

**The fallen, the Rest, the harvest and the conquests** (P1-19ax1,
`alignment-abilities/the-fallen-the-rest-the-harvest-and-the-conquests-of-a-realms-alignment.ts`): new stages on
today's hooks (there is no "hero's fate" hook). Each runner gives the first ability's value, or null for none.

| Stage | Its ability | Where it is asked, and what it gives |
|---|---|---|
| `turnStart`: **a realm's alignment raises its fallen on holy ground** | Divine grace | the turn's start (7d), for each grave: the next turn's start and half health; a monarch's death, 7a-bis and the succession (7b) ask only whether it gives one |
| `orderOutcome`: **a realm's alignment multiplies a rest's whole heal** | Fellowship of the Table (×2) | `resolveRestOrder`, after every other raise and before his most HP holds it, handed his companions' count (R-271) |
| `fate`: **a realm's alignment claims gold for each foe destroyed** | Pagan's Blood Harvest | `bloodHarvest`, both battles' victories; its 1g, before the discoveries add theirs |
| `fate`: **a realm's alignment lays terror after its victory** | Evil's Terror (B-09f) | both battles, after any victory: whether it lays Terror (`spreadTerror`) |
| `fate`: **a realm's alignment gives its victor his choice after a battle** | Good's Victor's Choice | `theVictorsChoiceAfterABattleHeWon`, after each battle won |
| `fate`: **a realm's alignment carries a hero struck down off the field** | Fellowship of the Table (1 HP, one magic item lost) | `handleHeroDeath`, after Battlefield Surgery's roll fails, handed whether the caller names a fight between two heroes (`aFightBetweenTwoHeroes`, R-269) and his companions' count |
| `fate`: **a realm's alignment lays the dead of its holy ground to rest** | Divine's Last Rites | each battle's set-up (`theLastRitesOfABattleAsItBegins`); `recordBattleGraves` leaves no grave; true or false |
| `fate`: **a realm's alignment turns the beaten deserters mercenary** | Deserters turn mercenary (R-386) | both battles' beaten side; true or false |
| `fate`: **a realm's alignment takes the foe its hero strikes down captive** | Neutral's Ransom (R-400 to R-404) | `handleHeroDeath`, after Battlefield Surgery and Fellowship of the Table (R-403), in a fight between two heroes (R-401), and each battle a League commander wins, for the beaten commander (R-402); true or false. The capture: `heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts`; the payment and the release: `heroes/ransom-a-captive-paid-for-freed-or-released.ts` |

**The graves and the undead** (P1-19ax2, `alignment-abilities/the-graves-and-the-undead-of-a-realms-alignment.ts`):

| Stage | Its ability | Where it is asked, and what it gives |
|---|---|---|
| `aHerosStanding`: **a hero's own alignment makes him undead** | an Undead hero | personal combat's combatant of a hero; his own alignment |

**Loyal hearts** (B-09b, `alignment-abilities/loyal-hearts-a-good-realms-heroes-cant-be-charmed-and-never-desert-unpaid.ts`; one
row, no number), each runner handed the alignment of the realm the hero serves (R-260):

| Stage | Its ability | Where it is asked, and what it gives |
|---|---|---|
| `aHerosStanding`: **a realm's alignment shields its heroes from Charm** | Good's loyal hearts | `workCharm`, after the king's check: the Charm fails, with a line to the caster; the bots' `botCastPlan` picks no such lone enemy (by the creed it knows, through the valuation table); true or false |
| `turnEnd`: **a realm's alignment keeps its unpaid heroes from deserting** | Good's loyal hearts | Early Winter, for each unpaid hero while the shortfall lasts, before his die: he stays, with a line, and draws no die; true or false |

**A hero's skill as his realm's alignment raises it, the vows' boons and bonds** (B-09b), **and a crusade's heroes** (B-09e): [their own part](the-alignment-abilities-a-heros-skill-his-realm-raises-and-the-vows-boons-and-bonds.md).

War without warning (two rows: Evil, Undead) and the risen dead's hand-over are read in
`src/engine/rules-on-plain-values/` (the player portal shares them through `src/shared/`: the march's forecast, the
diplomacy card, the forecasts' replay), with empty entries.
The line "declares war without warning" chooses its words ("the dead keep no truce") by the Undead's row
(`doesAnAlignmentDeclareWarWithoutWarningAsTheDead`, P1-19bb5).

Taking consecrated land raises one company by lot for an Evil column (Casting down the altars) or an Undead one
(Desecrate, R-349: never holy again). Lichdom (R-342, R-343) and the soul taken (R-344 to R-348) are read at a hero's
death and the new turn. All three: `rules-on-plain-values/`, empty entries; a unit case pins each.

**The world** (P1-19ay1): world creation asks its rows once, at no stage of a turn, through `rules-on-plain-values/`'s
`the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts` (empty entries; the join
form shares the last):

| Rows | What world creation (or the succession) reads |
|---|---|
| `THE_SITES_OF_THE_WORLD` (a table) | the ritual stones are placed only with a Pagan in the game: with none, no die is drawn for them |
| the capitals' three | a Pagan capital opens beside a wild forest or jungle with the stones, a Druidic one beside Creatures, an Evil one beside Monsters (and these two have theirs within two provinces); the dice keep their order |
| the kings' five | a king's skill a level more (`theSkillItGives`, its number), and an heir's at the succession |
| the skeleton, the wanderer | the Undead king's 2 skeletal companies; a Druidic wanderer's Druid 1 |
| one realm a game (two) | Divine and Undead: the join form and the bots' setup; the turn doesn't check it |

**The marks on a province** (P1-19ay2): what an ability leaves on a province is read, laid, lifted and faded in one
module, `src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts` (not in `rules/`: it
writes state). Each mark keeps its save field and its own wipe; its numbers stay on the rows:

| Mark | Read | Laid | Lifted, faded |
|---|---|---|---|
| consecrated ground (the realm's list) | `isConsecrated`, `provinceConsecrated` | Consecrate | wiped at capture; spent by a Divine return; faded as the season closes once not held |
| Terror (on the province) | `terrorLingersOnAProvince` | any win (`spreadTerror`), a hero slain (`layTerrorWhereAnEvilRealmsHeroSlaysAHero`) | lasts; lifted when the province changes hands (`setProvinceOwner`) or where its realm holds it |
| Enslave (`_enslavedUntil`) | `theEnslavedProvinceStillPaysLess` | none since B-09f (an older save's) | fades once its last turn is past |

A new mark is an optional field of the save, with its read, lay and wipe here.

## Outside the family

- **The ladder of alignments** (hire wages by distance, the Divine-Undead hiring ban, mercy by the foe's alignment,
  heroes dealt within one step, the bots' diplomacy by distance) is a table beside the rows, not abilities:
  `THE_LADDER_OF_THE_ALIGNMENTS` in the content file (P1-19av2), with no registry entry. Its rungs' order is data (the
  heroes' deal draws by it). `alignments-and-a-wandering-heros-hire-wage.ts` reads it (`heroHireWage`, mercy's
  chance and laughter: the foe's own alignment), and the player portal shares that file. Its rungs also give the
  wanderers' deck of alignments (P1-19ay1: 1, 2, 4, 6, 4, 2, 1 cards, dealt in the rungs' order). A hero who recoils
  across the gulf tells a realm on its first rung "no creature of the grave will serve a Divine crown", and any other
  "the faithful will never serve an Undead throne" (`doesAnAlignmentStandAtTheHolyEndOfTheGulf`, P1-19bb5).
- **Garreth the Independent's creed** is `GARRETH_THE_INDEPENDENT` beside the neutral heroes' numbers (S16 of the
  world's making, P1-19bb5): Neutral, whatever creed the deck deals him; his name parts are that creed's pool's.
- **A realm of none** (its alignment empty, or not given) reads as `THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS` (Neutral),
  a constant beside the rows (P1-19bb1). The engine asks it through `theAlignmentARealmReadsAs` in
  `rules-on-plain-values/` (the battles, a commander's score, a hero's hire, the Broker's and the Charm's wage, the
  Wonder, the heir); a hero's name of an alignment with no name pools is drawn from its pools. The bots ask it too
  (P1-19bb6: their estimates, their hires and `botAlignOf`); a bot with no alignment left to take is dealt the
  constant, and an alignment with no first skills of its own takes the constant's. The player portal and the
  reports' views ask the helper too (B-06br: turn zero's set-up, the order form's Perform Rite and Hire Hero fields,
  a raised or charmed hero's card, the report screen, the ledger's hire wage, the views' two hire wages and a fallen
  hero in the turn report), and the join form falls back to the constant when the alignment chosen is taken. No game holds a realm
  of none: unit and page cases hold the constant, the bots' reads and the portal's.
- **The risen dead's race** is `THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS` ('Undead'), a constant beside the rows
  (P1-19bb2): every raising (the Necromancy spells, the Iron Throne, an Undead king's skeletal
  company) makes its units of it, and the one test of an undead company
  (`isACompanyUndeadByItsSkeletalMarkItsRaceOrItsType`, R-197), which Control Undead and the Holy Symbol both ask,
  reads it. It is a unit's race, not an alignment. The label a player reads a guardian's kind by ('Undead' too) is a
  word for players, its own fact: the content's `MONSTER_CAT_LABELS`, which `monsterCatLabel` reads.
- **Skeletal upkeep** and its disband order are a unit's rule: any realm with skeletons pays it (Necromancy, the Iron
  Throne), not Undead's alone.
- **The Wonders (the Grand Designs)** are `THE_WONDERS`, a table beside the rows (P1-19bb3): each Wonder by its slug
  (`'standing-stones'`) and the alignment it serves; its name and text are `KC_GRAND_DESIGNS`'s, by that alignment.
  What a Wonder does stays in the rule that asks for it. A rule asks by the Wonder's slug,
  `theWonderServesTheRealm(turnContext, realm, 'standing-stones')` (`src/engine/discoveries.ts`): the realm is of
  the row's alignment, has raised its Grand Design and holds the Wonder's province, as `gdActive` by that alignment.
  Every Wonder's rule asks it (P1-19bb3 and bb4): the battles' and the orders' (the Standing Stones, the Iron Throne,
  the Grand Cathedral's Bless, the World-Tree Grove's Veterans, the Deathless Legion's raisings) and the turn's (the
  Grand Cathedral's ward, the Free City Charter's tax, the World-Tree Grove's half wages, the Deathless Legion never
  disbanded unpaid, the Grand Library's discovery), and the reports' view (B-06bx: its books' three Wonders). No rule
  asks `gdActive` by a creed's name.
- **The parts of the view only some creeds read** are `THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ`, a table beside
  the rows (B-06bx): each part by its slug, named by the fields it holds, and the creeds whose realms read it. The view
  and the turn's report ask `doesARealmOfTheAlignmentReadThePart` (`src/engine/sight/what-each-realm-may-see-of-the-world.ts`).
  Good's `the-watch-fires` (R-274): the sight rule's `theWatchFiresShowHim` keeps a list a later hiding rule joins.
  With it, no function of the portal, the views or the shared rules names a creed (`alignmentChecksOutsideTheEngine`
  is 0).
- **The creed discoveries, the alignment-only items and guardians' Anathema** keep their own registries. A row names
  one by its key when it reads it.
- **The bots** read the rows' numbers and a realm of none's constant. Their creed orders ask each order's row for the
  realm's creed (`aRealmOfThisCreedMayGiveTheAlignmentOrder`: the signature order, Consecrate's and Perform Rite's
  checks), and their hand-overs ask `theRisenDeadFollowAHandOverTo` (P1-19bb7), each with the bot's own conditions and numbers;
  where a bot's copy differs from the rule it keeps the bot's figure, with a `KD-` row. What a creed's ability is
  worth to a bot is [the bots' worth of an alignment ability](#the-bots-worth-of-an-alignment-ability). Their tuning's
  overlays (`botTuning`) ask the runners of Divine grace and the Blood Harvest, one overlay at
  most, with the bot's own numbers; their war's lower bar for the dark creeds (`botWarAssess`)
  asks `doesAnAlignmentDeclareWarWithoutWarning` (P1-19bb9).
- **The order form** keeps a hand-written widget for each alignment order: a new order's row does not appear on it by
  itself.

## The bots' worth of an alignment ability

The rule says what, the bot says how much, as for
[the bots' worth of gold](the-economys-registry-its-stages-and-how-to-add-a-rule-of-the-economy.md#the-bots-worth-of-gold-a-bot-versions-weights-by-kind-of-result)
and [of a title](the-minor-titles-registry-its-hook-points-and-how-to-add-a-perk.md#the-bots-worth-of-a-title)
(P1-19bb8). The bots ask the rules what a realm's alignment gives, never its name:

- **One table, keyed by the ability** (B-17p, BOT-V5): `THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY`
  (`src/engine/bots/the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts`) holds each ability's
  valuation as the bots make it today, of four kinds: asked of the registry's runner (14: the places that ask it read the
  runner from the table), chosen by a pass of the plan (25), nothing to choose (47) and not valued yet (20: the bots'
  gaps). It ends `satisfies Record<AlignmentAbilitySlug, …>`, so a new ability with no entry doesn't compile.
- **What the rules say:** a host's fervour in the bots' estimates (`botFervourMult`) is Savage Fury's (`theStrengthsARealmsAlignmentGivesASidesWholeForce`, no province given) and, where both battles give it (a realm defending a
  province it owns, a garrison too), Shield of the Realm's factor
  (`theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy`); a recruit's worth (`effOf`, in
  `botRecruitableTypes`) takes the fury the unit adds to its commander's host (Savage Fury's runner with the unit
  over without, attacking): once a host. `botBattleForce` weighs each skeletal company a commander leads at the dead
  fear nothing's factor. The court's size (`botHeroCap`) asks the
  hire wage (`heroHireWage`) which realm's dearest wanderer asks the least (the ladder's middle, Neutral); a scholar's Sage
  is as his realm's skill counts it (`theSageAScholarCountsAt`), and a spy's or a thief's Spy and Thief too (`theSkillASpecialistCountsAt`, Guilds). The hire's price and tier are its runners'.
- **What the bot says:** the `alignmentAbility` kind of the first version's weights: the heroes more such a court
  wants, and the Sage level from which a realm's scholar researches (the same for every realm since B-09k). A point of strength is a point: the factors are the rules' own, with no weight.
- **The bot's own conditions stay**, each a `KD-` row: the court's "capped at 3g" (KD-464); the estimate leaves out
  some battle rules (KD-465).

## The tests

- `tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts`: each effect once in its
  stage's order; each row's alignment one, its key no discovery's name or slug, and the sixteen orders' keys rows given
  as an order, each with its `orderValidity` stages; the runners' sums
  (the trade's against `neutralTradeGold` and the consecrated tax's, over 301 values; zeal's chance by creed, the
  doubling, the fervours, the other battle factors', the prices'; who may give
  each order, by creed and king).
- `tests/lib/recruit-hire-and-realm-works-order-cases.ts` (unit, and a whole turn in `tests/scenario/`): each order's
  refusals and outcomes; a hero of another crown who is not the king hears Consecrate's king line, and Broker's creed
  line; a Call to Arms is refused; a sworn hero's bond
  (`…a-sworn-heros-bond-refuses-his-order-before-its-resolver-runs`, staged) refuses his order with a line.
- `tests/unit/the-sides-of-a-battle-between-heroes-in-the-lines-no-matrix-game-reaches.test.ts`: the doubling, with
  staged dice, after the discoveries' share; `…the-sides-and-the-defenders-of-a-battle-against-a-province-…`: the
  other battle factors at both battles.
- `tests/unit/a-hero-serving-a-good-realm-counts-his-tactical-one-level-higher.test.ts` and
  `…the-level-a-heros-skill-counts-at-and-his-items-each-name-once`: Good's alignment skill through `effStat` and the
  report's breakdown (R-260), and the levels a rule adds within the ceilings (R-261).
- `tests/static/the-rule-registry-fails-to-compile-when-an-effect-and-its-content-row-part.test.ts`: a row with no
  entry, and an entry with no row, fail to compile.
- `tests/static/each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says.test.ts`: each number
  of each row in each place its row names; the ladder's rungs in the books' order, and its numbers in the rulebook.
- `tests/unit/the-combat-item-and-guardian-lines-no-matrix-game-reaches-keep-their-values.test.ts`: a plea's odds by
  the foe's alignment (75/50/20), and the Evil and Undead's laughter.
- `tests/static/the-code-the-alignment-abilities-registry-has-taken-names-no-alignment.test.ts`, with the ratchet's
  `alignmentChecksInEngine`: the functions taken name no alignment, and the engine's names of an alignment outside
  `src/engine/rules/` only fall. None is left (P1-19bb9): any such name, a race's `'Undead'` among them, fails
  the ratchet.
- `tests/unit/the-marks-on-a-province-each-read-laid-lifted-and-faded.test.ts`: each mark read, laid and lifted
  through the turn's own callers (with the cases its header names, each read, lay, lift and fade).
- `tests/unit/the-wonders-each-by-its-row-and-the-realm-it-serves.test.ts`: each Wonder's slug and alignment, one row
  for each Grand Design's text; `theWonderServesTheRealm` answers as `gdActive` by the row's alignment.

## How to add an ability

1. **Its row**, in the content file: its slug, its alignment, how it is used, and each number with how and where the
   books write it. Write the books' words first (the words test reads them).
2. **Its effect** at a stage, in the stage's file under `src/engine/rules/alignment-abilities/`, reading its numbers
   from its row; **its entry** in the registry, and its slug in the stage's order.
3. **A new stage**: its signature goes into `TheStagesOfEachHookPoint` (under today's hook points: `turnStart`,
   `orderOutcome`, `fate`, `turnEnd`, …), its runner into the registry, and the resolver asks the runner. A stage no
   live rule uses isn't declared.
4. **Its test**: a unit case of the effect and the runner, and the function it takes listed in the static test above.
5. **Its entry in the bots' table** (above), of its kind (a gap, "not valued yet", until a row gives the bots their
   judgement of it).
