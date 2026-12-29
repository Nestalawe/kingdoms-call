// The bots' valuation of each alignment ability, keyed by the ability (BOT-V5, the requirements' answer A12):
// one entry for each row of ALIGNMENT_ABILITIES (src/content/alignment-abilities-their-keys-names-numbers-
// and-words.ts), and no other. A new ability with no entry fails to compile (`satisfies Record<AlignmentAbilitySlug,
// …>`). The content holds the rules only; what an ability is worth to a bot lives here.
//
// The table holds what today's bots do, and no more. Each entry is one of four kinds:
// - asked of the rule's runner: the bots ask the registry's runner (src/engine/rules/the-registry-of-alignment-
//   abilities.ts) and weigh the answer by its kind. The places that ask it read the runner from this table.
// - chosen by a pass of the plan: a pass of the bots' plan decides by its own judgement (the functions named), reading
//   the rule where it says so. Its code stays where it is.
// - nothing to choose: the ability acts at the world's making, or the turn applies it by itself.
// - not valued yet: no choice of the bots weighs it today. These are the bots' gaps, for later rows; none is built here.
import type { AlignmentAbilitySlug } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  doesARealmsAlignmentShieldItsHeroesFromCharm,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
  theFactorARealmsAlignmentSmitesItsFoeBy,
  theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy,
  theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
  theStrengthsARealmsAlignmentGivesASidesWholeForce,
  whatARealmsAlignmentClaimsForEachFoeDestroyed,
  theReturnARealmsAlignmentGivesItsFallen,
  theLevelsARealmsAlignmentRaisesAHerosSkillBy,
  theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
  theChanceOfZealOfASide,
} from '../rules/the-registry-of-alignment-abilities.ts';

/** How the bots value one alignment ability today. */
export type TheBotsValuationOfAnAlignmentAbility =
  | {
      readonly how: "asked of the rule's runner, weighed by its kind";
      /** The registry's runner the bots ask. */
      readonly theRunner: (...theFacts: never[]) => unknown;
      /** The bots' functions that ask it, and what they weigh its answer for. */
      readonly whereTheBotsWeighIt: string;
    }
  | {
      readonly how: 'chosen by a pass of the plan';
      /** The bots' functions that decide its use, and the rule they read, where they read one. */
      readonly thePass: string;
    }
  | {
      readonly how: 'nothing to choose';
      readonly why: 'it acts at the set-up' | 'the turn applies it by itself';
      /** Where the bots obey the rule, where they read it. */
      readonly whereTheBotsReadIt?: string;
    }
  | { readonly how: 'not valued yet' };

const AT_THE_SET_UP = { how: 'nothing to choose', why: 'it acts at the set-up' } as const;
const THE_TURN_APPLIES_IT = { how: 'nothing to choose', why: 'the turn applies it by itself' } as const;
const NOT_VALUED_YET = { how: 'not valued yet' } as const;
/** Each creed's zeal (R-506): a roll, which the battle estimate weighs by its average. */
const ZEAL_BY_ITS_AVERAGE = {
  how: "asked of the rule's runner, weighed by its kind",
  theRunner: theChanceOfZealOfASide,
  whereTheBotsWeighIt:
    "botBattleForce (intel.ts): a hero's host or a realm's garrison, at zeal's average lift: the side's chance of " +
    "zeal (its creed's and its realm's discoveries' share, as the computer realm knows them) times the strength zeal adds",
} as const;
const THE_SIGNATURE_ORDER = "botSignaturePre (missions.ts): the realm's signature order, by the bot's own conditions";

/** Each alignment ability's valuation by the bots, by its slug. */
export const THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY = {
  'neutral-trade': THE_TURN_APPLIES_IT,
  'consecrated-ground-tax': THE_TURN_APPLIES_IT,
  'blessed-levies': THE_TURN_APPLIES_IT,
  'holy-defence': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
    whereTheBotsWeighIt:
      'botBattleForce (intel.ts): a host or a garrison defending a province of its own realm its map shows consecrated',
  },
  'smite-the-unholy': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentSmitesItsFoeBy,
    whereTheBotsWeighIt:
      "theSmitingAsTheComputerRealmKnowsIt (intel.ts): botBattleForce, for a host or a garrison against the realm it fights; and the marches' and strikes' scans, for the host against a target's holder",
  },
  'a-divine-realms-hosts-on-crusade': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentSmitesItsFoeBy,
    whereTheBotsWeighIt:
      "theSmitingAsTheComputerRealmKnowsIt (intel.ts), with Smite the Unholy: its own realm's crusades only (its view names no other realm's)",
  },
  'hounds-of-god': NOT_VALUED_YET,
  'the-last-rites': NOT_VALUED_YET,
  'holy-wrath': NOT_VALUED_YET,
  'zeal-of-a-divine-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-a-good-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-a-druidic-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-a-neutral-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-a-pagan-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-an-evil-realm': ZEAL_BY_ITS_AVERAGE,
  'zeal-of-an-undead-realm': ZEAL_BY_ITS_AVERAGE,
  'savage-fury': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theStrengthsARealmsAlignmentGivesASidesWholeForce,
    whereTheBotsWeighIt:
      "botFervourMult (intel.ts): a host's or a garrison's strength in the estimates, at its factor defending its own " +
      "province, else attacking; botRecruitableTypes (strategy.ts): the fury a recruit adds to his commander's host, " +
      'once a host, at its factor attacking',
  },
  // the province is no part of the bots' estimates: they hand savage fury's runner none, so its factor never counts
  'dominion-of-the-pits': NOT_VALUED_YET,
  // the bots' treasury forecasts don't count the tribute yet
  'tribute-of-fear': NOT_VALUED_YET,
  // the capture of consecrated ground draws the lot by itself
  'casting-down-the-altars': THE_TURN_APPLIES_IT,
  // the orders the bots give ask the beast command's room, Beast-masters counted
  'the-beast-masters-of-an-evil-realm': THE_TURN_APPLIES_IT,
  'the-dead-fear-nothing': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
    whereTheBotsWeighIt:
      "botBattleForce (intel.ts): each skeletal company a commander leads, at its factor, in a host's strength in the " +
      'estimates',
  },
  // The bots' treasury forecasts don't count Grave Goods yet
  'grave-goods': NOT_VALUED_YET,
  // R-342, R-343: the new turn raises the king at a barrow by itself; the bots don't guard barrows for it
  lichdom: THE_TURN_APPLIES_IT,
  // R-344 to R-348: the hero's death binds the soul by itself; the bots don't yet hunt Divine heroes for it
  'the-soul-is-taken': THE_TURN_APPLIES_IT,
  // batch C item 8, R-489: Resurrect changes the risen hero's creed by itself; the bots read it only for his wage and
  // R-490's bar, and don't yet seek Divine bodies for it
  'the-fallen-rise-undead': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "botRaiseTargets (strategy.ts): the creed a body rises in, for the wage he would draw and whether the realm's " +
      'creed bars the raising',
  },
  // R-349: the capture desecrates by itself; the bots don't yet seek holy ground to take for it
  desecrate: THE_TURN_APPLIES_IT,
  // its factor defending (the runner named); its half wages are asked of their own runner,
  // theWageOfACompanyOnItsRealmsOwnGround, by botUpkeep (strategy.ts); its ride-out's reach (R-264) is asked of
  // theProvincesARealmsHostOnDefendRidesOutAcross, by botZoneOf (specialists.ts), through the watch's own rule
  'shield-of-the-realm': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
    whereTheBotsWeighIt:
      "botFervourMult (intel.ts): a host's or a garrison's strength defending its realm's own province; botUpkeep " +
      '(strategy.ts): the wages of its companies on its own ground, as the turn halves them; botZoneOf ' +
      "(specialists.ts): the provinces a hero on Defend watches over, as far as the realm's ride-out reaches",
  },
  // the turn counts it in every hero's skill (effStat); the bots' battle estimate reads it too (effSkillOf);
  // their rating of a general reads his trained Tactical alone
  'good-alignment-skill': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "botCastLimit and the strategy pass's skills (strategy.ts) and botBattleForce (intel.ts), through effSkillOf; not botGeneralship (strategy.ts), which reads his trained Tactical",
  },
  // The turn counts it in every hero's White (effStat: a spell's power, the Bless ward); the bots' casting limit
  // reads it through effSkillOf
  'divine-alignment-skill': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt: "botCastLimit and the strategy pass's skills (strategy.ts), through effSkillOf",
  },
  // R-330: the turn counts it in every hero's Necromancy (effStat: Skeletal Armies' count, its cast chance); the
  // bots' casting limit reads it through effSkillOf
  'undead-alignment-skill': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt: "botCastLimit and the strategy pass's skills (strategy.ts), through effSkillOf",
  },
  // R-341: the turn keeps the skeletons in a barrow or blighted province by itself; the bots don't seek it yet
  'the-standing-dead': THE_TURN_APPLIES_IT,
  // R-336, R-337: the new turn keeps and fills a barrow's graves; the bots raise them as any graves
  'the-barrow-dead': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt: 'the graves their necromancers raise, as their view shows them',
  },
  // R-335: the turn counts the barrows a realm holds in every hero's Necromancy (effStat, the cast's chance); the
  // bots' strategy pass reads it through effSkillOf, handed the barrows its view shows it holds
  'barrows-strengthen-the-necromancers': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt: "the strategy pass's skills (strategy.ts), through effSkillOf handed the barrows it holds",
  },
  // The turn counts a commander's companions in each battle's Tactical (effStat, 'in a battle'), and so in
  // commandScore, which picks who leads a pooled host; the bots' battle estimate reads his Tactical as a battle counts
  // it (effSkillOf), his realm's heroes beside him with it, but their rating of a general reads his trained
  // Tactical alone; and handleHeroDeath carries a hero struck down by another hero off the
  // field when a companion stands beside him (R-269), which no bot weighs before a duel or a Challenge; and a lair's
  // fight and its odds count half his best companion's Melee (R-270), which botLairStrongFor (missions.ts) leaves out (it
  // reads his skills with no other hero beside him); and a Rest beside a companion heals double (R-271), which the bots'
  // choice to rest (a wounded hero rests) doesn't weigh
  'fellowship-of-the-table': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "the battle's own commandScore (best-commander.ts), when a bot's heroes pool their hosts, and botBattleForce (intel.ts), through effSkillOf, his own realm's heroes beside him; not botGeneralship (strategy.ts), which reads his trained Tactical",
  },
  // Each hero's choice set on his plan; the bots' estimates of a battle leave its after-math out
  'the-victors-choice': {
    how: 'chosen by a pass of the plan',
    thePass:
      'botSetVictorsChoices (missions.ts): the king Tends the Wounded and every other hero shows Mercy, for a realm ' +
      'whose alignment makes the choice (doesAnAlignmentMakeAVictorsChoice)',
  },
  'home-of-the-wild': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theStrengthsARealmsAlignmentGivesASidesWholeForce,
    whereTheBotsWeighIt:
      "botFervourMult (intel.ts): a host's or a garrison's strength in the estimates, at its factor on the battle's " +
      'ground (B-09i, R-352); and botEffForce (intel.ts), the quick estimate, where its caller hands it the ground (R-463)',
  },
  'the-beasts-are-yours': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theStrengthsARealmsAlignmentGivesASidesWholeForce,
    whereTheBotsWeighIt:
      'botScanTargets (specialists.ts), through theBeastsAreYoursAsTheComputerRealmKnowsIt (intel.ts): a host attacking a ' +
      'Creature province its map shows no realm holds, at its factor',
  },
  // the battle applies it, and the bots' estimate asks the same rule (botBattleForce, intel.ts)
  'beast-mastery': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      'botBattleForce and botEffForce (intel.ts), the battle and the quick estimates, through theDruidFactorsOfACompanyAsTheBotsWeighThem (R-463)',
  },
  'druidic-alignment-skill': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      'beast command and the battle estimate, through effSkillOf; the recruit price, through its rule',
  },
  // R-385: the turn counts it in every hero's Explorer (effStat: the share an Explore maps, a march's); the bots
  // read the level he trained (their scouts' choices)
  'pagan-alignment-skill': THE_TURN_APPLIES_IT,
  // The turn counts it in every hero's Sage (effStat: a Research's chance); the bots' scholars ask it
  'neutral-alignment-skill': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theLevelsARealmsAlignmentRaisesAHerosSkillBy,
    whereTheBotsWeighIt:
      'theSageAScholarCountsAt (specialists.ts): the Sage from which a scholar researches, is ready and has work',
  },
  // R-399: the turn counts it in every hero's Spy and Thief (effStat) and doubles their rises; the bots'
  // spies and thieves ask the levels of it
  guilds: {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theLevelsARealmsAlignmentRaisesAHerosSkillBy,
    whereTheBotsWeighIt:
      'theSkillASpecialistCountsAt (specialists.ts): the Spy and Thief from which a spy or a thief is ready and has work',
  },
  // The battles apply it; the bots' estimate asks the kin rule with the owner's creed as it knows it
  'open-ranks': THE_TURN_APPLIES_IT,
  'beast-friend': THE_TURN_APPLIES_IT,
  'the-wood-provides': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt: "botUpkeep (strategy.ts), through the rule's own test",
  },
  'healers-fees': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "botLedger (strategy.ts): the realm's income counts each of its heroes' fees where he stands, through theHealersFeeAHeroEarns",
  },
  'green-healing': THE_TURN_APPLIES_IT,
  // A computer Pagan hero wakes the ritual site of a province his realm holds when the treasury pays it
  'the-rite-of-awakening': {
    how: 'chosen by a pass of the plan',
    thePass:
      'itsSitesAreWokenFirst (movement.ts asks it before any host raises a company): each held, unwoken ritual site, by the hero there or the nearest one alone (R-423); theAwakeningABotsHeroGives (missions.ts, through botSignaturePre) gives it',
  },
  // A computer Pagan hero takes over a held site sacred to a realm not its ally when the treasury pays it
  'the-rite-of-supplanting': {
    how: 'chosen by a pass of the plan',
    thePass:
      "itsSitesAreWokenFirst (movement.ts asks it before any host raises a company): the realm's held sites another's gods hold, by the hero there or the nearest one alone (R-423); theAwakeningABotsHeroGives (missions.ts, through botSignaturePre) gives it",
  },
  // A computer Pagan hero at a usable site steps to one with a fight he can win beside it, or home when he
  // and his capital can beat the host that threatens it (R-425)
  'the-rite-of-the-ley': {
    how: 'chosen by a pass of the plan',
    thePass:
      'theLeyABotsHeroTakes (missions.ts; runBotMovement, movement.ts, asks it after botSignaturePre): the usable ritual sites its view shows',
  },
  // the realm's view shows it, and the bots read the view
  'the-ancestors-watch': THE_TURN_APPLIES_IT,
  'favour-of-the-old-gods': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theStrengthsARealmsAlignmentGivesASidesWholeForce,
    whereTheBotsWeighIt:
      "botFervourMult (intel.ts): a host's or a garrison's strength in the estimates, at its realm's Favour as its " +
      'view shows the ritual sites (B-09j, R-372)',
  },
  'ground-of-the-old-gods': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theStrengthsARealmsAlignmentGivesASidesWholeForce,
    whereTheBotsWeighIt:
      'botFervourMult (intel.ts): a host or a garrison defending a province of its realm that its view shows holding a ' +
      'ritual site (B-09j, R-374)',
  },
  // A computer hero weighs a band where he stands at the price his realm pays, and the tier it joins at
  'the-league-hires-best': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
    whereTheBotsWeighIt:
      'theMercenaryBandsABotsHeroHiresWhereHeStands (strategy.ts, through botFieldRecruitTokens): the gold a band costs his realm, against the best levy of the province; theBandsARealmHiresAtItsCapital (strategy.ts, B-50e): every band at its capital it can pay, whatever its worth',
  },
  // The turn walks the bands to the League's capitals by itself
  'the-bands-come-to-the-league': THE_TURN_APPLIES_IT,
  // The battles turn the deserters mercenary by themselves
  'deserters-turn-mercenary': THE_TURN_APPLIES_IT,
  // The battles apply it by the company's mark; the estimates weigh a marked company at its factor
  condottieri: {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      'theMercenaryBandsABotsHeroHiresWhereHeStands (strategy.ts): a band its realm marks weighs ×1.5 (B-09k item 10)',
  },
  'divine-grace': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theReturnARealmsAlignmentGivesItsFallen,
    whereTheBotsWeighIt: "botTuning (intel.ts): the realm's overlay, a lower margin for the king to attack",
  },
  'a-pagan-victors-blood-harvest': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: whatARealmsAlignmentClaimsForEachFoeDestroyed,
    whereTheBotsWeighIt: "botTuning (intel.ts): the realm's overlay, a stronger lean against its rival",
  },
  terror: NOT_VALUED_YET,
  'war-without-warning-of-an-evil-realm': {
    how: 'chosen by a pass of the plan',
    thePass: 'botWarAssess (war.ts): a lower bar to declare war, by doesAnAlignmentDeclareWarWithoutWarning',
  },
  'war-without-warning-of-an-undead-realm': {
    how: 'chosen by a pass of the plan',
    thePass: 'botWarAssess (war.ts): a lower bar to declare war, by doesAnAlignmentDeclareWarWithoutWarning',
  },
  'the-risen-dead-follow-only-the-undead': {
    how: 'chosen by a pass of the plan',
    thePass:
      'runBotOrderHygiene (economy.ts): a hand-over keeps the risen dead from a hero they would not follow, by theRisenDeadFollowAHandOverTo',
  },
  'an-undead-hero-is-undead-in-personal-combat': {
    how: 'chosen by a pass of the plan',
    thePass:
      "botHuntersDuelForecastFoughtOnCopiesOfBothHeroes (the duel forecast, fought through the duel's own combatant), and the choices made by its odds: botDuelStance and botMasteryPre's hunt (missions.ts)",
  },
  'a-divine-king-starts-with-white-magic': AT_THE_SET_UP,
  'a-druidic-king-starts-with-druid': AT_THE_SET_UP,
  'an-evil-king-starts-with-druid': AT_THE_SET_UP,
  'a-pagan-king-starts-with-explorer': AT_THE_SET_UP,
  'an-undead-king-starts-with-necromancy': AT_THE_SET_UP,
  'an-undead-king-starts-with-a-skeletal-company': AT_THE_SET_UP,
  'a-pagan-capital-opens-beside-the-ritual-stones': AT_THE_SET_UP,
  'a-druidic-capital-opens-beside-creatures': AT_THE_SET_UP,
  'a-druidic-home-is-forest-or-jungle': AT_THE_SET_UP,
  'an-evil-capital-opens-beside-monsters': AT_THE_SET_UP,
  'a-druidic-wanderer-knows-the-druids-craft': AT_THE_SET_UP,
  'one-divine-realm-a-game': {
    ...AT_THE_SET_UP,
    whereTheBotsReadIt: "setup.ts: a bot's alignment, by BOT_UNIQUE_ALIGNS",
  },
  'one-undead-realm-a-game': {
    ...AT_THE_SET_UP,
    whereTheBotsReadIt: "setup.ts: a bot's alignment, by BOT_UNIQUE_ALIGNS",
  },
  consecrate: {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER} (botConsecrateOK: any hero whose White counts enough, B-09d), and runBotMovement (movement.ts): such a hero walks to the province botConsecrateTarget picks, and land a host takes is consecrated in a later phase of the same turn (theHolyWarOnceTheMarchIsPlanned, R-416)`,
  },
  broker: {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: the king, once a turn: first word of a rival king a host of his could reach (theWordOfAKingABotsKingBuys, B-50k), else a wanderer's hire or word of other land (theBrokerABotsKingGives)`,
  },
  embargo: {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: the king, when he can spare its price, lays an Embargo on a realm at war with his that his crown has met and no Embargo holds, one that fields Creature or Monster companies first, while no rival's host that may strike is within two provinces of his land (theEmbargoABotsKingLays, isItsLandSafe, B-50l); in the phase after his Broker's order when he gives both (theEmbargoABotsKingLaysAfterHisBroker)`,
  },
  'trade-pact': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a hero standing in a humanoid province no realm holds, or a realm not his ally holds, buys it when the treasury pays the price beyond the wages (theTradePactABotsHeroMakes), and runBotMovement (movement.ts): a hero who leads no companies, not the king, walks to the richest province no realm holds within four he can reach and buy this turn, and buys again with the orders left, before the hosts raise companies unless an enemy host is near (theLandTheseHeroesBuy, B-50d); none of them buys beside a rival's host that may strike unless a host of his realm can reach it this turn (isItLandItCouldNotCover, B-50f); an ally's land (R-395) either buys only when no province no realm holds can be bought (theStepToAnAllysLandABotsHeroTakes)`,
  },
  // The turn takes the captives by itself (a bot's heroes keep the setting on: R-400)
  ransom: THE_TURN_APPLIES_IT,
  'perform-rite': {
    how: 'chosen by a pass of the plan',
    thePass:
      'botRitePre (missions.ts), and for a hero with no host theHuntOfAHeroWithNoHost (movement.ts asks it): the Wild Hunt only where he and the beasts can win land (R-424)',
  },
  'swear-a-vow': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a hero of no vow on his realm's ground swears the free vow his best skill suits (theVowABotSwearsByHisBestSkill), the king the Banner, which no other hero takes while he has no vow (R-420)`,
  },
  'lend-the-kings-arm': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a sworn king who leads no companies lends his Tactical to the hero of his realm who leads companies and holds the fewest levels in it, when he holds two or more above him (theKingsArmABotsKingLends)`,
  },
  'proclaim-crusade': {
    how: 'chosen by a pass of the plan',
    thePass: `runBotMovement (movement.ts), once the march is planned: the king, when he can pay it, proclaims a crusade against a foe a host of his attacks in a later phase and his realm doesn't crusade against yet (theHolyWarOnceTheMarchIsPlanned, R-418), an Evil or Undead realm first, else the one his map shows holding the most provinces (theCrusadeOrderABotsKingGives)`,
  },
  'end-crusade': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: the king ends his realm's first crusade when the gold he may spend can't pay all its crusades' price again (theCrusadeOrderABotsKingGives)`,
  },
  'spread-dread': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a hero who is not the king and leads no companies, in a province neither his realm nor its ally holds where its view shows no Terror, spreads dread there (R-312); theRoundOfTerrorOfAHeroAlone (the lone heroes' pass asks it): every such hero with no other job walks to the land of a realm at war first, then of any not an ally (R-426)`,
  },
  'night-attack': {
    how: 'chosen by a pass of the plan',
    thePass:
      "theNightAttackOnceTheMarchIsPlanned (movement.ts asks it after the rites): the king's first step of the turn into a neighbouring province held by a realm at war with his, or by no realm, given as a Night Attack in place of its Move (R-464)",
  },
  'bind-the-bones': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: the king binds the bones once a turn when he can pay for three skeletal companies with him that may rise, or for all where fewer may, and still meet the wages (R-329, R-568)`,
  },
  'blight-the-land': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a hero blights the garrisoned humanoid province of his realm he stands in, not a capital, taxed 5 or less, when the treasury pays the price beyond the wages (R-338, R-415), after every company raised there this turn (theBlightsComeAfterTheCompaniesRaisedThere); its lone heroes go to such land to do so (itsLoneHeroesBlightItsPoorLand, R-569)`,
  },
  'hidden-paths': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: the king, once a turn, when he leads companies in a forest or jungle province next to another realm's land (theHiddenPathsABotsKingTakes)`,
  },
  'grow-the-wild': {
    how: 'chosen by a pass of the plan',
    thePass: `${THE_SIGNATURE_ORDER}: a hero whose Druid counts enough grows the plains (forest) or desert (jungle) of his realm he stands in, from turn 6, where a host of his realm of three companies or more stands with land of a realm at war with it within two provinces, when the treasury pays the price beyond the wages (theGrowingABotsHeroGives, R-422)`,
  },
  'call-the-mist': {
    how: 'chosen by a pass of the plan',
    thePass:
      'theRitesOnceTheMarchIsPlanned (movement.ts asks it last): the king, once a turn, when a host of his realm attacks one at war with it from or into land the mist would lie over (theMistABotsKingCalls, R-425)',
  },
  // the vows' boons and bonds act by themselves once sworn (the choice of a vow is Swear a Vow's, above)
  'the-vow-of-the-quest': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "botLairStrongFor (missions.ts) reads his Melee and Archery against a lair's guardians, through effSkillOf; the lair odds (simulateLairOdds) build his fighter at a lair; not the gold his bond halves",
  },
  'the-vow-of-the-banner': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "no forecast of a battle counts its ×1.5 yet; botDuelStance's stance is overridden by its bond in duelStanceOf",
  },
  'the-vow-of-the-champion': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "no forecast of an Encounter or a Challenge reads it yet (botDuelStance's forecast is a battle's duel, where it doesn't act)",
  },
  'the-vow-of-mercy': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      'botSignaturePre (missions.ts) never swears a vow whose bond forbids companies for the king or a hero who leads some; no plan sends a hero to stand beside the wounded, and a Recruit to his own column or a Pick Up the plan writes for him is dropped and refilled by runBotOrderHygiene (economy.ts), which asks theVowWhoseBondForbidsTheOrder',
  },
  'the-vow-of-the-lore': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      'botSignaturePre (missions.ts) swears it for a hero whose best skill is a school of magic; the plan reads his magic through effStat, the boon in it, and a Practice it writes for him of another skill is dropped and refilled by runBotOrderHygiene (economy.ts), which asks theVowWhoseBondForbidsTheOrder',
  },
  'loyal-hearts': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: doesARealmsAlignmentShieldItsHeroesFromCharm,
    whereTheBotsWeighIt:
      "botCastPlan (spellcraft.ts): a lone enemy hero is no Charm's mark when his realm's creed, as the bot knows it, shields him; an unpaid hero's staying is the turn's",
  },
  'a-good-realm-allies-with-no-evil-or-undead-realm': {
    how: 'chosen by a pass of the plan',
    thePass:
      'botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim (bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts): no Treat for an alliance to a realm at peace whose creed, as the bot knows it, may not ally with its own, by mayRealmsOfTheseAlignmentsBeAllied',
  },
  'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy': {
    ...THE_TURN_APPLIES_IT,
    whereTheBotsReadIt:
      "botSeesChar and botTheGarrisonAsItsViewListsIt (intel.ts): the heroes and garrisons its ally's sight shows, as its view lists them",
  },
  'a-good-realm-and-its-ally-defend-each-others-land': {
    how: 'chosen by a pass of the plan',
    thePass:
      "botDefenderPost (specialists.ts): a post's watch counts an ally's land it rides out to as its own, by doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand; the ride-out and the battle are the turn's",
  },
  // its factor defending an ally's province (the runner named), asked with both realms' alignments
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy,
    whereTheBotsWeighIt:
      "botBattleForce (intel.ts): a hero's host defending a province of a realm allied with its own, as the computer realm knows the pair's standing",
  },
  // the gifts reach the treasury the bots plan from; no choice of theirs makes them (their alliances are their
  // diplomacy's, which weighs no gift)
  'a-good-realm-and-its-ally-exchange-gifts-of-friendship': THE_TURN_APPLIES_IT,
  // its factor in a just war (the runner named), asked with the host's realm's alignment
  'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': {
    how: "asked of the rule's runner, weighed by its kind",
    theRunner: theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy,
    whereTheBotsWeighIt:
      "botBattleForce (intel.ts): a hero's host against the realm it fights, when that realm declared their war, as the computer realm's view records the declarers of its own wars",
  },
} as const satisfies Record<AlignmentAbilitySlug, TheBotsValuationOfAnAlignmentAbility>;
