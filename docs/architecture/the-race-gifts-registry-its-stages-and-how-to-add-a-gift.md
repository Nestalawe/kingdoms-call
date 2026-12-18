# The race gifts' registry: its stages, and how to add a gift

The rule registry is described in [the rule registry and the one source for shared rules](the-rule-registry-and-the-one-source-for-shared-rules.md).
This file is its part for the race gifts (B-06, T7, the races' family: B-06ae and B-06af; the bots' reads, B-06ah). The family is modelled on
[the alignment abilities'](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md): a gift belongs to
a realm of its race, as an ability belongs to a realm of its alignment.

## What a race gift is

A **race gift** is a rule a realm's own people bring it: the elves' Woodland Mastery, the dwarves' Bulwark. It is one
row in `src/content/the-race-gifts-their-keys-races-and-numbers.ts` and one entry in
`src/engine/rules/the-registry-of-the-race-gifts.ts`, keyed by the same slug (`'woodland-mastery'`). Its effects are in
`src/engine/rules/race-gifts/`, a file per group of stages.

- **A row** gives the gift's name as the books write it, its race (one of `KC_HUMANOID_RACES`), and what the turn reads
  for it: the factor a company of its race fights at (`theStrength`), the ground (`theGround`) or the side
  (`theSide`) it fights on to be given it; the factor a hero learns at (`theLearning`) or a company drills at
  (`theDrill`); a hero's hit points at the start and the shift of his hardening's bands; a fallen company's chance to
  flee home by the ground (`theFlightHome`).
- **The registry** ends `satisfies Record<RaceGiftSlug, RaceGiftEntry>`, both ways: a row with no entry, or an entry with
  no row, fails to compile. Its stages are the hook points' own (`TheStagesOfEachHookPoint`); its orders are
  `THE_ORDER_OF_EACH_STAGE_OF_THE_RACE_GIFTS`.
- **A runner is handed the race of the realm the rule reads** (the company's realm, the winner's, the hero's) and asks,
  in the stage's order, the effects of the gifts that race holds. Each effect checks the rest: its company's, its
  hero's or its province's race, its ground, its side. No effect draws a die, and none changes what it is handed.

## The gifts in play

One list in the content file, `THE_RACE_GIFTS_IN_PLAY`, names the gifts in play, and the registry's one filter
(`theGiftsOfTheStageARaceHolds`) lets a runner ask only those: a gift not named there acts nowhere, for any race. Today
it names Raiders' Muster alone ([R-431](../rulings/R-431-the-races-own-abilities-are-set-aside-until-the-new-racial-abilities.md):
the races' own abilities are set aside until the new racial abilities). The other eight keep their rows and effects,
and the tables below say what each does when it is in play.

- **To put a gift back in play:** name its slug in the list, and its words go back into both rulebooks and the join
  screen's race box ([a rule written twice](../traps.md#a-rule-written-twice-must-change-twice)).
- **A reader of a row past the registry asks the list too:** `isAHeroAQuickLearnerByHisRaceAndHisRealms` (the order
  form's practice note, which may not import `src/engine/rules/`).
- **A gift set aside is named to the realm it leaves:** `theNameOfTheGiftSetAsideThatWouldSetAHerosHitPoints` (the
  save's upgrade notes a hero whose maximum HP fell; the turn's end tells his realm) and
  `theNameOfTheGiftSetAsideThatWouldSuitAHeroInMithril` (the turn's start tells a realm whose hero's suit its sweep
  withdraws).
- **Homeward Song** (a discovery) gives a fallen company of its row's race its chance alone while no gift gives one;
  with Homeward Flight in play it adds to the gift's.

## The stages written so far

**The battles** (B-06ae, `race-gifts/the-race-gifts-in-a-battle.ts`):

| Stage | Its gifts | Where it is asked, and what it gives |
|---|---|---|
| `strength`: **a race's gift strengthens a company of its realm** | Woodland Mastery (an Elven company in forest or jungle), the Bulwark (a Dwarven company defending) | `armStr`, after the ground and before the Standing Stones: a step for each gift, in the stage's order, each its own `Math.round(str × 1.5)` and its own reason on the ladder |
| `fate`: **a race's gift flags a province its realm wins a battle in** | Raiders' Muster (an Orcish province) | both battles, on the win: against a province's defenders the attacker's realm, between heroes the winner's. The turn's end musters the Goblin Horde (the Orc Garrison's unit ability) |
| `fate`: **a race's gift gives a company the spoils of a battle won attacking** | the War-spoils (an Orcish company) | `markOrcAttackWin`, which stamps the company with the turn (nothing for a realm whose race holds none, nor a phantom); Early Winter, whose half wage reads the stamp (the economy's row halves it) |

Home of the Wild, Woodland Mastery's Druidic cousin, is an alignment ability, a whole-force factor ([R-352](../rulings/R-352-home-of-the-wild-lifts-every-company-of-a-druidic-realm-in-forest-and-jungle.md)).

**The heroes and the companies** (B-06af, `race-gifts/the-race-gifts-on-heroes-and-companies.ts`):

| Stage | Its gifts | Where it is asked, and what it gives |
|---|---|---|
| `experience`: **a race's gift quickens a hero's learning** | Quick learners (a Human hero, ×1.5) | `trySkillGain`, on the chance a skill rises by experience; `resolvePracticeSkillOrder`, whether he practises at the quick learners' share (`theShareAQuickLearnerPractisesAt` reads the row's factor) |
| `experience`: **a race's gift quickens a company's drill** | Drillmasters (a Human company, ×2) | `humanXPMult`: a commander's drill, the garrison's drill, a rise after a battle |
| `aHerosStanding`: **a race's gift sets a hero's hit points** | Iron constitution (an Orcish hero: 18 at the start, each band 5 higher) | `hpStartOf`, `hpGainBand` and `maxHpIsOrc`; a hero of any other starts at 15 |
| `aHerosStanding`: **a race's gift suits a hero of its realm in mithril** | Mithril Armour (a Dwarven hero) | `mithrilQualifies` (the world's making's end and each turn's start), and the grant on a hire and on the Broker's hire |
| `fate`: **a race's gift gives a fallen company its chance to flee home** | Homeward Flight (an Elven company: 30 in desert or mountain, 60 in forest or jungle, 45 elsewhere) | `recordBattleGraves`, before the realm's discoveries add theirs; the die is drawn only for a company the gift reaches, not raised for the turn, not of the Wild Hunt and not fled already |

## The bots' worth of a race's gift

The rule says what, the bot says how much, as for
[the bots' worth of gold](the-economys-registry-its-stages-and-how-to-add-a-rule-of-the-economy.md#the-bots-worth-of-gold)
and [of an alignment ability](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md#the-bots-worth-of-an-alignment-ability)
(B-06ah). The bots name no race: they ask the rows and content's race constants.

- **What the rules say:** a company's strength in the bots' estimates
  (`theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt`) asks the kin rule
  (`theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt`), the ground's figure and the steps of the strength stage's runner
  for the owner's race, each rounded as `armStr` rounds it. Their tuning
  (`botTuning`) asks the runners whether a company of the realm's race defends at a gift's factor on any ground (the
  Bulwark) or the realm takes the spoils of a battle won attacking (the War-spoils): one overlay at most. A province of
  no race reads as `THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS`, and the wild's race is asked of
  `isTheRaceTheWildsOrOneOfItsSubRaces` and `isTheRaceOneOfTheWildsSubRaces` (a recruit's grudge, a sea's kind, a
  scout's target); a poor sea is one of content's poor seas' race tags.
- **What the bot says:** the `raceGift` kind of the first version's weights: what such a realm adds to (or takes off)
  its king's and its heroes' attack margins, and the share of the income its wages may take more.

## The tests

- `tests/unit/the-race-gifts-each-a-row-of-content-and-the-battles-ask-their-runner.test.ts`: the list of the gifts
  in play; each effect set aside called directly, and its runner giving nothing, over every pair of races, ground and
  side; `armStr`'s figure for a company of a gift set aside; `markOrcAttackWin` stamping none.
- `tests/unit/battles-between-heroes.test.ts`: Raiders' Muster's flag between heroes, a property with two fixed
  examples whose winner is known.
- `tests/unit/the-race-gifts-on-heroes-and-companies-each-a-row-of-content-and-the-engine-asks-their-runner.test.ts`:
  each effect called directly and its runner giving nothing, over every pair of races and ground; `humanXPMult`, the
  hit points and `mithrilQualifies`; `recordBattleGraves` drawing no die; the gift set aside named. No suit on a hire
  or on the Broker's: `tests/unit/recruit-hire-and-realm-works-orders-called-directly.test.ts`.
- The two registry tests (each effect once in its stage's order, each row's race a humanoid one; a row with no entry,
  and an entry with no row, fail to compile), and `tests/static/the-code-the-race-rows-have-taken-names-no-race.test.ts`
  with the ratchet's `raceChecksInEngine`.
- `tests/unit/the-bots-races-ask-the-race-constants-the-gifts-rows-and-the-kin-rule-and-weigh-them-as-race-gifts.test.ts`:
  the bots' reads of the gifts, the kin rule and the race constants, against the bot's old figures.

## How to add a gift

1. **Its row**, in the content file: its slug, its name, its race and what the turn reads for it; and its slug in
   `THE_RACE_GIFTS_IN_PLAY`, or it acts nowhere.
2. **Its effect** at a stage, in the stage's file under `src/engine/rules/race-gifts/`, reading its row; **its entry** in
   the registry, and its slug in the stage's order.
3. **A new stage**: its signature goes into `TheStagesOfEachHookPoint`, its runner into the registry, and the rule's
   caller asks the runner.
4. **Its test**: a unit case of the effect and the runner, and each function it takes listed in the static test above.
