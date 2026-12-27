// The rule registry of a realm's alignment's abilities (the alignment abilities' family). An
// ability is one row in src/content/ (its alignment, how it is used and the numbers the books state for it:
// alignment-abilities-their-keys-names-numbers-and-words.ts) and one entry here, keyed by the same slug, naming its
// effect at each stage of a hook point. The hook points and their stages are the content effects' (one union, in
// the-registry-of-content-effects.ts); each stage's order is THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES. A
// runner is handed the alignment the rule reads (the realm's today) and asks, in the stage's order, the effects of the
// abilities that alignment holds. No effect draws a die: one that needs a roll returns its chance, and the resolver
// draws the roll. How to add one: docs/architecture/the-alignment-abilities-registry-its-stages-and-how-to-
// add-an-ability.md.
import {
  ALIGNMENT_ABILITIES,
  type AVow,
  THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS,
  THE_ALIGNMENT_ORDERS,
  type AlignmentAbilitySlug,
  type AnAlignmentAbility,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { Quality } from '../../content/kingdoms-call-data.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import {
  A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX,
  A_REALMS_ALIGNMENT_CUTS_THE_WAGE_OF_A_COMPANY_ON_ITS_OWN_GROUND,
  A_REALMS_CONSECRATED_GROUND_RAISES_A_PROVINCES_TAX,
} from './alignment-abilities/a-realms-alignment-at-the-turns-end.ts';
import {
  A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL,
  A_REALMS_ALIGNMENT_STRENGTHENS_A_COMPANY_ITS_COMMANDER_LEADS,
} from './alignment-abilities/a-sides-zeal-and-fervour-in-a-battle.ts';
import {
  A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_ALLYS_GROUND,
  A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_OWN_GROUND,
  A_REALMS_ALIGNMENT_STRENGTHENS_ITS_HOST_IN_A_JUST_WAR,
  A_REALMS_ALIGNMENT_SMITES_ITS_FOE,
  A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE,
  A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_CONSECRATED_GROUND,
  A_SWORN_COMMANDERS_VOW_STRENGTHENS_HIS_HOST_ATTACKING_OUTSIDE_HIS_REALMS_LAND,
} from './alignment-abilities/the-other-battle-factors-of-a-realms-alignment.ts';
import {
  A_REALMS_ALIGNMENT_LIFTS_A_HIRED_BANDS_QUALITY,
  A_REALMS_ALIGNMENT_MARKS_A_BAND_IT_HIRES,
  A_REALMS_ALIGNMENT_DRAWS_THE_MERCENARY_BANDS_TO_ITS_CAPITAL,
  A_REALMS_ALIGNMENT_SETS_THE_SHARE_OF_A_MERCENARY_BANDS_PRICE_IT_PAYS,
  A_REALMS_ALIGNMENT_MUSTERS_A_RECRUIT_AT_A_GRADE,
} from './alignment-abilities/the-prices-and-the-scholars-of-a-realms-alignment.ts';
import {
  A_REALMS_ALIGNMENT_CLAIMS_GOLD_FOR_EACH_FOE_DESTROYED,
  A_REALMS_ALIGNMENT_LAYS_TERROR_AFTER_ITS_VICTORY,
  A_REALMS_ALIGNMENT_TURNS_THE_BEATEN_DESERTERS_MERCENARY,
  A_REALMS_ALIGNMENT_TAKES_THE_FOE_ITS_HERO_STRIKES_DOWN_CAPTIVE,
  A_REALMS_ALIGNMENT_MULTIPLIES_A_RESTS_WHOLE_HEAL,
  A_REALMS_ALIGNMENT_RAISES_ITS_FALLEN_ON_HOLY_GROUND,
} from './alignment-abilities/the-fallen-the-rest-the-harvest-and-the-conquests-of-a-realms-alignment.ts';
import {
  A_HEROS_OWN_ALIGNMENT_MAKES_HIM_UNDEAD,
  A_REALMS_ALIGNMENT_LAYS_THE_DEAD_OF_ITS_HOLY_GROUND_TO_REST,
} from './alignment-abilities/the-graves-and-the-undead-of-a-realms-alignment.ts';
import {
  A_REALMS_ALIGNMENT_MULTIPLIES_THE_CHANCE_A_HEROS_SKILL_RISES,
  A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT,
  THE_NAME_A_SKILL_BREAKDOWN_GIVES_THE_LEVELS_EACH_ABILITY_ADDS,
} from './alignment-abilities/a-heros-skill-as-his-realms-alignment-raises-it.ts';
import {
  A_REALMS_ALIGNMENT_FILLS_ITS_HERO_WITH_HOLY_WRATH_AGAINST_HIS_FOE,
  THE_CHANCE_MORE_A_REALMS_ALIGNMENT_GIVES_ITS_HERO_TO_CATCH_HIS_QUARRY,
} from './alignment-abilities/the-hounds-of-god-and-holy-wrath-a-crusading-divine-realms-heroes-against-its-foes.ts';
import { WHO_MAY_GIVE_AN_ALIGNMENT_ORDER } from './alignment-abilities/who-may-give-an-alignment-order.ts';
import { A_REALMS_ALIGNMENT_LENGTHENS_A_DEFENDS_RIDE_OUT } from './alignment-abilities/the-ride-out-of-a-realms-host-on-defend.ts';
import { A_REALMS_ALIGNMENT_GIVES_ITS_VICTOR_HIS_CHOICE_AFTER_A_BATTLE } from './alignment-abilities/the-victors-choice-after-a-battle-won.ts';
import { A_REALMS_ALIGNMENT_CARRIES_A_HERO_STRUCK_DOWN_OFF_THE_FIELD } from './alignment-abilities/fellowship-of-the-table-a-hero-struck-down-carried-off-the-field.ts';
import {
  A_SWORN_HEROS_BOND_CUTS_THE_GOLD_HE_WINS_FROM_A_LAIR,
  A_SWORN_HEROS_BOND_FORBIDS_HIM_SPELLS_IN_A_FIGHT,
  A_SWORN_HEROS_BOND_FORBIDS_AN_ORDER,
} from './alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-give.ts';
import { A_SWORN_HEROS_VOW_TENDS_HIS_PROVINCE_AT_THE_TURNS_END } from './alignment-abilities/a-sworn-heros-vow-tends-his-province-at-the-turns-end.ts';
import {
  A_REALMS_ALIGNMENT_KEEPS_ITS_UNPAID_HEROES_FROM_DESERTING,
  A_REALMS_ALIGNMENT_SHIELDS_ITS_HEROES_FROM_CHARM,
} from './alignment-abilities/loyal-hearts-a-good-realms-heroes-cant-be-charmed-and-never-desert-unpaid.ts';
import type {
  AHeroAsTheChecksOfAnAlignmentOrderReadHim,
  AnOrderAsASwornHerosBondReadsIt,
  TheCheckAnAlignmentOrderRefusesAHeroOn,
  AFoeAsARealmsAlignmentWeighsIt,
  ASideAsItsRealmsAlignmentStrengthensItsWholeForce,
  AQuarryAsARealmsAlignmentWeighsHim,
  ABattlesFieldAsARealmsAlignmentWeighsItsDead,
  AFoeInAPersonalCombatAsARealmsAlignmentWeighsHim,
  TheHolyWrathAHeroBearsAgainstHisFoe,
  ARecruitAsARealmsAlignmentWeighsIt,
  AHerosSkillAsARealmsAlignmentWeighsIt,
  ACompanysWageOnItsRealmsOwnGround,
  ACompanysWageThisTurnAndTheHalfGoldsCarried,
  ACompanyItsCommanderLeads,
  HookPointName,
  TheIncomeARealmsAlignmentAddsTo,
  TheSituationAHerosSkillIsReadIn,
  TheStagesOfEachHookPoint,
  TheTendingASwornHerosVowGivesHisProvince,
  TheTaxOfAProvinceOnConsecratedGround,
  TheReturnARealmsAlignmentGivesItsFallen,
  AVictoryAsTheVictorsChoiceWeighsIt,
  AHeroStruckDownAsHisRealmsAlignmentWeighsHim,
  AHeroCarriedOffTheField,
  ARestAsARealmsAlignmentWeighsIt,
  TheVictorsChoiceAfterABattle,
  WhatABloodHarvestClaimsForEachFoe,
} from './the-registry-of-content-effects.ts';

/** An entry: the ability's effect at each stage it acts in. */
export type AlignmentAbilityEntry = { readonly [H in HookPointName]?: Partial<TheStagesOfEachHookPoint[H]> };

/** One entry for each content row, and no other (a row with no entry fails to compile, TS1360; an entry with no row,
 *  TS2353). */
export const THE_REGISTRY_OF_ALIGNMENT_ABILITIES = {
  'neutral-trade': {
    turnEnd: { "a realm's alignment adds to its tax": A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX['neutral-trade'] },
  },
  'consecrated-ground-tax': {
    turnEnd: {
      "a realm's consecrated ground raises a province's tax":
        A_REALMS_CONSECRATED_GROUND_RAISES_A_PROVINCES_TAX['consecrated-ground-tax'],
    },
  },
  'blessed-levies': {
    orderOutcome: {
      "a realm's alignment musters a recruit at a grade":
        A_REALMS_ALIGNMENT_MUSTERS_A_RECRUIT_AT_A_GRADE['blessed-levies'],
    },
  },
  'holy-defence': {
    strength: {
      "a realm's alignment strengthens its defence of its consecrated ground":
        A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_CONSECRATED_GROUND['holy-defence'],
    },
  },
  'smite-the-unholy': {
    strength: { "a realm's alignment smites its foe": A_REALMS_ALIGNMENT_SMITES_ITS_FOE['smite-the-unholy'] },
  },
  // a crusade's factor (R-285): in Smite's stage, so the runner counts the better of the two
  'a-divine-realms-hosts-on-crusade': {
    strength: {
      "a realm's alignment smites its foe": A_REALMS_ALIGNMENT_SMITES_ITS_FOE['a-divine-realms-hosts-on-crusade'],
    },
  },
  'hounds-of-god': {
    aHerosStanding: {
      "a realm's alignment gives its hero more chance to catch his quarry":
        THE_CHANCE_MORE_A_REALMS_ALIGNMENT_GIVES_ITS_HERO_TO_CATCH_HIS_QUARRY['hounds-of-god'],
    },
  },
  'the-last-rites': {
    fate: {
      "a realm's alignment lays the dead of its holy ground to rest":
        A_REALMS_ALIGNMENT_LAYS_THE_DEAD_OF_ITS_HOLY_GROUND_TO_REST['the-last-rites'],
    },
  },
  'holy-wrath': {
    aHerosStanding: {
      "a realm's alignment fills its hero with holy wrath against his foe":
        A_REALMS_ALIGNMENT_FILLS_ITS_HERO_WITH_HOLY_WRATH_AGAINST_HIS_FOE['holy-wrath'],
    },
  },
  'zeal-of-a-divine-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-a-divine-realm'],
    },
  },
  'zeal-of-a-good-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-a-good-realm'],
    },
  },
  'zeal-of-a-druidic-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-a-druidic-realm'],
    },
  },
  'zeal-of-a-neutral-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-a-neutral-realm'],
    },
  },
  'zeal-of-a-pagan-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-a-pagan-realm'],
    },
  },
  'zeal-of-an-evil-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-an-evil-realm'],
    },
  },
  'zeal-of-an-undead-realm': {
    strength: {
      "a realm's alignment gives a side its chance of zeal":
        A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL['zeal-of-an-undead-realm'],
    },
  },
  'savage-fury': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['savage-fury'],
    },
  },
  'dominion-of-the-pits': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['dominion-of-the-pits'],
    },
  },
  // R-315: read from its row in src/engine/rules-on-plain-values/, which Early Winter and the realm's report ask (no
  // stage)
  'tribute-of-fear': {},
  // Read from its row in src/engine/rules-on-plain-values/, which the capture of consecrated ground asks (no
  // stage)
  'casting-down-the-altars': {},
  // R-304: read from its row in src/engine/rules-on-plain-values/, which the engine's beast command and the player
  // portal ask (no stage)
  'the-beast-masters-of-an-evil-realm': {},
  // R-355: read from its row in src/engine/rules-on-plain-values/, which the battle, the player portal and the bots'
  // estimate ask (no stage)
  'beast-mastery': {},
  'the-dead-fear-nothing': {
    strength: {
      "a realm's alignment strengthens a company its commander leads":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_COMPANY_ITS_COMMANDER_LEADS['the-dead-fear-nothing'],
    },
  },
  // Read from its row in src/engine/rules-on-plain-values/, which Early Winter and the realm's report ask
  // (no stage)
  'grave-goods': {},
  // R-342, R-343: read from its row in src/engine/rules-on-plain-values/, which the hero's death and both
  // parts of the new turn ask (no stage)
  lichdom: {},
  // R-344 to R-348: read from its row in src/engine/rules-on-plain-values/, which the hero's death, the
  // new turn and Resurrect ask (no stage)
  'the-soul-is-taken': {},
  // batch C item 8 (R-489): read from its row in src/engine/rules-on-plain-values/, which Resurrect, the bots' raising
  // and the realm's report ask (no stage)
  'the-fallen-rise-undead': {},
  // R-349: read from its row in src/engine/rules-on-plain-values/, which the capture asks (no stage)
  desecrate: {},
  'shield-of-the-realm': {
    strength: {
      "a realm's alignment strengthens its defence of its own ground":
        A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_OWN_GROUND['shield-of-the-realm'],
    },
    turnEnd: {
      "a realm's alignment cuts the wage of a company on its own ground":
        A_REALMS_ALIGNMENT_CUTS_THE_WAGE_OF_A_COMPANY_ON_ITS_OWN_GROUND['shield-of-the-realm'],
    },
    movementCost: {
      "a realm's alignment lengthens a Defend's ride-out":
        A_REALMS_ALIGNMENT_LENGTHENS_A_DEFENDS_RIDE_OUT['shield-of-the-realm'],
    },
  },
  'the-victors-choice': {
    fate: {
      "a realm's alignment gives its victor his choice after a battle":
        A_REALMS_ALIGNMENT_GIVES_ITS_VICTOR_HIS_CHOICE_AFTER_A_BATTLE['the-victors-choice'],
    },
  },
  'good-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['good-alignment-skill'],
    },
  },
  'divine-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['divine-alignment-skill'],
    },
  },
  'undead-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['undead-alignment-skill'],
    },
  },
  'druidic-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['druidic-alignment-skill'],
    },
  },
  'pagan-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['pagan-alignment-skill'],
    },
  },
  'neutral-alignment-skill': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['neutral-alignment-skill'],
    },
  },
  // Guilds (R-399): Spy and Thief a level higher, and their rises twice as likely
  guilds: {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT.guilds,
      "a realm's alignment multiplies the chance a hero's skill rises":
        A_REALMS_ALIGNMENT_MULTIPLIES_THE_CHANCE_A_HEROS_SKILL_RISES.guilds,
    },
  },
  // R-387, R-388: read from its row in src/engine/rules-on-plain-values/ (the kin rule's file), which both
  // battles, the Druid check, the player portal's army card and the bots' estimate ask (no stage)
  'open-ranks': {},
  // Beast-friend (R-357): asked on plain values by the beast command (theMostBeastsALeaderLeads), at no stage
  'beast-friend': {},
  // The Wood Provides (R-358): asked on plain values by the wages (doesTheWoodProvideForACompany), at no stage
  'the-wood-provides': {},
  // Healers' fees: asked on plain values by Early Winter (theHealersFeeAHeroEarns), at no stage
  'healers-fees': {},
  // Green healing (R-360): asked on plain values after the phases (theHpGreenHealingGivesAHero), at no stage
  'green-healing': {},
  // the Rite of Awakening (R-366 to R-369): asked on plain values by Perform Rite, Early Winter, the report
  // and the bots (the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts), at no stage
  'the-rite-of-awakening': {},
  // the Rite of Supplanting (R-371): asked on plain values by Perform Rite and the bots, at no stage
  'the-rite-of-supplanting': {},
  // the Rite of the Ley (R-380, R-381): asked on plain values by Perform Rite, the report and the bots, at
  // no stage
  'the-rite-of-the-ley': {},
  // the ancestors' watch: the realm's view asks it of the world (src/engine/sight/), at no stage
  'the-ancestors-watch': {},
  // the standing dead (R-341): asked on plain values by the crumbling after the phases, at no stage
  'the-standing-dead': {},
  // the barrow dead (R-336, R-337): asked on plain values at the new turn's graves step, at no stage
  'the-barrow-dead': {},
  'barrows-strengthen-the-necromancers': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['barrows-strengthen-the-necromancers'],
    },
  },
  'fellowship-of-the-table': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['fellowship-of-the-table'],
    },
    fate: {
      "a realm's alignment carries a hero struck down off the field":
        A_REALMS_ALIGNMENT_CARRIES_A_HERO_STRUCK_DOWN_OFF_THE_FIELD['fellowship-of-the-table'],
    },
    orderOutcome: {
      "a realm's alignment multiplies a rest's whole heal":
        A_REALMS_ALIGNMENT_MULTIPLIES_A_RESTS_WHOLE_HEAL['fellowship-of-the-table'],
    },
  },
  'home-of-the-wild': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['home-of-the-wild'],
    },
  },
  'the-beasts-are-yours': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['the-beasts-are-yours'],
    },
  },
  // Favour of the Old Gods (R-372, R-373): both battles, among each side's whole-force factors
  'favour-of-the-old-gods': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['favour-of-the-old-gods'],
    },
  },
  // Ground of the Old Gods (R-374): both battles, among each side's whole-force factors, in Favour's place
  'ground-of-the-old-gods': {
    strength: {
      "a realm's alignment strengthens a side's whole force":
        A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE['ground-of-the-old-gods'],
    },
  },
  // The League hires best: the Recruit Armies hire and the report's price
  'the-league-hires-best': {
    orderOutcome: {
      "a realm's alignment sets the share of a mercenary band's price it pays":
        A_REALMS_ALIGNMENT_SETS_THE_SHARE_OF_A_MERCENARY_BANDS_PRICE_IT_PAYS['the-league-hires-best'],
      "a realm's alignment lifts a hired band's quality":
        A_REALMS_ALIGNMENT_LIFTS_A_HIRED_BANDS_QUALITY['the-league-hires-best'],
    },
  },
  // The bands come to the League (R-390): the mercenaries' move at the turn's end (7f)
  'the-bands-come-to-the-league': {
    turnStart: {
      "a realm's alignment draws the mercenary bands to its capital":
        A_REALMS_ALIGNMENT_DRAWS_THE_MERCENARY_BANDS_TO_ITS_CAPITAL['the-bands-come-to-the-league'],
    },
  },
  // Deserters turn mercenary (R-386): the beaten side's fates in both battles
  'deserters-turn-mercenary': {
    fate: {
      "a realm's alignment turns the beaten deserters mercenary":
        A_REALMS_ALIGNMENT_TURNS_THE_BEATEN_DESERTERS_MERCENARY['deserters-turn-mercenary'],
    },
  },
  // Condottieri (R-393): the hire marks the band; both battles read the mark alone, with its numbers from
  // its row in src/engine/rules-on-plain-values/ (no stage: whatever realm leads the company later)
  condottieri: {
    orderOutcome: {
      "a realm's alignment marks a band it hires": A_REALMS_ALIGNMENT_MARKS_A_BAND_IT_HIRES.condottieri,
    },
  },
  'divine-grace': {
    turnStart: {
      "a realm's alignment raises its fallen on holy ground":
        A_REALMS_ALIGNMENT_RAISES_ITS_FALLEN_ON_HOLY_GROUND['divine-grace'],
    },
  },
  'a-pagan-victors-blood-harvest': {
    fate: {
      "a realm's alignment claims gold for each foe destroyed":
        A_REALMS_ALIGNMENT_CLAIMS_GOLD_FOR_EACH_FOE_DESTROYED['a-pagan-victors-blood-harvest'],
    },
  },
  terror: {
    fate: {
      "a realm's alignment lays terror after its victory": A_REALMS_ALIGNMENT_LAYS_TERROR_AFTER_ITS_VICTORY.terror,
    },
  },
  // read in src/engine/rules-on-plain-values/, which the player portal shares (war without warning, the risen
  // dead's hand-over), so these three have no effect here
  'war-without-warning-of-an-evil-realm': {},
  'war-without-warning-of-an-undead-realm': {},
  'the-risen-dead-follow-only-the-undead': {},
  'an-undead-hero-is-undead-in-personal-combat': {
    aHerosStanding: {
      "a hero's own alignment makes him undead":
        A_HEROS_OWN_ALIGNMENT_MAKES_HIM_UNDEAD['an-undead-hero-is-undead-in-personal-combat'],
    },
  },
  // the world: read in src/engine/rules-on-plain-values/ (world creation asks them at no stage of a turn,
  // and the player portal shares the last two: the join form), so these twelve have no effect here
  'a-divine-king-starts-with-white-magic': {},
  'a-druidic-king-starts-with-druid': {},
  'an-evil-king-starts-with-druid': {},
  'a-pagan-king-starts-with-explorer': {},
  'an-undead-king-starts-with-necromancy': {},
  'an-undead-king-starts-with-a-skeletal-company': {},
  'a-pagan-capital-opens-beside-the-ritual-stones': {},
  'a-druidic-capital-opens-beside-creatures': {},
  'a-druidic-home-is-forest-or-jungle': {},
  'an-evil-capital-opens-beside-monsters': {},
  'a-druidic-wanderer-knows-the-druids-craft': {},
  'one-divine-realm-a-game': {},
  'one-undead-realm-a-game': {},
  // the six alignment orders: who may give each; what each does is its resolver's, in
  // src/engine/orders/alignment/
  consecrate: {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER.consecrate },
  },
  broker: {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER.broker },
  },
  // Embargo (R-391): the order's own resolver applies it; the turn's Early Winter and the Recruit Armies
  // order read the record it leaves
  embargo: {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER.embargo },
  },
  'perform-rite': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['perform-rite'] },
  },
  // and each vow's bond, asked of every order of a hero who holds one
  'swear-a-vow': {
    orderValidity: {
      'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['swear-a-vow'],
      "a sworn hero's bond forbids an order": A_SWORN_HEROS_BOND_FORBIDS_AN_ORDER['swear-a-vow'],
    },
  },
  // Lend the King's Arm: who may give it, as each order's; the lend itself is its resolver's, and the skill it
  // leaves each hero the skill reader's (src/engine/rules-on-plain-values/the-kings-arm-the-trained-level-a-hero-
  // counts-while-it-is-lent.ts)
  'lend-the-kings-arm': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['lend-the-kings-arm'] },
  },
  // Proclaim Crusade and End Crusade: who may give each, as each order's; the crusade itself is their resolvers'
  // and Early Winter's, its factor the row a-divine-realms-hosts-on-crusade's
  'proclaim-crusade': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['proclaim-crusade'] },
  },
  'end-crusade': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['end-crusade'] },
  },
  // Spread Dread: who may give it, as each order's; the stack itself is its resolver's (R-311)
  'spread-dread': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['spread-dread'] },
  },
  // Night Attack: who may give it, as each order's; the march is the Move's, the night the battle's (R-314)
  'night-attack': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['night-attack'] },
  },
  // Bind the Bones: who may give it, as each order's; the companies that rise are its resolver's (R-327)
  'bind-the-bones': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['bind-the-bones'] },
  },
  // Blight the Land: who may give it (any hero of the creed, R-338); its checks are its resolver's
  'blight-the-land': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['blight-the-land'] },
  },
  // Hidden Paths: who may give it, as each order's; the mark is its resolver's, the hiding the sight's
  'hidden-paths': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['hidden-paths'] },
  },
  // Grow the Wild: who may give it, as each order's; the ground, the Druid and the price its resolver's
  'grow-the-wild': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['grow-the-wild'] },
  },
  // Trade Pact: who may give it, as each order's; the land, its people and the price its resolver's
  'trade-pact': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['trade-pact'] },
  },
  // Ransom (R-401, R-402): a hero struck down by a Neutral realm's hero set to take captives, or the
  // commander beaten under one, is taken alive (heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts)
  ransom: {
    fate: {
      "a realm's alignment takes the foe its hero strikes down captive":
        A_REALMS_ALIGNMENT_TAKES_THE_FOE_ITS_HERO_STRIKES_DOWN_CAPTIVE.ransom,
    },
  },
  // Call the Mist: who may give it, as each order's; the mark is its resolver's, the mist the sight's
  'call-the-mist': {
    orderValidity: { 'who may give an alignment order': WHO_MAY_GIVE_AN_ALIGNMENT_ORDER['call-the-mist'] },
  },
  // the vows' boons and bonds, each its own row
  'the-vow-of-the-quest': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['the-vow-of-the-quest'],
    },
    orderOutcome: {
      "a sworn hero's bond cuts the gold he wins from a lair":
        A_SWORN_HEROS_BOND_CUTS_THE_GOLD_HE_WINS_FROM_A_LAIR['the-vow-of-the-quest'],
    },
  },
  'the-vow-of-the-banner': {
    strength: {
      "a sworn commander's vow strengthens his host attacking outside his realm's land":
        A_SWORN_COMMANDERS_VOW_STRENGTHENS_HIS_HOST_ATTACKING_OUTSIDE_HIS_REALMS_LAND['the-vow-of-the-banner'],
    },
  },
  'the-vow-of-the-champion': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['the-vow-of-the-champion'],
      "a sworn hero's bond forbids him spells in a fight":
        A_SWORN_HEROS_BOND_FORBIDS_HIM_SPELLS_IN_A_FIGHT['the-vow-of-the-champion'],
    },
  },
  'the-vow-of-mercy': {
    turnEnd: {
      "a sworn hero's vow tends his province at the turn's end":
        A_SWORN_HEROS_VOW_TENDS_HIS_PROVINCE_AT_THE_TURNS_END['the-vow-of-mercy'],
    },
  },
  'the-vow-of-the-lore': {
    aHerosStanding: {
      "a realm's alignment raises the level a hero's skill counts at":
        A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT['the-vow-of-the-lore'],
    },
  },
  'loyal-hearts': {
    aHerosStanding: {
      "a realm's alignment shields its heroes from Charm":
        A_REALMS_ALIGNMENT_SHIELDS_ITS_HEROES_FROM_CHARM['loyal-hearts'],
    },
    turnEnd: {
      "a realm's alignment keeps its unpaid heroes from deserting":
        A_REALMS_ALIGNMENT_KEEPS_ITS_UNPAID_HEROES_FROM_DESERTING['loyal-hearts'],
    },
  },
  // R-275: read from its row in src/engine/rules-on-plain-values/, which the player portal shares (no stage)
  'a-good-realm-allies-with-no-evil-or-undead-realm': {},
  // R-276: read from its row in src/engine/rules-on-plain-values/, which the view asks for each realm (no stage)
  'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy': {},
  // R-277: read from its row in src/engine/rules-on-plain-values/, which the Defend watch, the march's battle and the
  // bots ask (no stage)
  'a-good-realm-and-its-ally-defend-each-others-land': {},
  // R-278: read from its row in src/engine/rules-on-plain-values/, which Early Winter and the realm's report ask (no
  // stage)
  'a-good-realm-and-its-ally-exchange-gifts-of-friendship': {},
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': {
    strength: {
      "a realm's alignment strengthens its defence of its ally's ground":
        A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_ALLYS_GROUND[
          'a-good-realm-and-its-ally-fight-harder-defending-each-others-land'
        ],
    },
  },
  'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': {
    strength: {
      "a realm's alignment strengthens its host in a just war":
        A_REALMS_ALIGNMENT_STRENGTHENS_ITS_HOST_IN_A_JUST_WAR[
          'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it'
        ],
    },
  },
} satisfies Record<AlignmentAbilitySlug, AlignmentAbilityEntry>;

/** Each stage's order: the entries with an effect at the stage, each once; the runner asks them in this order. */
export const THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES = {
  strength: {
    "a realm's alignment gives a side its chance of zeal": [
      'zeal-of-a-divine-realm',
      'zeal-of-a-good-realm',
      'zeal-of-a-druidic-realm',
      'zeal-of-a-neutral-realm',
      'zeal-of-a-pagan-realm',
      'zeal-of-an-evil-realm',
      'zeal-of-an-undead-realm',
    ],
    // the skeletal companies' of a led host (R-325)
    "a realm's alignment strengthens a company its commander leads": ['the-dead-fear-nothing'],
    "a realm's alignment strengthens a side's whole force": [
      'savage-fury',
      'dominion-of-the-pits',
      'home-of-the-wild',
      'the-beasts-are-yours',
      'favour-of-the-old-gods',
      'ground-of-the-old-gods',
    ],
    "a realm's alignment strengthens its defence of its own ground": ['shield-of-the-realm'],
    "a realm's alignment strengthens its defence of its consecrated ground": ['holy-defence'],
    "a realm's alignment strengthens its defence of its ally's ground": [
      'a-good-realm-and-its-ally-fight-harder-defending-each-others-land',
    ],
    "a realm's alignment strengthens its host in a just war": [
      'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it',
    ],
    "a sworn commander's vow strengthens his host attacking outside his realm's land": ['the-vow-of-the-banner'],
    "a realm's alignment smites its foe": ['smite-the-unholy', 'a-divine-realms-hosts-on-crusade'],
  },
  fate: {
    "a realm's alignment claims gold for each foe destroyed": ['a-pagan-victors-blood-harvest'],
    "a realm's alignment lays terror after its victory": ['terror'],
    "a realm's alignment turns the beaten deserters mercenary": ['deserters-turn-mercenary'],
    "a realm's alignment gives its victor his choice after a battle": ['the-victors-choice'],
    "a realm's alignment carries a hero struck down off the field": ['fellowship-of-the-table'],
    "a realm's alignment takes the foe its hero strikes down captive": ['ransom'],
    "a realm's alignment lays the dead of its holy ground to rest": ['the-last-rites'],
  },
  turnStart: {
    "a realm's alignment raises its fallen on holy ground": ['divine-grace'],
    "a realm's alignment draws the mercenary bands to its capital": ['the-bands-come-to-the-league'],
  },
  movementCost: {
    "a realm's alignment lengthens a Defend's ride-out": ['shield-of-the-realm'],
  },
  orderValidity: {
    'who may give an alignment order': [
      'consecrate',
      'broker',
      'embargo',
      'trade-pact',
      'perform-rite',
      'swear-a-vow',
      'lend-the-kings-arm',
      'proclaim-crusade',
      'end-crusade',
      'spread-dread',
      'night-attack',
      'bind-the-bones',
      'blight-the-land',
      'hidden-paths',
      'grow-the-wild',
      'call-the-mist',
    ],
    "a sworn hero's bond forbids an order": ['swear-a-vow'],
  },
  orderOutcome: {
    "a realm's alignment sets the share of a mercenary band's price it pays": ['the-league-hires-best'],
    "a realm's alignment lifts a hired band's quality": ['the-league-hires-best'],
    "a realm's alignment marks a band it hires": ['condottieri'],
    "a realm's alignment musters a recruit at a grade": ['blessed-levies'],
    "a realm's alignment multiplies a rest's whole heal": ['fellowship-of-the-table'],
    "a sworn hero's bond cuts the gold he wins from a lair": ['the-vow-of-the-quest'],
  },
  turnEnd: {
    "a realm's alignment adds to its tax": ['neutral-trade'],
    "a realm's consecrated ground raises a province's tax": ['consecrated-ground-tax'],
    "a realm's alignment cuts the wage of a company on its own ground": ['shield-of-the-realm'],
    "a sworn hero's vow tends his province at the turn's end": ['the-vow-of-mercy'],
    "a realm's alignment keeps its unpaid heroes from deserting": ['loyal-hearts'],
  },
  aHerosStanding: {
    "a hero's own alignment makes him undead": ['an-undead-hero-is-undead-in-personal-combat'],
    "a realm's alignment raises the level a hero's skill counts at": [
      'good-alignment-skill',
      'divine-alignment-skill',
      'undead-alignment-skill',
      'druidic-alignment-skill',
      'pagan-alignment-skill',
      'neutral-alignment-skill',
      'guilds',
      'barrows-strengthen-the-necromancers',
      'fellowship-of-the-table',
      'the-vow-of-the-quest',
      'the-vow-of-the-champion',
      'the-vow-of-the-lore',
    ],
    "a realm's alignment multiplies the chance a hero's skill rises": ['guilds'],
    "a sworn hero's bond forbids him spells in a fight": ['the-vow-of-the-champion'],
    "a realm's alignment shields its heroes from Charm": ['loyal-hearts'],
    "a realm's alignment gives its hero more chance to catch his quarry": ['hounds-of-god'],
    "a realm's alignment fills its hero with holy wrath against his foe": ['holy-wrath'],
  },
} as const satisfies {
  readonly [H in HookPointName]?: {
    readonly [S in keyof TheStagesOfEachHookPoint[H]]?: readonly AlignmentAbilitySlug[];
  };
};

const ROWS: Readonly<Record<AlignmentAbilitySlug, AnAlignmentAbility>> = ALIGNMENT_ABILITIES;
const ENTRIES: Readonly<Record<AlignmentAbilitySlug, AlignmentAbilityEntry>> = THE_REGISTRY_OF_ALIGNMENT_ABILITIES;
const TURN_END = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.turnEnd;
const STRENGTH = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.strength;
const FATE = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.fate;
const ORDER_OUTCOME = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.orderOutcome;
const ORDER_VALIDITY = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.orderValidity;
const TURN_START = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.turnStart;
const A_HEROS_STANDING = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.aHerosStanding;
const MOVEMENT_COST = THE_ORDER_OF_EACH_STAGE_OF_THE_ALIGNMENT_ABILITIES.movementCost;

/** The abilities of a stage's order the alignment holds, in the order. */
const theAbilitiesOfTheStageAnAlignmentHolds = <TheSlug extends AlignmentAbilitySlug>(
  theAlignment: string | null | undefined,
  theOrder: readonly TheSlug[],
): readonly TheSlug[] => theOrder.filter((slug) => ROWS[slug].alignment === theAlignment);

/** The runner of "turnEnd: a realm's alignment adds to its tax" (neutralTradeGold, which Early Winter's collection and
 *  the report's forecast ask): the gold the abilities the alignment holds add to the provinces' income, added. */
export function whatARealmsAlignmentAddsToItsTax(
  theAlignment: string | null | undefined,
  facts: TheIncomeARealmsAlignmentAddsTo,
): number {
  const theStage = "a realm's alignment adds to its tax";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, TURN_END[theStage]).reduce(
    (theGold, slug) => theGold + (ENTRIES[slug].turnEnd?.[theStage]?.(facts) ?? 0),
    0,
  );
}

/** The runner of "turnEnd: a realm's consecrated ground raises a province's tax" (Early Winter's collection and the
 *  report's forecast, for a province the realm's consecration list holds): the province's tax after each effect of the
 *  stage, in its order, each handed the tax the one before gave. It is handed no alignment: the consecration list gates
 *  it. */
export function theTaxOfAProvinceOnConsecratedGround(facts: TheTaxOfAProvinceOnConsecratedGround): number {
  const theStage = "a realm's consecrated ground raises a province's tax";
  return TURN_END[theStage].reduce(
    (theTax, slug) => ENTRIES[slug].turnEnd?.[theStage]?.({ theTax }) ?? theTax,
    facts.theTax,
  );
}

/** The alignment a side of a battle fights under: its realm's, or for a realm of none (or none given) the one the
 *  content names, as both battles read it before (theAlignmentARealmReadsAs). */
export const theAlignmentASideFightsUnder = (theAlignment: string | null | undefined): string =>
  theAlignmentARealmReadsAs(theAlignment);

/** The runner of "strength: a realm's alignment gives a side its chance of zeal" (both battles, before the realm's
 *  fanaticism discoveries add theirs): the chance of the ability the side's alignment holds, or, for an alignment none
 *  holds, the chance of the one a realm of none reads as (Neutral's figure). */
export function theChanceOfZealARealmsAlignmentGivesASide(theAlignment: string | null | undefined): number {
  const theStage = "a realm's alignment gives a side its chance of zeal";
  const theChanceOf = (anAlignment: string): number | undefined => {
    const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(anAlignment, STRENGTH[theStage]);
    return slug === undefined ? undefined : ENTRIES[slug].strength?.[theStage]?.();
  };
  return (
    theChanceOf(theAlignmentASideFightsUnder(theAlignment)) ??
    theChanceOf(theAlignmentASideFightsUnder(THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS)) ??
    0
  );
}

/** A side's whole chance of zeal (both battles, before each side's roll): its creed's, and the share its realm's
 *  discoveries add, unless the row of its creed's zeal says they add none (R-213: an Undead realm's). Never below 0. */
export function theChanceOfZealOfASide(
  theAlignment: string | null | undefined,
  theShareItsDiscoveriesAdd: number,
): number {
  const theStage = "a realm's alignment gives a side its chance of zeal";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignmentASideFightsUnder(theAlignment), STRENGTH[theStage]);
  const row = slug === undefined ? undefined : ROWS[slug];
  const theDiscoveriesAddNone = row?.howItIsUsed === 'always on' && row.itsDiscoveriesAddNoZeal === true;
  return Math.max(
    0,
    theChanceOfZealARealmsAlignmentGivesASide(theAlignment) + (theDiscoveriesAddNone ? 0 : theShareItsDiscoveriesAdd),
  );
}

/** The factor zeal lifts a side's whole force by (both battles, after the zeal rolls): zeal's strength if the roll
 *  seized the side (the Divine row's, for every creed and a realm of none), else 1. */
export function theFactorZealLiftsASideBy(isItSeizedByZeal: boolean): number {
  return isItSeizedByZeal ? ALIGNMENT_ABILITIES['zeal-of-a-divine-realm'].theNumbers.theStrengthOfZeal.value : 1;
}

/** The factors of the abilities of a stage's order the alignment holds, each one's in the order; none for an
 *  alignment that holds none. */
const theFactorsOf = (
  theAbilities: readonly AlignmentAbilitySlug[],
  theFactorOf: (slug: AlignmentAbilitySlug) => number | null | undefined,
): number[] =>
  theAbilities.flatMap((slug) => {
    const f = theFactorOf(slug) ?? null;
    return f === null ? [] : [f];
  });

/** The runner of "strength: a realm's alignment strengthens a company its commander leads" (both battles' command
 *  stage, for each company of a host a king or hero leads; never a garrison with no leader, R-325): the factors of the
 *  abilities the side's realm's alignment holds, multiplied, or null for none (no step then). */
export function theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy(
  theAlignment: string | null | undefined,
  facts: ACompanyItsCommanderLeads,
): number | null {
  const theStage = "a realm's alignment strengthens a company its commander leads";
  const fs = theFactorsOf(
    theAbilitiesOfTheStageAnAlignmentHolds(theAlignmentASideFightsUnder(theAlignment), STRENGTH[theStage]),
    (slug) => ENTRIES[slug].strength?.[theStage]?.(facts),
  );
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** The runner of "strength: a realm's alignment strengthens its defence of its own ground" (both battles, for a
 *  province the defending realm owns, after the siegecraft): the factor the defenders' position is multiplied by, or
 *  null when the realm's alignment holds none (no line then). */
export function theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy(
  theAlignment: string | null | undefined,
): number | null {
  const theStage = "a realm's alignment strengthens its defence of its own ground";
  const fs = theFactorsOf(theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, STRENGTH[theStage]), (slug) =>
    ENTRIES[slug].strength?.[theStage]?.(),
  );
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** The runner of "strength: a realm's alignment strengthens its defence of its consecrated ground" (both battles, for a
 *  province the defending realm owns and its consecration list holds, after Shield of the Realm's, R-284): the
 *  factor the defenders' position is multiplied by, or null when the realm's alignment holds none (no line then). */
export function theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy(
  theAlignment: string | null | undefined,
): number | null {
  const theStage = "a realm's alignment strengthens its defence of its consecrated ground";
  const fs = theFactorsOf(theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, STRENGTH[theStage]), (slug) =>
    ENTRIES[slug].strength?.[theStage]?.(),
  );
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** The runner of "strength: a realm's alignment strengthens its defence of its ally's ground" (the battle between
 *  heroes, for a host defending a province of a realm allied with its own, against a realm at war with both, after
 *  Shield of the Realm's): the factors of the entries either realm's alignment holds, each once, multiplied, or null
 *  when neither holds one (no line then). */
export function theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy(
  theDefendersAlignment: string | null | undefined,
  theOwnersAlignment: string | null | undefined,
): number | null {
  const theStage = "a realm's alignment strengthens its defence of its ally's ground";
  const theAbilities = [
    ...new Set([
      ...theAbilitiesOfTheStageAnAlignmentHolds(theDefendersAlignment, STRENGTH[theStage]),
      ...theAbilitiesOfTheStageAnAlignmentHolds(theOwnersAlignment, STRENGTH[theStage]),
    ]),
  ];
  const fs = theFactorsOf(theAbilities, (slug) => ENTRIES[slug].strength?.[theStage]?.());
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** The runner of "strength: a realm's alignment strengthens its host in a just war" (both battles, for a side's host against a realm that declared war on its realm or
 *  on one of its allies, while that war lasts, among its whole-force factors; R-279): the factors of the entries its
 *  realm's alignment holds, multiplied, or null when it holds none (no line then). */
export function theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy(
  theAlignment: string | null | undefined,
): number | null {
  const theStage = "a realm's alignment strengthens its host in a just war";
  const fs = theFactorsOf(theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, STRENGTH[theStage]), (slug) =>
    ENTRIES[slug].strength?.[theStage]?.(),
  );
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** A side's smiting of its foe: the factor, and the ability whose factor it is (the battles' lines and ladder name it). */
export interface ASidesSmiting {
  readonly theFactor: number;
  readonly theAbility: AlignmentAbilitySlug;
}

/** The runner of "strength: a realm's alignment smites its foe" (both battles, each side among its whole-force
 *  factors): the best factor of the entries the side's realm's alignment holds against the foe, never a product,
 *  or null when none gives one (no line then). */
export function theFactorARealmsAlignmentSmitesItsFoeBy(
  theAlignment: string | null | undefined,
  facts: AFoeAsARealmsAlignmentWeighsIt,
): ASidesSmiting | null {
  const theStage = "a realm's alignment smites its foe";
  let theBest: ASidesSmiting | null = null;
  for (const slug of theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, STRENGTH[theStage])) {
    const theFactor = ENTRIES[slug].strength?.[theStage]?.(facts) ?? null;
    if (theFactor !== null && (theBest === null || theFactor > theBest.theFactor))
      theBest = { theFactor, theAbility: slug };
  }
  return theBest;
}

/** An ability that strengthens a side's whole force (its stage's order): the battles' ladders name each by its key. */
export type AnAbilityThatStrengthensASidesWholeForce =
  (typeof STRENGTH)["a realm's alignment strengthens a side's whole force"][number];

/** The runner of "strength: a realm's alignment strengthens a side's whole force" (both battles, each side among its
 *  whole-force factors, a garrison with no hero too; Savage Fury, R-313): each ability of the side's realm's
 *  alignment that gives a factor, with it, in the stage's order; each counts, multiplied with the others (R-258). None
 *  for a side of no realm. */
export function theStrengthsARealmsAlignmentGivesASidesWholeForce(
  theAlignment: string | null | undefined,
  facts: ASideAsItsRealmsAlignmentStrengthensItsWholeForce,
): readonly { readonly theAbility: AnAbilityThatStrengthensASidesWholeForce; readonly theFactor: number }[] {
  const theStage = "a realm's alignment strengthens a side's whole force";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, STRENGTH[theStage]).flatMap((theAbility) => {
    const theFactor = ENTRIES[theAbility].strength?.[theStage]?.(facts) ?? null;
    return theFactor === null ? [] : [{ theAbility, theFactor }];
  });
}

/** The reason a battle's ladder gives a side's smiting by: a crusade's, when its factor is the one that counted
 *  (R-285), else Smite the Unholy's (none: Smite's, at 1). */
export function theLadderReasonOfASmiting(theSmiting: ASidesSmiting | null): 'smite-the-unholy' | 'a-crusade' {
  return theSmiting?.theAbility === 'a-divine-realms-hosts-on-crusade' ? 'a-crusade' : 'smite-the-unholy';
}

/** The runner of "strength: a sworn commander's vow strengthens his host attacking outside his realm's land" (both
 *  battles, for the attacker's commander, when the province's owner is not his realm): the factors of the
 *  entries whose effect his vow answers, multiplied, or null for none (no vow, or a vow of no such boon). */
export function theFactorASwornCommandersVowStrengthensHisAttackBy(theVow: AVow | null): number | null {
  if (theVow === null) return null;
  const theStage = "a sworn commander's vow strengthens his host attacking outside his realm's land";
  const fs = STRENGTH[theStage].flatMap((slug) => {
    const f = ENTRIES[slug].strength?.[theStage]?.(theVow) ?? null;
    return f === null ? [] : [f];
  });
  return fs.length === 0 ? null : fs.reduce((theFactor, f) => theFactor * f, 1);
}

/** The runner of "turnEnd: a realm's alignment cuts the wage of a company on its own ground" (Early Winter's wages, the
 *  report's forecast, the order form's ledger and army card, and the bots' upkeep, for a company stationed in a province
 *  its realm owns with no hero leading it (R-472), after the Druid's half): the wage and the half golds carried after each effect of the
 *  abilities the realm's alignment holds, in the stage's order, each handed the wage and the carry the one before
 *  gave; as handed where it holds none. The caller hands the carry on to the realm's next company there. */
export function theWageOfACompanyOnItsRealmsOwnGround(
  theAlignment: string | null | undefined,
  facts: ACompanysWageOnItsRealmsOwnGround,
): ACompanysWageThisTurnAndTheHalfGoldsCarried {
  const theStage = "a realm's alignment cuts the wage of a company on its own ground";
  return theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignment,
    TURN_END[theStage],
  ).reduce<ACompanysWageThisTurnAndTheHalfGoldsCarried>(
    (soFar, slug) => ENTRIES[slug].turnEnd?.[theStage]?.(soFar) ?? soFar,
    {
      theWage: facts.theWage,
      theHalfGoldsCarried: facts.theHalfGoldsCarried,
    },
  );
}

/** Whether the realm's alignment holds an ability at "turnEnd: a realm's alignment cuts the wage of a company on its
 *  own ground" (the report tells the order form so, which then reads Shield of the Realm's wage through
 *  src/shared). */
export function doesARealmsAlignmentCutTheWageOfACompanyOnItsOwnGround(
  theAlignment: string | null | undefined,
): boolean {
  const theStage = "a realm's alignment cuts the wage of a company on its own ground";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, TURN_END[theStage]).length > 0;
}

/** The runner of "movementCost: a realm's alignment lengthens a Defend's ride-out" (runDefendReactions, and the bots'
 *  watch, botZoneOf: R-264): the most provinces a host of the realm on the Defend order rides out across, of the
 *  abilities its alignment holds, or null where it holds none (the watch's own reach then). */
export function theProvincesARealmsHostOnDefendRidesOutAcross(theAlignment: string | null | undefined): number | null {
  const theStage = "a realm's alignment lengthens a Defend's ride-out";
  const theReaches = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, MOVEMENT_COST[theStage]).flatMap((slug) => {
    const theReach = ENTRIES[slug].movementCost?.[theStage]?.();
    return theReach == null ? [] : [theReach];
  });
  return theReaches.length === 0 ? null : Math.max(...theReaches);
}

/** The runner of "orderOutcome: a realm's alignment sets the share of a mercenary band's price it pays"
 *  (resolveRecruitArmiesOrder, and the report's price, each before the discoveries' and under its own floor of 1g:
 *  thePriceOfAMercenaryBand): the shares of the abilities the alignment holds, multiplied (1 for none). */
export function theShareOfAMercenaryBandsPriceARealmsAlignmentPays(theAlignment: string | null | undefined): number {
  const theStage = "a realm's alignment sets the share of a mercenary band's price it pays";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, ORDER_OUTCOME[theStage]).reduce(
    (theShare, slug) => theShare * (ENTRIES[slug].orderOutcome?.[theStage]?.() ?? 1),
    1,
  );
}

/** The runner of "turnStart: a realm's alignment draws the mercenary bands to its capital" (the turn's end, 7f: the
 *  mercenaries' move, R-390): whether any ability the alignment holds draws them (false for none). */
export function doesARealmsAlignmentDrawTheBandsToItsCapital(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment draws the mercenary bands to its capital";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, TURN_START[theStage]).some(
    (slug) => ENTRIES[slug].turnStart?.[theStage]?.() ?? false,
  );
}

/** The runner of "orderOutcome: a realm's alignment marks a band it hires" (resolveRecruitArmiesOrder, as the band
 *  joins: R-393): whether any ability the alignment holds marks it (false for none). */
export function doesARealmsAlignmentMarkABandItHires(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment marks a band it hires";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, ORDER_OUTCOME[theStage]).some(
    (slug) => ENTRIES[slug].orderOutcome?.[theStage]?.() ?? false,
  );
}

/** The runner of "orderOutcome: a realm's alignment lifts a hired band's quality" (resolveRecruitArmiesOrder, as the
 *  band joins): the tiers of the abilities the alignment holds, added (0 for none). */
export function theTiersARealmsAlignmentLiftsAHiredBand(theAlignment: string | null | undefined): number {
  const theStage = "a realm's alignment lifts a hired band's quality";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, ORDER_OUTCOME[theStage]).reduce(
    (theTiers, slug) => theTiers + (ENTRIES[slug].orderOutcome?.[theStage]?.() ?? 0),
    0,
  );
}

/** The runner of "orderOutcome: a realm's alignment musters a recruit at a grade" (resolveRecruitArmiesOrder, for each
 *  company, before the Druidic Wonder and the discoveries' roll: Blessed levies): the grade of the first
 *  ability the recruiting realm's alignment holds that sets one, or null (the company's grade is rolled). */
export function theGradeARealmsAlignmentMustersARecruitAt(
  theAlignment: string | null | undefined,
  facts: ARecruitAsARealmsAlignmentWeighsIt,
): Quality | null {
  const theStage = "a realm's alignment musters a recruit at a grade";
  for (const slug of theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, ORDER_OUTCOME[theStage])) {
    const theGrade = ENTRIES[slug].orderOutcome?.[theStage]?.(facts) ?? null;
    if (theGrade !== null) return theGrade;
  }
  return null;
}

/** The runner of "orderValidity: who may give an alignment order" (each alignment order's resolver, in
 *  src/engine/orders/alignment/, before it reads the hero's province or his target, and refuses with its own line): the
 *  check the order's entry asks first, in its own order, that refuses the hero, or null when he may give it. The order
 *  is handed as its row (THE_ALIGNMENT_ORDERS'), as the checks were handed it before. A row the stage's order doesn't
 *  hold (a copy, or a row whose entry was left out) throws: no check could refuse a hero for it. */
export function theCheckAnAlignmentOrderRefusesAHeroOn(
  theOrder: (typeof THE_ALIGNMENT_ORDERS)[keyof typeof THE_ALIGNMENT_ORDERS],
  facts: AHeroAsTheChecksOfAnAlignmentOrderReadHim,
): TheCheckAnAlignmentOrderRefusesAHeroOn | null {
  const theStage = 'who may give an alignment order';
  const slug = ORDER_VALIDITY[theStage].find((s) => ROWS[s] === theOrder);
  if (slug === undefined)
    throw new Error(`the alignment order ${theOrder.name} has no entry at "${theStage}": no check could refuse a hero`);
  return ENTRIES[slug].orderValidity?.[theStage]?.(facts) ?? null;
}

/** The runner of "orderValidity: a sworn hero's bond forbids an order" (processOrder, before the order's resolver, for
 *  a hero who holds a vow: Swear a Vow): the vow whose bond forbids the order, of the first effect in the stage's
 *  order that names one, or null when none does. It is handed the vow, not an alignment: the vow is the hero's own. */
export function theVowWhoseBondForbidsTheOrder(theOrder: AnOrderAsASwornHerosBondReadsIt): AVow | null {
  const theStage = "a sworn hero's bond forbids an order";
  for (const slug of ORDER_VALIDITY[theStage]) {
    const theVow = ENTRIES[slug].orderValidity?.[theStage]?.(theOrder) ?? null;
    if (theVow !== null) return theVow;
  }
  return null;
}

/** The runner of "turnStart: a realm's alignment raises its fallen on holy ground" (the turn's start, 7d, for each
 *  grave; a monarch's death, 7a-bis and the succession, 7b, ask whether it gives one): the return of the first ability
 *  the realm's alignment holds, or null when it holds none (its fallen stay dead, its king is succeeded). */
export function theReturnARealmsAlignmentGivesItsFallen(
  theAlignment: string | null | undefined,
): TheReturnARealmsAlignmentGivesItsFallen | null {
  const theStage = "a realm's alignment raises its fallen on holy ground";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, TURN_START[theStage]);
  return (slug === undefined ? undefined : ENTRIES[slug].turnStart?.[theStage]?.()) ?? null;
}

/** The runner of "orderOutcome: a realm's alignment multiplies a rest's whole heal" (resolveRestOrder, after every
 *  other raise and before his most HP holds it): the factor of the first ability the resting hero's realm's
 *  alignment holds, or null when it holds none or it doesn't multiply (the heal as it stands then). */
export function theFactorARealmsAlignmentMultipliesARestsWholeHealBy(
  theAlignment: string | null | undefined,
  facts: ARestAsARealmsAlignmentWeighsIt,
): number | null {
  const theStage = "a realm's alignment multiplies a rest's whole heal";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, ORDER_OUTCOME[theStage]);
  return (slug === undefined ? undefined : ENTRIES[slug].orderOutcome?.[theStage]?.(facts)) ?? null;
}

/** The runner of "fate: a realm's alignment claims gold for each foe destroyed" (bloodHarvest, both battles' victories,
 *  before the discoveries add theirs): the gold, and the chance a company of the victor's rises (R-375), of the
 *  first ability the victor's realm's alignment holds, or null when it holds none (no harvest then). */
export function whatARealmsAlignmentClaimsForEachFoeDestroyed(
  theAlignment: string | null | undefined,
): WhatABloodHarvestClaimsForEachFoe | null {
  const theStage = "a realm's alignment claims gold for each foe destroyed";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]);
  return (slug === undefined ? undefined : ENTRIES[slug].fate?.[theStage]?.()) ?? null;
}

/** The runner of "fate: a realm's alignment gives its victor his choice after a battle" (both battles, once both
 *  sides' fates are rolled and before the graves: theVictorsChoiceAfterABattleHeWon): the choice of the first ability
 *  the victor's realm's alignment holds (R-260: the realm he serves), or null when it holds none or there is nothing to
 *  act on. */
export function theVictorsChoiceARealmsAlignmentGivesAfterABattle(
  theAlignment: string | null | undefined,
  facts: AVictoryAsTheVictorsChoiceWeighsIt,
): TheVictorsChoiceAfterABattle | null {
  const theStage = "a realm's alignment gives its victor his choice after a battle";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]);
  return (slug === undefined ? undefined : ENTRIES[slug].fate?.[theStage]?.(facts)) ?? null;
}

/** The runner of "fate: a realm's alignment carries a hero struck down off the field" (handleHeroDeath, after
 *  Battlefield Surgery's roll fails): how the first ability the fallen hero's realm's alignment holds (R-260: the
 *  realm he serves) carries him off, or null when it holds none or doesn't carry him (he dies). */
export function howARealmsAlignmentCarriesAHeroStruckDownOffTheField(
  theAlignment: string | null | undefined,
  facts: AHeroStruckDownAsHisRealmsAlignmentWeighsHim,
): AHeroCarriedOffTheField | null {
  const theStage = "a realm's alignment carries a hero struck down off the field";
  const [slug] = theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]);
  return (slug === undefined ? undefined : ENTRIES[slug].fate?.[theStage]?.(facts)) ?? null;
}

/** The runner of "fate: a realm's alignment lays terror after its victory" (both battles, after any victory):
 *  whether an ability the victor's realm's alignment holds lays its Terror there. */
export function doesARealmsAlignmentLayTerrorAfterItsVictory(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment lays terror after its victory";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]).some(
    (slug) => ENTRIES[slug].fate?.[theStage]?.() ?? false,
  );
}

/** The runner of "fate: a realm's alignment turns the beaten deserters mercenary" (both battles, the beaten side's
 *  fates: R-386): whether an ability the victor's realm's alignment holds turns them (false for none). */
export function doesARealmsAlignmentTurnTheBeatenDesertersMercenary(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment turns the beaten deserters mercenary";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]).some(
    (slug) => ENTRIES[slug].fate?.[theStage]?.() ?? false,
  );
}

/** The runner of "fate: a realm's alignment takes the foe its hero strikes down captive" (handleHeroDeath, after
 *  Battlefield Surgery and Fellowship of the Table, and a battle won: Ransom): whether an ability of the
 *  alignment of the realm the striking hero serves takes his foe alive (false for none). */
export function doesARealmsAlignmentTakeTheFoeItsHeroStrikesDownCaptive(
  theAlignment: string | null | undefined,
): boolean {
  const theStage = "a realm's alignment takes the foe its hero strikes down captive";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, FATE[theStage]).some(
    (slug) => ENTRIES[slug].fate?.[theStage]?.() ?? false,
  );
}

/** The runner of "aHerosStanding: a realm's alignment shields its heroes from Charm" (workCharm, and the bots' choice of
 *  a Charm's mark): whether an ability of the alignment of the realm the hero serves (R-260) shields him (loyal
 *  hearts). A realm of none reads as its constant. */
export function doesARealmsAlignmentShieldItsHeroesFromCharm(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment shields its heroes from Charm";
  return theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    A_HEROS_STANDING[theStage],
  ).some((slug) => ENTRIES[slug].aHerosStanding?.[theStage]?.() ?? false);
}

/** The runner of "aHerosStanding: a realm's alignment gives its hero more chance to catch his quarry"
 *  (pursuitCatchChance): the points the abilities of the alignment of the realm the hero serves (R-299) add to his
 *  chance to catch this quarry (the Hounds of God, R-540), 0 for none. A realm of none reads as its constant. */
export function theChanceMoreARealmsAlignmentGivesItsHeroToCatchHisQuarry(
  theAlignment: string | null | undefined,
  facts: AQuarryAsARealmsAlignmentWeighsHim,
): number {
  const theStage = "a realm's alignment gives its hero more chance to catch his quarry";
  return theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    A_HEROS_STANDING[theStage],
  ).reduce((sum, slug) => sum + (ENTRIES[slug].aHerosStanding?.[theStage]?.(facts) ?? 0), 0);
}

/** The runner of "fate: a realm's alignment lays the dead of its holy ground to rest" (each battle's set-up, read by
 *  recordBattleGraves: Last Rites): whether an ability of the alignment of the realm that held the field as the
 *  battle began lays every company killed there to rest, leaving no grave (R-303). A realm of none reads as its
 *  constant. */
export function doesARealmsAlignmentLayTheDeadOfItsHolyGroundToRest(
  theAlignment: string | null | undefined,
  facts: ABattlesFieldAsARealmsAlignmentWeighsItsDead,
): boolean {
  const theStage = "a realm's alignment lays the dead of its holy ground to rest";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignmentARealmReadsAs(theAlignment), FATE[theStage]).some(
    (slug) => ENTRIES[slug].fate?.[theStage]?.(facts) ?? false,
  );
}

/** The runner of "aHerosStanding: a realm's alignment fills its hero with holy wrath against his foe" (as a personal
 *  combat between two heroes opens: eachHeroTakesUpHisHolyWrath): the wrath the first ability of the alignment of
 *  the realm the hero serves (R-299) that fills him with one against this foe gives (Holy wrath, R-301, R-302), or null
 *  for none. A realm of none reads as its constant. */
export function doesARealmsAlignmentFillItsHeroWithHolyWrath(
  theAlignment: string | null | undefined,
  facts: AFoeInAPersonalCombatAsARealmsAlignmentWeighsHim,
): TheHolyWrathAHeroBearsAgainstHisFoe | null {
  const theStage = "a realm's alignment fills its hero with holy wrath against his foe";
  for (const slug of theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    A_HEROS_STANDING[theStage],
  )) {
    const theWrath = ENTRIES[slug].aHerosStanding?.[theStage]?.(facts) ?? null;
    if (theWrath !== null) return theWrath;
  }
  return null;
}

/** The runner of "turnEnd: a realm's alignment keeps its unpaid heroes from deserting" (Early Winter, before an unpaid
 *  hero's die): whether an ability of the alignment of the realm he serves (R-260) keeps him (loyal hearts). A
 *  realm of none reads as its constant. */
export function doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting(theAlignment: string | null | undefined): boolean {
  const theStage = "a realm's alignment keeps its unpaid heroes from deserting";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignmentARealmReadsAs(theAlignment), TURN_END[theStage]).some(
    (slug) => ENTRIES[slug].turnEnd?.[theStage]?.() ?? false,
  );
}

/** The runner of "aHerosStanding: a hero's own alignment makes him undead" (personal combat's combatant of a hero):
 *  whether an ability his own alignment holds makes him one of the undead. */
export function isAHeroOfTheAlignmentUndeadInPersonalCombat(theAlignment: string | null | undefined): boolean {
  const theStage = "a hero's own alignment makes him undead";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignment, A_HEROS_STANDING[theStage]).some(
    (slug) => ENTRIES[slug].aHerosStanding?.[theStage]?.() ?? false,
  );
}

/** The runner of "aHerosStanding: a realm's alignment raises the level a hero's skill counts at" (skillBonusBreakdown,
 *  which effStat and the report's effective skills ask): the levels the abilities of the alignment of the realm the hero
 *  serves add to his skill (R-260), added; the caller adds them as an item's bonus, within the skill's ceiling (R-261).
 *  A realm of none reads as its constant. */
export function theLevelsARealmsAlignmentRaisesAHerosSkillBy(
  theAlignment: string | null | undefined,
  facts: AHerosSkillAsARealmsAlignmentWeighsIt,
): number {
  const theStage = "a realm's alignment raises the level a hero's skill counts at";
  return theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    A_HEROS_STANDING[theStage],
  ).reduce((theLevels, slug) => theLevels + (ENTRIES[slug].aHerosStanding?.[theStage]?.(facts) ?? 0), 0);
}

/** The same stage, each ability's levels apart (R-526: the report's breakdown of a hero's skill names each rule that
 *  raises it): for every ability of the alignment of the realm the hero serves that adds a level, the name the
 *  breakdown gives its levels and how many it adds, in the stage's order. Their sum is the runner's above. */
export function theLevelsEachAbilityOfARealmsAlignmentRaisesAHerosSkillBy(
  theAlignment: string | null | undefined,
  facts: AHerosSkillAsARealmsAlignmentWeighsIt,
): { readonly theName: string; readonly theLevels: number }[] {
  const theStage = "a realm's alignment raises the level a hero's skill counts at";
  return theAbilitiesOfTheStageAnAlignmentHolds(theAlignmentARealmReadsAs(theAlignment), A_HEROS_STANDING[theStage])
    .map((slug) => ({
      theName: THE_NAME_A_SKILL_BREAKDOWN_GIVES_THE_LEVELS_EACH_ABILITY_ADDS[slug](facts),
      theLevels: ENTRIES[slug].aHerosStanding?.[theStage]?.(facts) ?? 0,
    }))
    .filter((each) => each.theLevels !== 0);
}

/** The runner of "aHerosStanding: a realm's alignment multiplies the chance a hero's skill rises" (trySkillGain, within
 *  its cap, and resolvePracticeSkillOrder; the player portal's practice note asks the same row through the shared rule):
 *  the factors of the abilities of the alignment of the realm the hero serves (R-260), multiplied; 1 for none. A realm
 *  of none reads as its constant, as the levels' runner reads it (R-399). */
export function theFactorARealmsAlignmentMultipliesTheChanceAHerosSkillRisesBy(
  theAlignment: string | null | undefined,
  facts: { readonly theSkill: string },
): number {
  const theStage = "a realm's alignment multiplies the chance a hero's skill rises";
  return theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    A_HEROS_STANDING[theStage],
  ).reduce((theFactor, slug) => theFactor * (ENTRIES[slug].aHerosStanding?.[theStage]?.(facts) ?? 1), 1);
}

/** The runner of "aHerosStanding: a sworn hero's bond forbids him spells in a fight" (his combatant, as personal combat
 *  builds it): whether the bond of the vow he holds forbids him every spell in a fight of the situation given;
 *  false when he holds no vow. It is handed the vow, not an alignment: the vow and its bond are the hero's own. */
export function doesASwornHerosBondForbidHimSpellsInTheFight(
  theVow: AVow | null,
  theSituation: TheSituationAHerosSkillIsReadIn,
): boolean {
  if (theVow === null) return false;
  const theStage = "a sworn hero's bond forbids him spells in a fight";
  return A_HEROS_STANDING[theStage].some(
    (slug) => ENTRIES[slug].aHerosStanding?.[theStage]?.(theVow, theSituation) === true,
  );
}

/** The runner of "turnEnd: a sworn hero's vow tends his province at the turn's end" (after the phases, after Mass
 *  Healing, for each living hero who holds a vow): what the vow he holds does for the province he stands in, of
 *  the first ability of the alignment of the realm he serves (R-260) that gives it, or null when none does (or he holds
 *  no vow). A realm of none reads as its constant. */
export function theTendingASwornHerosVowGivesHisProvince(
  theAlignment: string | null | undefined,
  theVow: AVow | null,
): TheTendingASwornHerosVowGivesHisProvince | null {
  if (theVow === null) return null;
  const theStage = "a sworn hero's vow tends his province at the turn's end";
  for (const slug of theAbilitiesOfTheStageAnAlignmentHolds(
    theAlignmentARealmReadsAs(theAlignment),
    TURN_END[theStage],
  )) {
    const theTending = ENTRIES[slug].turnEnd?.[theStage]?.(theVow) ?? null;
    if (theTending !== null) return theTending;
  }
  return null;
}

/** The runner of "orderOutcome: a sworn hero's bond cuts the gold he wins from a lair" (resolveSearchLairOrder, after
 *  the discoveries add theirs): the share of the gold the bond of the vow he holds lets him keep, of the first
 *  effect in the stage's order that gives one, or null when none does (or he holds no vow): he keeps it all. It is
 *  handed the vow, not an alignment: the vow and its bond are the hero's own. */
export function theShareOfALairsGoldASwornHerosBondLetsHimKeep(theVow: AVow | null): number | null {
  if (theVow === null) return null;
  const theStage = "a sworn hero's bond cuts the gold he wins from a lair";
  for (const slug of ORDER_OUTCOME[theStage]) {
    const theShare = ENTRIES[slug].orderOutcome?.[theStage]?.(theVow) ?? null;
    if (theShare !== null) return theShare;
  }
  return null;
}
