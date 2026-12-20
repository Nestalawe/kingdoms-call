// A realm's alignment's abilities (plan P1-19's alignment abilities family, row P1-19at1): one row per ability, keyed by
// its slug, giving the alignment that holds it, how it is used (always on, a king's order or a hero's order) and the
// numbers the books state for it, each with how and where the books write it. The alignment abilities' registry
// (src/engine/rules/the-registry-of-alignment-abilities.ts) has one entry for each row and no other: a row with no
// entry, or an entry with no row, fails to compile. A row's key is unique against the discoveries' names (a test reads
// it). Since P1-19aw1 the alignment orders are rows given as an order (fourteen: `consecrate`, `broker`,
// `perform-rite`, `swear-a-vow`, `lend-the-kings-arm`, `proclaim-crusade`, `end-crusade`, `spread-dread`, `night-attack`, `bind-the-bones`, `blight-the-land`, `hidden-paths`, `grow-the-wild`, `call-the-mist`): each gives the key the turn dispatches it by, its name as the
// books and the order form write it, and the other names the turn reads for it; THE_ALIGNMENT_ORDERS holds them, in the
// order of
// ALIGNMENT_ORDER_KEYS (src/engine/army-tables.ts, built from them: a key that is no kind of order fails to compile).
// The removed orders (Awaken the Wild and Call from the Pit, 2026-10-12; Call to Arms, B-09b; Harvest the Field, B-09g) have no row: the turn
// keeps their refusal. The
// player page reads the orders' names, alignments and king's marks through src/engine/rules-on-plain-values/the-
// alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts (P1-11d7), as the resolvers' checks do. The
// words test (tests/static/each-alignment-orders-name-creed-and-numbers-are-in-the-books-as-its-row-says.test.ts)
// reads each row's numbers against the rulebook's creed section, gold paragraph and orders table, the intro's table, and the player
// page's two texts of its creed (the turn report's summary, the join form's description), and each order's name, creed
// and king's mark too. How to add an ability: docs/architecture/the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md.
import type { KC_ALIGNMENTS, KC_GRAND_DESIGNS, KC_QUALITY_TIERS, KC_SKILLS } from './kingdoms-call-data.ts';

/** How the books write a number of an ability: as it is (2 as `2`), as a word (2 as `two`), the turns something lasts
 *  beyond this one as the turn it lasts until (1 as `the following turn`, 2 as `the turn after next`), a share as a percentage (20 as `20%`), a
 *  factor as a multiplier (1.25 as `×1.25`), how many times as a multiple (2 as `double`), or a share as a fraction
 *  (0.5 as `half`); a grade as its name. */
export type HowTheBooksWriteAnAlignmentAbilitysNumber =
  | 'as it is'
  | 'as a word'
  | 'as the turn it lasts until'
  | 'as a percentage'
  | 'as a multiplier'
  | 'as a multiple'
  | 'as a fraction';

/** A number the books state for an ability: its value, how the books write it, and the words around it where they state
 *  it (`{N}` the value as written; the words as a reader sees them, without the page's markup). */
export interface ANumberOfAnAlignmentAbility {
  readonly value: number | (typeof KC_QUALITY_TIERS)[number];
  readonly writtenAs: HowTheBooksWriteAnAlignmentAbilitysNumber;
  /** In its creed's section in the rulebook ("The Seven Alignments"): its heading or the ability's own entry. */
  readonly inItsCreedsSection: string;
  /** In the rulebook's paragraph on gold ("Your gold comes chiefly…"), where it states it. */
  readonly inTheRulebooksParagraphOnGold?: string;
  /** In its order's row of the rulebook's orders table ("Your alignment's signature action"), where it states it. */
  readonly inTheRulebooksOrdersTable?: string;
  /** In its creed's row of the intro's table "The seven alignments", where it states it. */
  readonly inTheIntrosTable?: string;
  /** In its creed's summary on the player's turn report (the report's `ALIGNMENT_SUMMARIES`), where it states it. */
  readonly inTheReportsSummary?: string;
  /** In its creed's description on the join form (the alignment's `DESCS`, its bold marks dropped), where it states it. */
  readonly inTheJoinForm?: string;
}

/** What every row gives: the alignment whose realms hold it, and the numbers the books state for it, by what each is. */
interface WhatEveryAlignmentAbilityGives {
  readonly alignment: (typeof KC_ALIGNMENTS)[number];
  readonly theNumbers: Readonly<Record<string, ANumberOfAnAlignmentAbility>>;
}

/** An ability its realms hold without an order: it acts at its stages whenever they are reached. */
interface AnAlignmentAbilityAlwaysOn extends WhatEveryAlignmentAbilityGives {
  readonly howItIsUsed: 'always on';
  /** The creeds of the foes it acts against, where the books name them (R-275: the realms a Good realm never allies
   *  with). */
  readonly theCreedsItActsAgainst?: readonly (typeof KC_ALIGNMENTS)[number][];
  /** The skill it gives a hero, by its key, where it gives one (P1-19ay1: a king's starting skill, a wanderer's). */
  readonly theSkillItGives?: (typeof KC_SKILLS)[number];
  /** The skill it makes a hero count levels higher, by its key, where it raises one (B-09b: Good's alignment skill). */
  readonly theSkillItRaises?: (typeof KC_SKILLS)[number];
  /** The skill it makes a hero count levels higher against a lair's guardians, by its key, where it raises one there
   *  apart from the skill it raises elsewhere (B-09c1: Fellowship of the Table's Melee in a lair). */
  readonly theSkillItRaisesAgainstALairsGuardians?: (typeof KC_SKILLS)[number];
  /** The skills it makes a hero count levels higher, by their keys, where it raises more than one (B-09b: a vow's
   *  Melee and Archery). */
  readonly theSkillsItRaises?: readonly (typeof KC_SKILLS)[number][];
  /** The vow whose boon and bond it is, where it is one (B-09b: Swear a Vow): it acts for the hero who holds it. */
  readonly theVowItIsTheBoonAndBondOf?: AVow;
  /** The duel stance its bond holds the hero to, whatever his orders set, where it holds him to one (B-09b: the Vow of
   *  the Banner's Challenge). */
  readonly theDuelStanceItsBondHoldsHimTo?: 'challenge' | 'accept';
  /** Its bond forbids the hero to lead companies, where it does (B-09b: the Vow of Mercy). */
  readonly theBondForbidsHimToLeadCompanies?: true;
  /** Its bond lets no skill of the hero rise but those it raises, where it does (B-09b: the Vow of the Lore). */
  readonly theBondLetsNoOtherSkillRise?: true;
  /** The quality of the graves it fills, where it fills some (B-09h: the barrow dead, R-336). */
  readonly theQualityOfItsDead?: (typeof KC_QUALITY_TIERS)[number];
  /** Its realm's discoveries add nothing to its chance of zeal, where they add none (R-213: an Undead realm's). */
  readonly itsDiscoveriesAddNoZeal?: true;
  /** The land terrains world creation deals its realms' home from, where it sets them (B-09a: a Druidic home), in the
   *  order the die reads them. */
  readonly theTerrainsItsHomeIsDealtFrom?: readonly ('plain' | 'forest' | 'mountain' | 'desert' | 'jungle')[];
}

/** An ability given as an order: by the king alone (the books mark it "king"), or by any hero of the realm; only a
 *  realm of its alignment may give it (P1-19aw1: the alignment orders, ten). */
export interface AnAlignmentAbilityGivenAsAnOrder extends WhatEveryAlignmentAbilityGives {
  readonly howItIsUsed: "a king's order" | "a hero's order";
  /** The key the turn dispatches the order by (an order's `action`, as the bots write it). */
  readonly key: string;
  /** Its name as the books and the order form write it. */
  readonly name: string;
  /** The other names the turn reads for it (besides its key and its name), lower case, as an older form wrote them. */
  readonly theOtherNamesTheTurnReads: readonly string[];
}

/** A row: what the turn, the report and the books read of one ability, by how it is used. */
export type AnAlignmentAbility = AnAlignmentAbilityAlwaysOn | AnAlignmentAbilityGivenAsAnOrder;

/** The alignment abilities the registry holds, by slug. */
export const ALIGNMENT_ABILITIES = {
  // Markets (B-09k item 2): a Neutral realm's share of its provinces' tax income, rounded down (the books and the turn's
  // line call it Markets). Its key keeps its old slug, which the balance baseline's figures are keyed by
  'neutral-trade': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theShareOfTheProvincesIncome: {
        value: 20,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'Markets: province tax income is +{N}',
        inTheRulebooksParagraphOnGold: 'Neutral realms add +{N} from their Markets (rounded down)',
        inTheIntrosTable: 'Markets: +{N} tax',
        inTheReportsSummary: 'Markets: province tax income flows {N} richer',
        inTheJoinForm: 'Markets: +{N} tax from every province',
      },
    },
  },
  // Tithes (B-09d, R-289): a Divine realm's consecrated ground prospers: a province its consecration list holds pays a
  // share more tax, rounded (the books: "+30% tax", named Tithes; the turn's line "from consecrated ground"). Its key
  // keeps its old slug, which the balance baseline's figures are keyed by. Gated by the consecration list, not by the
  // alignment: only a Divine realm's heroes consecrate, so no other realm holds one
  'consecrated-ground-tax': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theShareMoreTax: {
        value: 30,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'Consecrated ground gives +{N} tax',
        inTheRulebooksOrdersTable: '+{N} tax, and the only ground',
        inTheIntrosTable: '+{N} tax and holy ground',
        inTheReportsSummary: 'Consecrated ground yields +{N} tax',
        inTheJoinForm: 'Consecrate provinces: +{N} tax',
      },
    },
  },
  // Blessed levies (B-09d): a company of the realm's own peoples (the discoveries' "humanoid": the four races' soldiers
  // and winged riders; no beasts, monsters or fleets) recruited in a province its consecration list holds musters at the
  // row's grade, not Average, and draws no die for it. "orderOutcome: a realm's alignment musters a recruit at a grade"
  'blessed-levies': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theGrade: {
        value: 'Veteran',
        writtenAs: 'as it is',
        inItsCreedsSection: 'recruited in a consecrated province of yours muster as {N}s',
        inTheIntrosTable: 'raised on holy ground muster as {N}s',
        inTheReportsSummary: 'recruited in a consecrated province muster as {N}s',
        inTheJoinForm: 'recruited on consecrated ground muster as {N}s',
      },
    },
  },
  // Holy defence (B-09d, R-284): a host or a garrison (R-164) of a Divine realm defending a province its consecration
  // list holds fights at a factor, against any attacker, multiplied with the battle's other factors (R-258). "strength:
  // a realm's alignment strengthens its defence of its consecrated ground"
  'holy-defence': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theStrengthDefending: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'defending a consecrated province of yours, fight at {N}',
        inTheIntrosTable: 'fight {N} defending holy ground',
        inTheReportsSummary: 'defending a consecrated province of yours, fight at {N}',
        inTheJoinForm: 'fight {N} defending holy ground',
      },
    },
  },
  // Smite the Unholy (B-09d, R-290): a host or a garrison (R-164) of a Divine realm fights at a factor against the
  // forces of an Evil realm, and at a greater one against an Undead realm's, attacking or defending; "Evil forces" are
  // the forces of a realm of that creed (a neutral guard has none). Among the side's whole-force factors, multiplied
  // with the others (R-258). "strength: a realm's
  // alignment smites its foe"
  'smite-the-unholy': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theCreedsItActsAgainst: ['Evil', 'Undead'],
    theNumbers: {
      theStrengthAgainstEvil: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fight at {N} against the forces of an Evil realm',
        inTheIntrosTable: '{N} against Evil',
        inTheReportsSummary: 'fight at {N} against the forces of an Evil realm',
        inTheJoinForm: '{N} against Evil',
      },
      theStrengthAgainstUndead: {
        value: 1.75,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'and at {N} against an Undead realm',
        inTheIntrosTable: '{N} against Undead',
        inTheReportsSummary: 'and at {N} against an Undead realm',
        inTheJoinForm: '{N} against Undead',
      },
    },
  },
  // a Divine realm on crusade (B-09d, R-285): its host or garrison (R-164) fights at a factor against the forces of a
  // realm it crusades against (Proclaim Crusade), while they are at war, attacking or defending. In Smite the Unholy's
  // stage: against a foe both reach only the better counts, never their product. "strength: a realm's alignment smites
  // its foe"
  'a-divine-realms-hosts-on-crusade': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theStrengthOnCrusade: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fight at {N} against the forces of the realm crusaded against',
        inTheIntrosTable: 'your armies fight it at {N}',
        inTheReportsSummary: 'fight at {N} against the forces of the realm crusaded against',
        inTheJoinForm: 'your armies fight it at {N}',
      },
    },
  },
  // the Hounds of God (B-09e, R-299, R-300): a hero serving a Divine realm who chases or Encounters a hero of a realm it
  // crusades against always catches him: the catch roll can't fail, and the quarry's Vanish doesn't stop him
  // (Invisibility, a quarry who left no track, his ranks and the king's rule still do). "aHerosStanding: a realm's
  // alignment lets its hero always catch his quarry"
  'hounds-of-god': { howItIsUsed: 'always on', alignment: 'Divine', theNumbers: {} },
  // the Last Rites (B-09e, R-303): every company killed in a battle in a province that was a Divine realm's consecrated
  // ground as the battle began leaves no grave, on either side; graves already there stay. "fate: a realm's alignment
  // lays the dead of its holy ground to rest"
  'the-last-rites': { howItIsUsed: 'always on', alignment: 'Divine', theNumbers: {} },
  // Holy wrath (B-09e, R-299, R-301, R-302): in every fight between a hero serving a Divine realm and a hero of a realm it
  // crusades against (the duel before a battle too), he fights at his Melee plus levels, within 9, even trained past 5
  // (R-433, an exception to R-261), and each
  // of his melee blows does a share more harm, rounded up, before the cap at half the target's most HP (R-248); arrows
  // are unchanged. "aHerosStanding: a realm's alignment fills its hero with holy wrath against his foe"
  'holy-wrath': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theMeleeLevelsHigher: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'he fights at his Melee +{N}, even trained past 5',
        inTheIntrosTable: 'fight its heroes at Melee +{N}',
        inTheReportsSummary: 'he fights at his Melee +{N}, even trained past 5',
        inTheJoinForm: 'fight its heroes at Melee +{N}',
      },
      theShareOfHarmMore: {
        value: 25,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'each of his melee blows does {N} more harm',
        inTheIntrosTable: 'blows {N} harder',
        inTheReportsSummary: 'each of his melee blows does {N} more harm',
        inTheJoinForm: 'blows {N} harder',
      },
    },
  },
  // each creed's chance of fanatical zeal: before each battle a side rolls for it, and on a success fights at the
  // strength of zeal (P1-19au1). The books state that strength once among the creeds, in the Divine entry ("zeal = your
  // force fights at ×1.30"), so the Divine row holds it, and every creed's zeal (and a realm of none) fights at it. A
  // Divine realm's own zeal is 0 (B-09d): the books write it in the creed's heading ("zeal 0%"); its discoveries' share
  // (Sacred Oaths) is then the whole chance (R-262)
  'zeal-of-a-divine-realm': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Divine — zeal {N}' },
      theStrengthOfZeal: {
        value: 1.3,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'zeal = your force fights at {N}0 for that battle',
      },
    },
  },
  // a Good realm's zeal is 0 (B-09b): the books write it in the creed's heading ("zeal 0%"); its discoveries' share
  // (Righteous Fervour) is then the whole chance (R-262)
  'zeal-of-a-good-realm': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Good — zeal {N}' },
    },
  },
  // a Druidic realm's zeal is 0 (B-09i, R-351): the books write it in the creed's heading ("zeal 0%"); its discoveries'
  // share is then the whole chance (R-262)
  'zeal-of-a-druidic-realm': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Druidic — zeal {N}' },
    },
  },
  // a Neutral realm's zeal is 0 (B-09k item 1): the books write it in the creed's heading ("zeal 0%"); its discoveries'
  // share (War Chants, for an Orcish Neutral realm attacking) is then the whole chance (R-262). A realm of no creed, and
  // a creed no row holds, read this row (the runner's default)
  'zeal-of-a-neutral-realm': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Neutral — zeal {N}' },
    },
  },
  // a Pagan realm's zeal is 0 (B-09j item 1): the books write it in the creed's heading ("zeal 0%"); its discoveries'
  // share (Blood Runes) is then the whole chance (R-262)
  'zeal-of-a-pagan-realm': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Pagan — zeal {N}' },
    },
  },
  // an Evil realm's zeal is 0 (B-09f): the books write it in the creed's heading ("zeal 0%"); its discoveries' share is
  // then the whole chance (R-262)
  'zeal-of-an-evil-realm': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Evil — zeal {N}' },
    },
  },
  // the Undead's zeal is 0: the books write it in the creed's heading ("zeal 0%"), and its entry "No zeal roll". Its
  // discoveries add none either (R-213: War Chants gives an Undead realm nothing)
  'zeal-of-an-undead-realm': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    itsDiscoveriesAddNoZeal: true,
    theNumbers: {
      theChanceOfZeal: { value: 0, writtenAs: 'as a percentage', inItsCreedsSection: 'Undead — zeal {N}' },
    },
  },
  // an Evil realm's savage fury (B-09f, R-313): a force of the realm with any Monster in it, a garrison with no hero
  // too, fights at one factor attacking and another defending, no roll, multiplied with the battle's others (R-258)
  'savage-fury': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {
      theStrengthAttacking: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fights at {N} attacking',
        inTheIntrosTable: 'a force with a Monster fights {N} attacking',
        inTheReportsSummary: 'a force with any of them in it fights at {N} attacking',
        inTheJoinForm: 'lifts the whole force to {N} attacking',
      },
      theStrengthDefending: {
        value: 1.25,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'and {N} defending',
        inTheIntrosTable: '{N} defending',
        inTheReportsSummary: 'and {N} defending',
        inTheJoinForm: '{N} defending',
      },
    },
  },
  // an Evil realm's Dominion of the Pits (B-09f): its force fights at a factor attacking a Monster province no realm
  // holds, or defending a Monster province the realm holds (a garrison too), multiplied with Savage Fury's (R-258)
  'dominion-of-the-pits': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {
      theStrengthInMonsterCountry: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection:
          'Dominion of the Pits: attacking a Monster province no realm holds, or defending a Monster province you hold, your forces fight at {N}',
        inTheIntrosTable: '{N} attacking an unclaimed Monster province or defending its own',
        inTheReportsSummary:
          'Dominion of the Pits: your forces fight at {N} attacking a Monster province no realm holds, or defending a Monster province of yours',
        inTheJoinForm: 'fights at {N} in Monster country',
      },
    },
  },
  // an Evil realm's Tribute of Fear (B-09f, R-315): each Early Winter, each province its Terror grips that it doesn't
  // hold pays it gold: the holder pays (never below 0), and the realm gains it even from an empty treasury; a province
  // no realm holds gives it from nowhere
  'tribute-of-fear': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {
      theGoldEachProvincePays: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection:
          'Tribute of Fear: each Early Winter, each province your Terror grips that you do not hold pays you {N}g',
        inTheIntrosTable: 'each province under your Terror pays you {N}g a turn',
        inTheReportsSummary:
          'Tribute of Fear: each Early Winter, each province your Terror grips that you do not hold pays you {N}g',
        inTheJoinForm: 'each terrorised province pays you {N}g a turn',
      },
    },
  },
  // an Evil realm's Casting down the altars (B-09f, R-045's note): when its column takes a consecrated province, one
  // of its companies, drawn by lot from those that can rise, rises one quality tier
  'casting-down-the-altars': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {},
  },
  // an Evil realm's Beast-masters (B-09f, R-103, R-304): a hero of the realm with Druid 1 or more leads more Creature
  // and Monster companies than his Druid level; with Druid 0 he leads none, as in every realm
  'the-beast-masters-of-an-evil-realm': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theNumbers: {
      theMoreBeastsAHeroLeads: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Beast-masters: from Druid 1, each hero of yours leads {N} more',
        inTheIntrosTable: 'Beast-masters: {N} more from Druid 1',
        inTheReportsSummary: 'Beast-masters: from Druid 1, each hero of yours leads {N} more',
        inTheJoinForm: 'lead {N} more beasts than their Druid',
      },
    },
  },
  // an Undead realm's the dead fear nothing (B-09g, R-325): in a host its king or any of its heroes leads, each skeletal
  // company fights at a factor, multiplied with the battle's other factors (R-258), no roll; the living companies
  // beside them don't, and a garrison with no leader gets none
  'the-dead-fear-nothing': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theNumbers: {
      theStrengthOfASkeletalCompany: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'each skeletal company fights at {N}',
        inTheIntrosTable: 'Skeletal companies fight {N} when led',
        inTheReportsSummary: 'each skeletal company fights at {N}',
        inTheJoinForm: 'skeletal companies fight at {N} when led',
      },
      // B-09h item 6: each blighted province the realm holds lifts the factor by a share, up to the most
      theShareOfABlightedProvince: {
        value: 0.05,
        writtenAs: 'as it is',
        inItsCreedsSection: 'and {N} more for each blighted province you hold',
        inTheReportsSummary: 'and {N} more for each blighted province you hold',
      },
      theMostStrength: {
        value: 2,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'up to {N}',
        inTheReportsSummary: 'up to {N}',
      },
    },
  },
  // an Undead realm's Grave Goods (B-09h item 6): each Early Winter, each blighted province the realm holds pays it
  // gold, beside its tax. Asked on plain values (rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-
  // blighted-land-it-holds.ts) by the turn's Early Winter and the realm's report
  'grave-goods': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theNumbers: {
      theGoldOfABlightedProvince: {
        value: 5,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Grave Goods: each Early Winter, each blighted province you hold pays you {N}g',
        inTheRulebooksParagraphOnGold: 'Grave Goods, {N}g from each blighted province it holds',
        inTheIntrosTable: 'each blighted province pays you {N}g a turn',
        inTheReportsSummary: 'Grave Goods: each Early Winter, each blighted province you hold pays you {N}g',
        inTheJoinForm: 'each blighted province pays you {N}g a turn',
      },
    },
  },
  // an Undead realm's Lichdom (B-09h item 7, R-342, R-343): its king who falls is not succeeded while he waits; at the
  // start of the next turn he rises at the barrow the realm holds nearest where he fell, as Divine Grace returns a hero;
  // with no barrow held then, the heir is crowned. Asked on plain values (rules-on-plain-values/lichdom-an-undead-king-
  // who-falls-rises-at-the-nearest-barrow-his-realm-holds.ts) by the hero's death and both parts of the new turn
  lichdom: {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theNumbers: {
      // the turns after the one he fell in, at whose start he rises
      theTurnsUntilTheRise: {
        value: 1,
        writtenAs: 'as the turn it lasts until',
        inItsCreedsSection: 'he rises at the start of {N}',
      },
      theShareOfHealthHeRisesWith: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'at {N} health, without armies or items',
        inTheReportsSummary: 'at {N} health',
      },
    },
  },
  // the soul taken (B-09h item 8, R-344 to R-348): a Divine realm's hero slain by a hero of an Undead realm, by his own
  // blow or spell, is bound until the Undead king falls; Divine Grace and every Resurrect pass him by meanwhile. Read in
  // src/engine/rules-on-plain-values/. The books state no number for it
  'the-soul-is-taken': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // the fallen rise Undead (batch C item 8, R-489): a fallen hero any hero of an Undead realm raises by Resurrect rises
  // Undead, whatever his creed was. Read in src/engine/rules-on-plain-values/. The books state no number for it
  'the-fallen-rise-undead': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // Desecrate (B-09h item 9, R-349): a consecrated province an Undead realm takes is never holy again, by any route, and
  // one living company of the host that took it, drawn by lot, rises a tier. Read in src/engine/rules-on-plain-values/.
  // The books state no number for it
  desecrate: { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },

  // a Good realm's Shield of the Realm (B-09b; Righteous Defence's +10% before it): every company stationed in a
  // province its realm owns with no hero leading it (the owner's "garrisoned": R-472), draws a share of its wage, the half golds
  // carried from company to company as the war-spoils' are, never below the least wage; and the realm's defenders of a
  // province it owns fight at a factor, multiplied with the battle's other factors (R-258)
  'shield-of-the-realm': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theShareOfTheWagePaid: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection:
          'Shield of the Realm: companies stationed in a province you own with no hero leading them draw {N} wages',
        inTheIntrosTable: 'companies garrisoned in your own provinces draw {N} wages',
        inTheReportsSummary:
          'Shield of the Realm: companies stationed in a province you own with no hero leading them draw {N} wages',
        inTheJoinForm: 'companies garrisoned in your own provinces draw {N} wages',
      },
      theLeastWage: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'never below {N}g a company',
      },
      theStrengthDefending: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'when it is attacked, fight at {N} in its defence',
        inTheIntrosTable: 'fight {N} defending them',
        inTheReportsSummary: 'when it is attacked, fight at {N} in its defence',
        inTheJoinForm: 'fight {N} defending them',
      },
      // (R-264) a host of the realm on the Defend order rides out to a province of the realm under attack this many
      // provinces away, a march of one move point a province, never through a province where an enemy host stands
      theProvincesADefendRidesOut: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection:
          'a host of yours on the Defend order answers an attack on a province of yours as far as {N} provinces away',
        inTheIntrosTable: 'a host on Defend answers an attack on your land as far as {N} provinces away',
        inTheReportsSummary:
          'a host of yours on Defend answers an attack on one of your provinces as far as {N} provinces away',
        inTheJoinForm: 'a host on Defend answers an attack on your land as far as {N} provinces away',
      },
    },
  },
  // a Good realm's alignment skill (B-09b): every hero serving a Good realm (R-260) with at least one trained level of
  // Tactical counts it a level higher, as an item's bonus counts, within its ceiling of 5; his trained level stays, so
  // no mastery comes of it (R-261). "aHerosStanding: a realm's alignment raises the level a hero's skill counts at"
  'good-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theSkillItRaises: 'tactical',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'it counts {N} level higher, up to the usual limit of 5',
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: 'it counts {N} level higher, up to the usual limit of 5',
        inTheJoinForm: 'trained Tactical counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // a Divine realm's alignment skill (B-09d, R-280): as Good's, for White Magic. Every hero serving a Divine realm with
  // at least one trained level of White counts it a level higher, as an item's bonus counts, within a school's ceiling
  // of 9; his trained level stays, so no mastery comes of it (R-261), and a spell's required level reads his trained
  // level. A Divine king's first White 1 counts 2 (R-280). "aHerosStanding: a realm's alignment raises the level a
  // hero's skill counts at"
  'divine-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theSkillItRaises: 'white',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: "it counts {N} level higher, as an item's bonus does",
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: "it counts {N} level higher, as an item's bonus does",
        inTheJoinForm: 'trained White Magic counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // an Undead realm's alignment skill (B-09g, R-330): as Divine's, for Necromancy. Every hero serving an Undead realm with
  // at least one trained level of Necromancy counts it a level higher, as an item's bonus counts, in every reading of
  // the skill (the graves Skeletal Armies raises, its chance to cast); his trained level stays, so no mastery comes of
  // it (R-261). An Undead king's first Necromancy 1 counts 2. "aHerosStanding: a realm's alignment raises the level a
  // hero's skill counts at"
  'undead-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theSkillItRaises: 'necromancy',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: "it counts {N} level higher, as an item's bonus does",
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: "it counts {N} level higher, as an item's bonus does",
        inTheJoinForm: 'trained Necromancy counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // the standing dead (B-09h, R-341): at the turn's end every skeletal company in a barrow or blighted province its
  // realm (of this alignment) holds keeps with no necromancer, a garrison and a host led by a hero with no Necromancy
  // alike; everywhere else the dead still need a master. Asked on plain values
  // (rules-on-plain-values/the-standing-dead-skeletal-companies-that-keep-in-a-barrow-or-blighted-province.ts) by the
  // crumbling after the phases
  'the-standing-dead': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theNumbers: {},
  },
  // the barrow dead (B-09h, R-336, R-337): at the new turn each barrow a realm of its alignment holds tops its graves up
  // to the row's count (a humanoid province's, or a creature or monster one's), never taking any away, each new grave a
  // company of the row's quality, of a kind drawn by lot from those its province recruits (garrisons and fleets left
  // out); graves never rot in a barrow province, whoever holds it. Asked on plain values
  // (src/engine/world/the-barrow-dead-graves-that-keep-and-fill-in-a-barrow.ts) at the new turn's graves step
  'the-barrow-dead': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theQualityOfItsDead: 'Average',
    theNumbers: {
      theGravesOfAHumanoidBarrow: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'tops its graves up to {N} Average companies',
      },
      theGravesOfAWildBarrow: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'a creature or monster barrow to {N}',
      },
    },
  },
  // barrows strengthen the necromancers (B-09h, R-335): each barrow an Undead realm holds adds a level to the Necromancy
  // of each of its heroes who has trained it to the row's least level, on top of the alignment skill's, as an item's
  // bonus counts, in every reading of the skill; the level counts at most the skill's ceiling, 9, every bonus included
  // (theLevelAHerosSkillCountsAt). "aHerosStanding: a realm's alignment raises the level a hero's skill counts at",
  // handed the barrows his realm holds
  'barrows-strengthen-the-necromancers': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theSkillItRaises: 'necromancy',
    theNumbers: {
      theLevelsABarrowAdds: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'each barrow you hold adds {N} level more',
        inTheIntrosTable: 'each barrow held adds {N} more',
        inTheReportsSummary: 'each barrow you hold adds {N} level more',
        inTheJoinForm: 'each barrow held adds {N} more',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // a Good realm's Fellowship of the Table (B-09c1): a hero of a Good realm (R-260) is stronger with his companions
  // beside him, the other living heroes of his realm and of its allies in his province (R-268, theCompanionsOfAHero).
  // In a battle, each companion who has trained Tactical to the row's least level adds its levels to the commander's
  // Tactical, as an item's bonus counts, within Tactical's ceiling of 5 (R-261, R-267). "aHerosStanding: a realm's
  // alignment raises the level a hero's skill counts at", in a battle. Its other parts (a duel, a lair, a Rest) add their
  // numbers here.
  'fellowship-of-the-table': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theSkillItRaises: 'tactical',
    theSkillItRaisesAgainstALairsGuardians: 'melee',
    theNumbers: {
      theLeastTacticalOfACompanion: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'each companion of his with Tactical {N} or more',
        inTheIntrosTable: 'each companion with Tactical {N} or more',
        inTheReportsSummary: 'each companion of his with Tactical {N} or more',
        inTheJoinForm: 'each companion with Tactical {N} or more',
      },
      theLevelsEachCompanionAdds: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: "adds {N} to the commander's Tactical, up to the usual limit of 5",
        inTheIntrosTable: "adds {N} to the commander's Tactical",
        inTheReportsSummary: "adds {N} to the commander's Tactical, up to the usual limit of 5",
        inTheJoinForm: "adds {N} to the commander's Tactical",
      },
      // (R-269) a hero struck down in any fight with another hero, a companion beside him, is carried off with these
      // hit points instead of dying, after Battlefield Surgery's roll
      theHitPointsHeIsCarriedOffWith: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'his companions carry him off the field with {N} HP',
        inTheIntrosTable: 'his companions carry him off the field with {N} HP',
        inTheReportsSummary: 'his companions carry him off the field with {N} HP',
        inTheJoinForm: 'his companions carry him off the field with {N} HP',
      },
      // (R-270) against a lair's guardians, this share of the effective Melee of his best companion (items and auras
      // included), rounded up, counts on top of his own, as an item's bonus counts, within Melee's ceiling of 9
      theShareOfHisBestCompanionsMeleeHeAdds: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: "against a lair's guardians, he adds {N} the Melee of his best companion",
        inTheIntrosTable: "against a lair's guardians he adds {N} his best companion's Melee",
        inTheReportsSummary: "against a lair's guardians, he adds {N} the Melee of his best companion",
        inTheJoinForm: "against a lair's guardians he adds {N} his best companion's Melee",
      },
      // (R-271) a Rest he takes with a companion beside him heals this many times the whole heal (after every other
      // raise), held to his most HP
      theFactorOfARestWithACompanion: {
        value: 2,
        writtenAs: 'as a multiple',
        inItsCreedsSection: 'a Rest he takes with a companion beside him heals {N}',
        inTheIntrosTable: 'a Rest with a companion heals {N}',
        inTheReportsSummary: 'a Rest he takes with a companion beside him heals {N}',
        inTheJoinForm: 'a Rest with a companion heals {N}',
      },
      // (R-269) and he loses this many of his magic items, at random, to the hero who struck him down
      theItemsHeLoses: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'he loses {N} of his magic items, chosen at random',
        inTheIntrosTable: 'he loses {N} magic item',
        inTheReportsSummary: 'he loses {N} of his magic items, chosen at random',
      },
    },
  },
  // a Good realm's Victor's Choice (B-09b): each of its heroes (R-260) sets one of THE_VICTORS_CHOICES on his plan, and
  // after each battle he wins as his side's commander it acts. Mercy: of the beaten companies that survive and drop a
  // quality step, the best (the highest quality before the drop, then the highest recruit price) joins him at a share
  // of its recruit price, rounded up, as many a battle as the row says, at the quality it dropped to; with no room in
  // his beast command or too little gold in his realm it is not taken. Parole: his realm earns gold for each such
  // company. Tend the Wounded: the best of his side's companies the battle destroyed lives, a step lower (a Green one
  // stays Green). A company that can't drop a step never counts. A hero with no choice set takes Parole (R-265).
  // "fate: a realm's alignment gives its victor his choice after a battle"
  'the-victors-choice': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theShareOfTheRecruitPriceMercyCosts: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'joins him for {N} its recruit price',
        inTheIntrosTable: 'joins him for {N} its price',
        inTheReportsSummary: 'joins him for {N} its recruit price',
        inTheJoinForm: 'joins him for {N} its price',
      },
      theCompaniesMercyTakesABattle: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'Only {N} company joins him a battle',
      },
      theGoldOfAParole: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'each beaten company that survives and drops a step pays your realm {N}g',
        inTheIntrosTable: 'or {N}g for each beaten company',
        inTheReportsSummary: 'Parole: each beaten company that drops a step pays your realm {N}g',
        inTheJoinForm: 'or {N}g for each beaten company',
      },
    },
  },
  // a Druidic realm's Home of the Wild (B-09i, R-352): its whole force, every company, fights at a factor in a forest
  // or jungle province, attacking or defending, a garrison with no hero too, among the side's force-wide factors
  // (R-258); a Druidic hero serving another realm brings nothing
  'home-of-the-wild': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theStrengthInForestAndJungle: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection:
          'Home of the Wild: in a forest or jungle province every company of yours fights at {N}, attacking or defending, a garrison with no hero too',
        inTheIntrosTable: 'every company fights {N} in forest and jungle',
        inTheReportsSummary:
          'in a forest or jungle province every company of yours fights at {N} strength, attacking or defending, a garrison with no hero too',
        inTheJoinForm: 'Every company of yours fights at {N} in forest and jungle',
      },
    },
  },
  // a Druidic realm's The beasts are yours (B-09i, R-353, R-354): its force fights at a factor attacking a Creature
  // province no realm holds (the wild's folk, its first beast a Creature), the mirror of Dominion of the Pits' Monster
  // country; multiplied with Home of the Wild's (R-258); the battle and its end are as before
  'the-beasts-are-yours': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theStrengthInCreatureCountry: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection:
          'The beasts are yours: attacking a Creature province no realm holds, your forces fight at {N}',
        inTheIntrosTable: '{N} attacking an unclaimed Creature province',
        inTheReportsSummary:
          'The beasts are yours: your forces fight at {N} attacking a Creature province no realm holds',
        inTheJoinForm: 'fights at {N} attacking an unclaimed Creature province',
      },
    },
  },
  // Beast mastery (B-09i, R-355): each level of Druid a leader holds above a Creature's or Monster's need lifts it a
  // share, the larger when his realm is Druidic, always to the most it lifts, his Druid counted to a level; read by the
  // shared rule on plain values (druidMasteryGainOver), which every realm's leader asks
  'beast-mastery': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theShareALevelUnderADruidicLeader: {
        value: 40,
        writtenAs: 'as a percentage',
        inItsCreedsSection:
          "Beast mastery: each level of Druid your commander holds above a Creature's or Monster's need adds +{N} to it",
        inTheIntrosTable: 'beasts +{N} a Druid level over their need',
        inTheReportsSummary:
          "Beast mastery: each level of Druid your commander holds above a beast's need adds +{N} to it",
        inTheJoinForm: 'each level of Druid above the need of a beast adds +{N} to it',
      },
      theShareALevelUnderAnyOtherLeader: {
        value: 20,
        writtenAs: 'as a percentage',
        inItsCreedsSection: '(+{N} under a commander of any other realm)',
      },
      theMostItLifts: {
        value: 100,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'up to +{N}, his Druid',
        inTheReportsSummary: 'to it, up to +{N}',
      },
      theLevelDruidIsCountedTo: {
        value: 9,
        writtenAs: 'as it is',
        inItsCreedsSection: 'his Druid counted to {N}',
      },
    },
  },
  // a Druidic realm's alignment skill (B-09i, R-356): as Undead's, for Druid. Every hero serving a Druidic realm with at
  // least one trained level of Druid counts it a level higher, to 9, in every reading of the skill, and for Druid alone
  // in its masteries too (Druid 6, Druid 8, Awaken Grove, Wild Calling: theDruidAMasteryReads). "aHerosStanding: a
  // realm's alignment raises the level a hero's skill counts at"
  'druidic-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theSkillItRaises: 'druid',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'it counts {N} level higher, up to 9, in every reading, its masteries too',
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: 'it counts {N} level higher, up to 9, its masteries too',
        inTheJoinForm: 'trained Druid counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // a Pagan realm's alignment skill (B-09j item 12, R-385): as Undead's, for Explorer. Every hero serving a Pagan realm
  // with at least one trained level of Explorer counts it a level higher, as an item's bonus counts, in every reading of
  // the skill (the share an Explore maps, a march's), never past the level a skill counts at (5); his trained level
  // stays, so no mastery comes of it (R-261). A Pagan king's first Explorer 1 counts 2. "aHerosStanding: a realm's
  // alignment raises the level a hero's skill counts at"
  'pagan-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theSkillItRaises: 'explorer',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheJoinForm: 'trained Explorer counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // a Neutral realm's alignment skill (B-09k item 3): as Pagan's, for Sage. Every hero serving a Neutral realm with at
  // least one trained level of Sage counts it a level higher, as an item's bonus counts, in every reading of the skill
  // (a Research's chance, the bots' choice of a scholar), never past the level a skill counts at (5); his trained level
  // stays, so the masteries read it (R-261). A Neutral king's first Sage 1 counts 2. "aHerosStanding: a realm's
  // alignment raises the level a hero's skill counts at"
  'neutral-alignment-skill': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theSkillItRaises: 'sage',
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheIntrosTable: 'once trained, counts {N} level higher',
        inTheReportsSummary: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheJoinForm: 'trained Sage counts {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained it to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained it to level {N} or more',
      },
    },
  },
  // Guilds (B-09l item 1, R-399): as the alignment skill, for Spy and Thief. Every hero serving a Neutral realm with at
  // least one trained level of either counts it a level higher, as an item's bonus counts, in every reading of the skill,
  // never past the level a skill counts at (5); his trained level stays, so the masteries read it (R-261). And the chance
  // of each rise in either is multiplied by its factor, in the field (trySkillGain, within its cap) and by Practice.
  // "aHerosStanding: a realm's alignment raises the level a hero's skill counts at" and "aHerosStanding: a realm's
  // alignment multiplies the chance a hero's skill rises"
  guilds: {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theSkillsItRaises: ['spy', 'thief'],
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheIntrosTable: 'once trained, count {N} level higher',
        inTheReportsSummary: "it counts {N} level higher, as an item's bonus does, up to 5",
        inTheJoinForm: 'trained Spy and Thief count {N} level higher',
      },
      theLeastTrainedLevel: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'for each hero of yours who has trained either to level {N} or more',
        inTheReportsSummary: 'for each hero of yours who has trained either to level {N} or more',
      },
      theFactorOfARise: {
        value: 2,
        writtenAs: 'as a multiple',
        inItsCreedsSection: 'the chance of each rise in either is {N}',
        inTheIntrosTable: 'and rise at {N} the chance',
        inTheReportsSummary: 'the chance of each rise in either is {N}',
        inTheJoinForm: 'rise at {N} the chance',
      },
    },
  },
  // a Neutral realm's Open ranks (B-09k item 4, R-387, R-388): each humanoid company of the realm, led by its king or a
  // hero or in a garrison with no hero, fights at the row's factor whatever its race and the king's, in place of the kin
  // rule's two factors and the rival kin's (theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt); and its commanders lead
  // any humanoid race with no Druid (druIdPenaltyMult). Creatures and Monsters need their Druid as anyone's
  'open-ranks': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theStrengthOfAHumanoidCompany: {
        value: 1.2,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'every humanoid company of yours fights at {N}',
        inTheIntrosTable: 'Open ranks: every humanoid company fights {N}',
        inTheReportsSummary: 'every humanoid company of yours fights at {N}',
        inTheJoinForm: 'every humanoid company fights at {N}',
      },
    },
  },
  // a Druidic realm's Beast-friend (B-09i, R-357): the rule of Evil's Beast-masters (theMostBeastsALeaderLeads): a hero
  // of the realm with Druid 1 or more (as it counts, R-356) leads more Creature and Monster companies than his Druid
  // allows; with Druid 0 he leads none
  'beast-friend': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theMoreBeastsAHeroLeads: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Beast-friend: from Druid 1, each hero of yours leads {N} more',
        inTheIntrosTable: 'Beast-friend: {N} more from Druid 1',
        inTheReportsSummary: 'Beast-friend: from Druid 1, each hero of yours leads {N} more',
        inTheJoinForm: 'lead {N} more beasts than their Druid',
      },
    },
  },
  // a Druidic realm's The Wood Provides (B-09i, R-358, R-359): the Creature companies (never a Monster) of a host of the
  // realm standing in a forest or jungle province as the turn ends draw the Druid's half wage, never a second half;
  // a garrison is no host. Asked on plain values (doesTheWoodProvideForACompany) by Early Winter, the report, the army
  // card, the ledger and the bots' upkeep
  'the-wood-provides': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {},
  },
  // a Druidic realm's Healers' fees (B-09i item 8): each Early Winter, each hero of the realm in a humanoid province
  // (neither the wild's nor the sea), whoever holds it, earns it his Druid as it counts (R-356) over the row's levels,
  // rounded up; none in a consecrated province, one under any Terror, or a blighted one. Asked on plain values
  // (theHealersFeeAHeroEarns) by Early Winter and the report
  'healers-fees': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theDruidLevelsOfAGoldPiece: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: '1g for each {N} levels of his Druid, rounded up',
        inTheIntrosTable: '1g a turn for each {N} Druid levels',
        inTheReportsSummary: '1g for each {N} levels of his Druid, rounded up',
        inTheJoinForm: '1g a turn for each {N} Druid levels',
      },
    },
  },
  // a Druidic realm's Green healing (B-09i item 9, R-360): at the turn's end, each living hero of the realm standing in a
  // forest or jungle province regains a share of his most health, rounded up, never past full. Asked on plain values
  // (theHpGreenHealingGivesAHero) after the phases
  'green-healing': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theNumbers: {
      theShareOfHisMostHpItHeals: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'regains {N} his most hit points',
        inTheIntrosTable: 'heals {N} his most HP',
        inTheReportsSummary: 'regains {N} his most hit points',
        inTheJoinForm: 'heals {N} his most HP',
      },
    },
  },
  // a Pagan realm's Rite of Awakening (B-09j item 2, R-366 to R-369): a rite of Perform Rite (R-366), not an order of
  // its own. A hero of the realm in a province it holds wakes its ritual site, found or not (R-367), for the row's
  // price; the site is then sacred to the realm (the feature's `sacredTo`), woken once (R-368), and pays the realm it
  // is sacred to the row's gold every turn with the taxes, whoever holds the province (R-369). Asked on plain values
  // (the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts) by the rite, Early Winter, the report, the order form
  // and the bots
  'the-rite-of-awakening': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      thePrice: {
        value: 5,
        writtenAs: 'as it is',
        inItsCreedsSection: 'wakes its ritual site for {N}g',
        inTheIntrosTable: 'wake the ritual site of a province you hold for {N}g',
        inTheReportsSummary: 'wakes its ritual site for {N}g',
        inTheJoinForm: 'wakes the ritual site of a province you hold for {N}g',
      },
      theGoldAWokenSitePays: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'pays you {N}g every turn',
        inTheIntrosTable: '{N}g every turn',
        inTheReportsSummary: 'pays you {N}g every turn',
        inTheJoinForm: '{N}g every turn',
      },
    },
  },
  // a Pagan realm's Rite of Supplanting (B-09j item 3, R-371): a rite of Perform Rite (R-366). A hero of the realm in a
  // province it holds takes over the woken ritual site there, sacred to another Pagan realm that is not its ally, for
  // the row's price; the site is then sacred to his realm. Asked on plain values
  // (the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts) by the rite, the order form and the bots
  'the-rite-of-supplanting': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      thePrice: {
        value: 5,
        writtenAs: 'as it is',
        inItsCreedsSection: 'makes it sacred to your realm for {N}g',
        inTheIntrosTable: 'take one sacred to a Pagan realm not your ally for {N}g',
        inTheReportsSummary: 'makes it sacred to your realm for {N}g',
        inTheJoinForm: 'takes one sacred to a Pagan realm not your ally for {N}g',
      },
    },
  },
  // a Pagan realm's Rite of the Ley (B-09j item 9, R-380, R-381): a rite of Perform Rite (R-366), free. A hero of the realm
  // at a usable ritual site steps with his host to another usable site, whoever holds it, and arrives as a march would.
  // Asked on plain values (the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts) by the rite, the report, the order
  // form and the bots
  'the-rite-of-the-ley': { howItIsUsed: 'always on', alignment: 'Pagan', theNumbers: {} },
  // a Pagan realm's ancestors' watch (B-09j item 11, R-384): the realm sees where each hero who served it when he died
  // lies (his grave's province) and each province beside it, as if a hero of its own stood in each, until he is raised
  // or the realm falls (src/engine/sight/the-ancestors-watch-a-pagan-realm-keeps-where-its-heroes-fell.ts, which the
  // realm's view reads)
  'the-ancestors-watch': { howItIsUsed: 'always on', alignment: 'Pagan', theNumbers: {} },
  // a Pagan realm's Favour of the Old Gods (B-09j items 4 and 15, R-372, R-373): its Favour is 1 for each province it
  // holds whose ritual site it has found, and 1 more for each of those whose site is woken and sacred to it; every company of the
  // realm, attacking or defending, a garrison with no hero too, fights at ×(1 + the row's share × Favour), no cap,
  // among the side's whole-force factors. Favour is asked on plain values (theFavourOfTheOldGods) by both battles,
  // the bots and the report
  'favour-of-the-old-gods': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      theShareAPointOfFavourAdds: {
        value: 10,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'fights {N} stronger for each point of Favour',
        inTheIntrosTable: '+{N} strength a point of Favour',
        inTheReportsSummary: 'fights {N} stronger for each point of Favour',
        inTheJoinForm: '+{N} strength a point of Favour',
      },
    },
  },
  // a Pagan realm's Ground of the Old Gods (B-09j item 5, R-374): defending a province it holds that holds a ritual
  // site, its companies fight at the row's factor or at their Favour's, whichever is higher, in place of Favour there;
  // every other factor still multiplies
  'ground-of-the-old-gods': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      theLeastFactorDefendingItsRitualSite: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'at least {N} defending',
        inTheIntrosTable: 'at least {N} defending',
        inTheReportsSummary: 'at least {N} defending',
        inTheJoinForm: 'at least {N} defending',
      },
    },
  },
  // The League hires best (B-09k item 5, in the 2g discount's place): a Neutral realm hires a mercenary band at its share
  // of the going rate, rounded down and never under 1g, before the discoveries' cuts (still never under 1g); the band
  // joins it the tiers higher (an Elite band stays Elite). It draws its full wage after (R-389).
  'the-league-hires-best': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theShareOfThePrice: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'a mercenary band costs you {N} the going rate',
        inTheReportsSummary: 'a mercenary band costs you {N} the going rate',
      },
      theTiersHigher: {
        value: 1,
        writtenAs: 'as a word',
        inItsCreedsSection: 'joins you {N} quality tier higher',
        inTheReportsSummary: 'joins you {N} quality tier higher',
      },
    },
  },
  // The bands come to the League (B-09k item 7, R-390): at the turn's end a land mercenary band that does not retire
  // steps one province along the shortest way over land toward the nearest held capital of a Neutral realm, and waits
  // there to be hired, by anyone; with none it can reach, it wanders as before (the random step)
  'the-bands-come-to-the-league': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {},
  },
  // Deserters turn mercenary (B-09k item 8, R-386): when a Neutral realm's side wins a battle (its garrison with no
  // hero too, R-164), each beaten company that would disband (a Green one that would drop a tier further) becomes a
  // mercenary band in the battle's province, at Green, for any realm to hire; a skeletal company never (R-215)
  'deserters-turn-mercenary': {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {},
  },
  // Condottieri (B-09k item 6, R-393): a company a Neutral realm hires from a mercenary band carries the League's mark
  // for the rest of the game, and fights at a factor, more against a side with a Creature or Monster company in it (a
  // neutral guard's beasts too), multiplied with the battle's other factors (R-258), led or in a garrison. The mark
  // alone decides, whatever realm leads the company later.
  condottieri: {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theStrengthOfAHiredCompany: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fights at {N} for the rest of the game',
        inTheIntrosTable: 'Condottieri: bands you hire fight {N}',
        inTheReportsSummary: 'fights at {N} for the rest of the game',
        inTheJoinForm: 'bands you hire fight at {N}',
      },
      theStrengthAgainstBeasts: {
        value: 1.75,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'at {N} against a side with a Creature or Monster company in it',
        inTheIntrosTable: '{N} against beasts',
        inTheReportsSummary: 'at {N} against a side with a Creature or Monster company in it',
        inTheJoinForm: '{N} against beasts',
      },
    },
  },
  // Divine grace (P1-19ax1, B-09e, batch C item 6): a Divine realm's slain heroes rise at the start of the turn after
  // next, missing a whole turn, and its king at the start of the next turn (R-491; a freed soul counts from its freeing,
  // R-492), at half health on the nearest consecrated province it holds, spending its consecration (the turn's start,
  // 7d; R-009, R-296 to R-298); a waiting king is not succeeded while one stays. Gated by the realm's alignment at the
  // death, the succession and the return. Two exceptions (B-09h): one slain on blighted land never rises by it, and one
  // whose soul an Undead realm's hero took waits until its king falls (the soul taken, R-344 to R-348)
  'divine-grace': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theNumbers: {
      // the turns after the one he fell in, at whose start a hero who isn't king rises (R-491: he misses a whole turn)
      theTurnsUntilTheReturn: {
        value: 2,
        writtenAs: 'as the turn it lasts until',
        inItsCreedsSection: 'returns to life at the start of {N}',
      },
      // the turns after the one he fell in, at whose start the realm's king rises (R-491: the owner's answer 420, 2)
      theTurnsUntilAKingsReturn: {
        value: 1,
        writtenAs: 'as the turn it lasts until',
        inItsCreedsSection: 'king returns sooner, at the start of {N}',
      },
      theShareOfHealthTheFallenRiseWith: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'at {N} health, without armies or items',
      },
    },
  },
  // a Pagan victor's blood harvest (B-09j item 6, R-375): gold for each enemy unit destroyed (the discoveries add theirs
  // to it: Skull Tithe), and for each the chance that one company of the victor's own that can rise rises a tier
  'a-pagan-victors-blood-harvest': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theNumbers: {
      theGoldForEachFoeDestroyed: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Blood Harvest: +{N}g per enemy unit',
        inTheIntrosTable: '+{N} gold per enemy unit',
        inTheReportsSummary: 'Blood Harvest: +{N}g per enemy unit',
        inTheJoinForm: '+{N}g for every enemy unit',
      },
      theChanceACompanyRises: {
        value: 50,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'a {N} chance',
        inTheIntrosTable: 'a {N} chance',
        inTheReportsSummary: 'a {N} chance',
        inTheJoinForm: 'a {N} chance',
      },
    },
  },
  // an Evil realm's Terror (B-09f): every victory of its host lays a stack of it on the battle's province and each
  // neighbour it doesn't hold, and the defenders there fight weaker against it and its allies until the province changes
  // hands (src/engine/battle/evil-terror.ts; its figures are on plain values, which the report reads too)
  terror: { howItIsUsed: 'always on', alignment: 'Evil', theNumbers: {} },
  // an Evil or an Undead realm's declaration of war on a realm it has met stands from the turn's first phase, with no
  // warning (P1-19ax2). Read in src/engine/rules-on-plain-values/, which the player portal shares (the forecast of a
  // march). The books state no number for it
  'war-without-warning-of-an-evil-realm': { howItIsUsed: 'always on', alignment: 'Evil', theNumbers: {} },
  'war-without-warning-of-an-undead-realm': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // the risen dead follow a hand-over to a comrade only if he is Undead himself or serves an Undead realm (P1-19ax2).
  // Read in src/engine/rules-on-plain-values/, which the player portal shares (the forecasts' replay)
  'the-risen-dead-follow-only-the-undead': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // an Undead hero fights as one of the undead in personal combat (what turns or banes the undead strikes him)
  // (P1-19ax2): his own alignment, not his realm's
  'an-undead-hero-is-undead-in-personal-combat': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // the world (P1-19ay1), each read in src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-
  // country-its-first-skills-and-one-realm-a-game.ts: a king, and an heir crowned later, starts with a skill a level more
  'a-divine-king-starts-with-white-magic': {
    howItIsUsed: 'always on',
    alignment: 'Divine',
    theSkillItGives: 'white',
    theNumbers: {
      theLevelsMore: { value: 1, writtenAs: 'as it is', inItsCreedsSection: 'Your king starts with White Magic +{N}' },
    },
  },
  'a-druidic-king-starts-with-druid': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theSkillItGives: 'druid',
    theNumbers: {
      theLevelsMore: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Your king starts with Druid +{N} (heirs too). Your heroes lead Creature',
      },
    },
  },
  'an-evil-king-starts-with-druid': {
    howItIsUsed: 'always on',
    alignment: 'Evil',
    theSkillItGives: 'druid',
    theNumbers: {
      theLevelsMore: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Your king starts with Druid +{N} (heirs too). Your heroes lead Monster',
      },
    },
  },
  'a-pagan-king-starts-with-explorer': {
    howItIsUsed: 'always on',
    alignment: 'Pagan',
    theSkillItGives: 'explorer',
    theNumbers: {
      theLevelsMore: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Your king starts with Explorer +{N} (heirs too)',
      },
    },
  },
  'an-undead-king-starts-with-necromancy': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theSkillItGives: 'necromancy',
    theNumbers: {
      theLevelsMore: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'Your king starts with Necromancy +{N} (heirs too)',
      },
    },
  },
  // an Undead king starts with 2 companies of skeletal Shieldwall Levies besides his realm's own (R-257, B-09g)
  'an-undead-king-starts-with-a-skeletal-company': {
    howItIsUsed: 'always on',
    alignment: 'Undead',
    theNumbers: {
      theCompanies: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: '{N} companies of Skeletal Shieldwall Levies',
        inTheIntrosTable: '{N} skeletal companies',
        inTheReportsSummary: '{N} companies of Skeletal Shieldwall Levies',
        inTheJoinForm: '{N} free skeletal companies',
      },
    },
  },
  // a capital opens beside wild country: a Pagan's beside a primal forest or jungle with ritual stones, a Druidic's
  // beside Creatures, an Evil's beside Monsters (and a Druidic's or an Evil's has its kind within two provinces too)
  'a-pagan-capital-opens-beside-the-ritual-stones': { howItIsUsed: 'always on', alignment: 'Pagan', theNumbers: {} },
  'a-druidic-capital-opens-beside-creatures': { howItIsUsed: 'always on', alignment: 'Druidic', theNumbers: {} },
  // a Druidic realm's home is forest or jungle (B-09a: the sheet of the new alignment abilities' other changes)
  'a-druidic-home-is-forest-or-jungle': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theTerrainsItsHomeIsDealtFrom: ['forest', 'jungle'],
    theNumbers: {},
  },
  'an-evil-capital-opens-beside-monsters': { howItIsUsed: 'always on', alignment: 'Evil', theNumbers: {} },
  // a Druidic wandering hero is dealt the Druid skill if his deal didn't give it him
  'a-druidic-wanderer-knows-the-druids-craft': {
    howItIsUsed: 'always on',
    alignment: 'Druidic',
    theSkillItGives: 'druid',
    theNumbers: {},
  },
  // only one realm a game may be Divine, and one Undead (the join form, read through src/shared/, and the bots' setup;
  // the turn doesn't check it)
  'one-divine-realm-a-game': { howItIsUsed: 'always on', alignment: 'Divine', theNumbers: {} },
  'one-undead-realm-a-game': { howItIsUsed: 'always on', alignment: 'Undead', theNumbers: {} },
  // the six alignment orders (P1-19aw1; Call to Arms went and Swear a Vow came in B-09b, Lend the King's Arm in B-09c1),
  // each given as an order: a hero of a Divine realm consecrates the province he stands in (B-09d: any hero, no longer
  // the king alone), for its price, if his White Magic counts its least level (his realm's alignment skill counted,
  // R-280). The province must be his realm's and border the realm's founding capital while the realm holds it, or a
  // province the realm holds consecrated; never the capital itself (R-281 to R-283). No limit, and not once a turn
  consecrate: {
    howItIsUsed: "a hero's order",
    alignment: 'Divine',
    key: 'consecrate',
    name: 'Consecrate',
    theOtherNamesTheTurnReads: ['consecrate province'],
    theNumbers: {
      thePrice: {
        value: 5,
        writtenAs: 'as it is',
        inItsCreedsSection: 'any hero of yours, {N}g',
        inTheIntrosTable: 'for {N} gold',
        inTheReportsSummary: 'Consecrate for {N}g',
        inTheJoinForm: 'for {N}g each',
      },
      theLeastWhiteMagic: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'White Magic {N} or more',
        inTheReportsSummary: 'White Magic {N} or more',
        inTheJoinForm: 'White Magic {N}+',
      },
    },
  },
  broker: {
    howItIsUsed: "a king's order",
    alignment: 'Neutral',
    key: 'broker',
    name: 'Broker',
    theOtherNamesTheTurnReads: [],
    theNumbers: {
      thePriceOfWordFromAProvince: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'holds, has visited or has explored, for {N}g',
        inTheReportsSummary: 'holds, has visited or has explored, for {N}g',
      },
    },
  },
  // a Neutral realm's Embargo (B-09k item 9; R-391, R-392): the king names a realm his crown has met, for its price;
  // for its turns (this turn's Early Winter and the next ones) that realm collects its share less of its province tax,
  // rounded down, and its Creature and Monster companies cost the factor more to recruit (not their wages). A new
  // Embargo on the same realm starts its turns again; two on one realm don't stack. The king's order for its phase,
  // once a turn (R-256)
  embargo: {
    howItIsUsed: "a king's order",
    alignment: 'Neutral',
    key: 'embargo',
    name: 'Embargo',
    theOtherNamesTheTurnReads: [],
    theNumbers: {
      thePrice: {
        value: 10,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for {N}g, name a realm',
        inTheRulebooksOrdersTable: '{N}g',
        inTheReportsSummary: 'for {N}g, name a realm',
      },
      theTurns: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for {N} turns',
        inTheReportsSummary: 'for {N} turns',
      },
      theShareOfTheTax: {
        value: 20,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'collects {N} less',
        inTheIntrosTable: '{N} less tax',
        inTheReportsSummary: 'collects {N} less',
      },
      theFactorOnABeastsPrice: {
        value: 2,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'cost {N} to recruit',
        inTheReportsSummary: 'cost {N} to recruit',
      },
    },
  },
  // a Neutral realm's Trade Pact (B-09l items 2-3; R-398): any hero of a Neutral realm, the king too, buys the province
  // he stands in, with no battle, for its price a point of its tax, paid at once: a province no realm holds whose people
  // are humanoid (Human, Elven, Dwarven or Orcish). Its chieftain (the neutral guard) becomes a wandering hero there, and
  // his companies (or its leaderless ones) mercenary bands there. No limit but gold and his one order a phase (R-398).
  // Checks on plain values (rules-on-plain-values/trade-pact-its-checks.ts)
  'trade-pact': {
    howItIsUsed: "a hero's order",
    alignment: 'Neutral',
    key: 'trade_pact',
    name: 'Trade Pact',
    theOtherNamesTheTurnReads: ['trade pact'],
    theNumbers: {
      thePriceOfAPointOfTaxOfUnclaimedLand: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for {N}g for each point of its tax',
        inTheRulebooksOrdersTable: '{N}g a point of its tax',
        inTheIntrosTable: '{N}g a point of tax',
        inTheReportsSummary: 'for {N}g for each point of its tax',
        inTheJoinForm: '{N}g a point of tax',
      },
      thePriceOfAPointOfTaxOfHeldLand: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'or {N}g a point if another realm holds it',
        inTheRulebooksOrdersTable: '{N}g if another realm holds it',
        inTheIntrosTable: '{N}g if another realm holds it',
        inTheReportsSummary: 'or {N}g a point if another realm holds it',
        inTheJoinForm: '{N}g if another realm holds it',
      },
      theShareTheHolderGets: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'that realm gets {N} the price',
        inTheRulebooksOrdersTable: 'that realm gets {N}',
        inTheIntrosTable: '({N} to that realm)',
        inTheReportsSummary: 'that realm gets {N} the price',
        inTheJoinForm: 'its holder gets {N}',
      },
    },
  },
  // Ransom (B-09l items 4-5, R-400 to R-408): a hero of a Neutral realm set to take captives (his encounter plan's
  // setting, on unless his realm turns it off) takes alive, instead of slaying, the hero of another realm he strikes down
  // in any fight between two heroes (R-269's list, R-401), and the beaten commander of a battle his side wins under him
  // when that commander lost half or more of the companies he led into it (R-402); never a king or a neutral guard, and
  // only after Battlefield Surgery and Fellowship of the Table (R-403). The captive keeps 1 HP, loses one magic item to
  // his captor (R-404), gives no orders, travels with his captor, can't be hunted, and draws no wage (R-406); his host
  // falls back, leaderless, to his realm's province nearest him. "fate: a realm's alignment takes the foe its hero
  // strikes down captive". His realm may pay his ransom in the three turns after (R-407): 1g for each trained skill level he
  // holds, to his captor's realm, settled at the turn's start; he stands in his realm's home province (R-408: its
  // province nearest it over land when it lost it). Unpaid at the end of the third turn, he is released where he stands
  // as a wanderer; if his captor falls he is freed home, and if his own realm falls he is released (R-405). A computer
  // realm pays when its treasury keeps its last wage bill after the price.
  ransom: {
    howItIsUsed: 'always on',
    alignment: 'Neutral',
    theNumbers: {
      theGoldForEachSkillLevel: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: '{N}g for each level of the skills he has trained',
        inTheReportsSummary: '{N}g for each level of his trained skills',
      },
      theTurnsToPay: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'in the {N} turns after his capture',
        inTheReportsSummary: 'in the {N} turns after',
        inTheJoinForm: 'in the {N} turns after',
      },
      // the share of the companies he led into a battle a beaten commander must lose to be taken (R-402: half or more)
      theShareOfHisCompaniesABeatenCommanderLoses: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'lost {N} or more of the companies he led into it',
        inTheReportsSummary: 'lost {N} or more of the companies he led into it',
      },
      // the hit points a captive keeps
      theHitPointsACaptiveKeeps: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'The captive keeps {N} HP',
        inTheReportsSummary: 'The captive keeps {N} HP',
      },
    },
  },
  'perform-rite': {
    howItIsUsed: "a hero's order",
    alignment: 'Pagan',
    key: 'rite',
    name: 'Perform Rite',
    theOtherNamesTheTurnReads: [],
    theNumbers: {
      theWildHuntsBeasts: {
        value: 2,
        writtenAs: 'as a word',
        inItsCreedsSection: 'the Wild Hunt binds {N} of',
        inTheReportsSummary: 'the Wild Hunt binds {N} of',
        inTheJoinForm: 'the Wild Hunt binds {N} of',
      },
      // the grade the bound beasts have (P1-19ba1: the order form's field, its forecast and the turn read it)
      theWildHuntsGrade: {
        value: 'Veteran',
        writtenAs: 'as it is',
        inItsCreedsSection: 'to your host as {N}s',
        inTheReportsSummary: 'to your host as {N}s',
      },
      // the turns the bound beasts serve beyond this one, more with the realm's discoveries
      theWildHuntsTurnsMore: {
        value: 1,
        writtenAs: 'as the turn it lasts until',
        inItsCreedsSection: 'serve until the end of {N}',
        inTheReportsSummary: 'as Veterans until the end of {N}',
      },
      theBloodOfferingsGrades: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'by +{N} quality tiers',
        inTheReportsSummary: '(+{N} quality tiers each',
      },
    },
  },
  // a Good realm's Swear a Vow (B-09b): a hero of a Good realm (R-260), standing in a province his realm holds, swears
  // one of THE_VOWS and keeps it until he dies; one vow a hero, and each vow held by one living hero of the realm at a
  // time. Free. Each vow's bond (the orders he may no longer give) is THE_BONDS_OF_THE_VOWS', asked before any order
  // of his runs (src/engine/rules/alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-give.ts)
  'swear-a-vow': {
    howItIsUsed: "a hero's order",
    alignment: 'Good',
    key: 'swear_vow',
    name: 'Swear a Vow',
    theOtherNamesTheTurnReads: ['swear vow'],
    theNumbers: {},
  },
  // a Good realm's Lend the King's Arm (B-09c1): the king names a hero of his realm and a skill; from that phase to the
  // turn's end the hero adds the king's trained level in it to his own, up to 9, and the king counts it at 0 (R-473);
  // the sum opens the hero's passive mastery perks, never a mastery order, and neither trained level changes (R-474).
  // Free, but the king's order for its phase, and given once a turn (R-272, R-256)
  'lend-the-kings-arm': {
    howItIsUsed: "a king's order",
    alignment: 'Good',
    key: 'lend_arm',
    name: "Lend the King's Arm",
    theOtherNamesTheTurnReads: ['lend arm'],
    theNumbers: {},
  },
  // a Divine realm's Proclaim Crusade (B-09d): the king names a realm his realm is at war with (R-286). Its price, a share
  // of the gold the realm collected at its last Early Winter, rounded up, is paid when it is proclaimed and at each
  // Early Winter after, for each crusade (R-287); while it lasts the realm's hosts and garrisons fight that realm's
  // forces at the factor of the row a-divine-realms-hosts-on-crusade. The king's order for its phase, once a turn (R-256)
  'proclaim-crusade': {
    howItIsUsed: "a king's order",
    alignment: 'Divine',
    key: 'proclaim_crusade',
    name: 'Proclaim Crusade',
    theOtherNamesTheTurnReads: ['proclaim crusade', 'crusade'],
    theNumbers: {
      theShareOfTheLastCollection: {
        value: 10,
        writtenAs: 'as a percentage',
        inItsCreedsSection: 'costs {N} of the gold your realm collected',
        inTheRulebooksOrdersTable: '{N} of the gold collected',
        inTheIntrosTable: 'for {N} of your income',
        inTheReportsSummary: 'costs {N} of the gold your realm collected',
        inTheJoinForm: 'for {N} of your income each turn',
      },
    },
  },
  // a Divine realm's End Crusade (B-09d): the king names a realm his realm crusades against; the crusade ends at once,
  // and no price is paid for it again. The king's order for its phase, once a turn (R-256)
  'end-crusade': {
    howItIsUsed: "a king's order",
    alignment: 'Divine',
    key: 'end_crusade',
    name: 'End Crusade',
    theOtherNamesTheTurnReads: ['end crusade'],
    theNumbers: {},
  },
  // an Evil realm's Spread Dread (B-09f): a hero of an Evil realm lays one stack of his realm's Terror on the province
  // he stands in, unless Terror already grips it; never in a province his realm holds (R-311). Free, and not once a turn
  'spread-dread': {
    howItIsUsed: "a hero's order",
    alignment: 'Evil',
    key: 'spread_dread',
    name: 'Spread Dread',
    theOtherNamesTheTurnReads: ['spread dread'],
    theNumbers: {},
  },
  // an Evil realm's Night Attack (B-09f, R-314): the king's order, free and once a turn (R-256): a Move of his host into
  // one neighbouring province, and the battle it opens there in that phase is fought by night: the defenders loose no
  // volley before it, no host on Defend rides out to the province, and the enemy's commander there counts this share of
  // his Tactical, rounded down, wherever the battle reads it; the king's own counts whole (the maintainer, 12 December
  // 2026) (src/engine/battle/a-battle-fought-by-night.ts)
  'night-attack': {
    howItIsUsed: "a king's order",
    alignment: 'Evil',
    key: 'night_attack',
    name: 'Night Attack',
    theOtherNamesTheTurnReads: ['night attack'],
    theNumbers: {
      theShareOfTheEnemyCommandersTacticalByNight: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: "the enemy commander's Tactical counts {N}, rounded down",
        inTheRulebooksOrdersTable: "the enemy commander's Tactical counts {N}, rounded down",
        inTheIntrosTable: "the enemy commander's Tactical counts {N}",
        inTheReportsSummary: "the enemy commander's Tactical counts {N}, rounded down",
        inTheJoinForm: "the enemy commander's Tactical counts {N}",
      },
    },
  },
  // an Undead realm's Bind the Bones (B-09g, R-327, R-328): the king's order, once a turn (R-256): each skeletal company
  // in his province (his host, his realm's garrison there, his realm's other heroes' hosts there) rises one quality tier,
  // up to the highest tier, for the price a company; the strongest first while the gold lasts; none that may rise, or no
  // gold for one, refused and not spent. The one way a skeletal company rises
  // (rules-on-plain-values/bind-the-bones-the-skeletal-companies-with-the-king-that-rise-strongest-first.ts)
  'bind-the-bones': {
    howItIsUsed: "a king's order",
    alignment: 'Undead',
    key: 'bind_bones',
    name: 'Bind the Bones',
    theOtherNamesTheTurnReads: ['bind bones'],
    theNumbers: {
      thePriceOfACompany: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for {N}g a company',
        inTheRulebooksOrdersTable: 'for {N}g a company',
        inTheIntrosTable: 'for {N}g a company',
        inTheReportsSummary: 'for {N}g a company',
        inTheJoinForm: 'for {N}g a company',
      },
      theHighestTier: {
        value: 'Crack',
        writtenAs: 'as it is',
        inItsCreedsSection: 'one quality tier, up to {N}',
        inTheRulebooksOrdersTable: 'one quality tier, up to {N}',
        inTheIntrosTable: 'a tier, up to {N}',
        inTheReportsSummary: 'one quality tier, up to {N}',
        inTheJoinForm: 'a tier, up to {N}',
      },
    },
  },
  // an Undead realm's Blight the Land (B-09h, R-338 to R-340): any hero of an Undead realm, the king too, blights the
  // humanoid province of his realm he stands in, for good, for its price: never a capital (any realm's), never the wild's
  // land, never twice. Blighted land pays its holder the row's tax, whatever would add to it, raises no living company,
  // and is never made holy; the mark is the world's (world.blightedProvIds), kept whoever holds the province. Checks on
  // plain values (rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts)
  'blight-the-land': {
    howItIsUsed: "a hero's order",
    alignment: 'Undead',
    key: 'blight_land',
    name: 'Blight the Land',
    theOtherNamesTheTurnReads: ['blight the land', 'blight land'],
    theNumbers: {
      thePrice: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for good, for {N}g',
        inTheRulebooksOrdersTable: 'for good, for {N}g',
        inTheIntrosTable: 'for good, for {N}g',
        inTheReportsSummary: 'for good, for {N}g',
        inTheJoinForm: 'for good, for {N}g',
      },
      theTaxOfBlightedLand: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'pays {N} tax to whoever holds it',
        inTheRulebooksOrdersTable: 'pays {N} tax to whoever holds it',
        inTheIntrosTable: 'pays {N} tax',
        inTheReportsSummary: 'pays {N} tax to whoever holds it',
        inTheJoinForm: 'pays {N} tax',
      },
    },
  },
  // a Druidic realm's Hidden Paths (B-09i item 10; R-361, R-362): the king's order, free and once a turn (R-256), given
  // anywhere: the realm's mark (_hiddenPathsThisTurn) holds for the rest of the turn and its views, until the next
  // turn's orders; while it holds, the king's host is hidden whenever it stands in forest or jungle, from the sight that
  // shows a rival's host next to a realm's land and from Good's Watch-fires (src/engine/sight/heroes-in-sight-…ts)
  'hidden-paths': {
    howItIsUsed: "a king's order",
    alignment: 'Druidic',
    key: 'hidden_paths',
    name: 'Hidden Paths',
    theOtherNamesTheTurnReads: ['hidden paths'],
    theNumbers: {},
  },
  // a Druidic realm's Grow the Wild (B-09i item 11; R-363, R-364): any hero of a Druidic realm, the king too, whose
  // Druid counts the row's least (R-356) turns the plains or desert province of his realm he stands in into forest or
  // jungle, as the order names, for good, for its price. Only the ground changes: its tax, folk and recruits stay. Under
  // a Flood the ground beneath the water is grown. Checks on plain values
  // (rules-on-plain-values/grow-the-wild-its-checks.ts)
  'grow-the-wild': {
    howItIsUsed: "a hero's order",
    alignment: 'Druidic',
    key: 'grow_wild',
    name: 'Grow the Wild',
    theOtherNamesTheTurnReads: ['grow the wild', 'grow wild'],
    theNumbers: {
      thePrice: {
        value: 5,
        writtenAs: 'as it is',
        inItsCreedsSection: 'for good, for {N}g',
        inTheRulebooksOrdersTable: 'for good, for {N}g',
        inTheIntrosTable: 'for good, for {N}g',
        inTheReportsSummary: 'for good, for {N}g',
        inTheJoinForm: 'for good, for {N}g',
      },
      theLeastDruid: {
        value: 3,
        writtenAs: 'as it is',
        inItsCreedsSection: 'with Druid {N} or more',
        inTheRulebooksOrdersTable: 'with Druid {N} or more',
        inTheIntrosTable: 'with Druid {N} or more',
        inTheReportsSummary: 'with Druid {N} or more',
        inTheJoinForm: 'with Druid {N} or more',
      },
    },
  },
  // a Pagan realm's Call the Mist (B-09j item 10; R-382, R-383): the king's order, free and once a turn (R-256), given
  // anywhere: the realm's mark (_mistThisTurn) holds from the order to the turn's end and its views; while it holds, a
  // mist covers each woken ritual site sacred to the realm, whoever holds it, and the provinces beside it, hiding every
  // hero, host and garrison there from realms not the realm's allies (but in their own land), and barring their Defend
  // ride-outs
  // (src/engine/sight/the-mist-a-pagan-king-calls-…ts)
  'call-the-mist': {
    howItIsUsed: "a king's order",
    alignment: 'Pagan',
    key: 'call_mist',
    name: 'Call the Mist',
    theOtherNamesTheTurnReads: ['call the mist'],
    theNumbers: {},
  },
  // a Good realm's Vow of the Quest (B-09b), the boon and the bond of the hero who holds it (Swear a Vow; R-260: while
  // he serves a Good realm). His Melee and Archery count levels higher against a lair's guardians, as an item's bonus
  // counts, within their ceiling of 9 (R-261: "aHerosStanding: a realm's alignment raises the level a hero's skill
  // counts at", in the situation "against a lair's guardians"); and of the gold he wins from a lair he keeps a share,
  // rounded down, the rest lost with the hoard ("orderOutcome: a sworn hero's bond cuts the gold he wins from a lair",
  // handed his vow)
  'the-vow-of-the-quest': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theVowItIsTheBoonAndBondOf: 'quest',
    theSkillsItRaises: ['melee', 'archery'],
    theNumbers: {
      theLevelsHigher: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: "when he fights a lair's guardians, his Melee and Archery count {N} levels higher",
        inTheIntrosTable: "the Quest, Melee and Archery {N} levels higher when fighting a lair's guardians",
        inTheReportsSummary:
          "Vow of the Quest: fighting a lair's guardians, his Melee and Archery count {N} levels higher",
      },
      theShareOfALairsGoldHeKeeps: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'he keeps only {N} the gold he wins from a lair, rounded down',
        inTheIntrosTable: 'but {N} the gold of a lair',
        inTheReportsSummary: 'he keeps only {N} the gold he wins from a lair',
      },
    },
  },
  // the Vow of the Banner (B-09b): the host he leads fights at ×1.5 attacking a province outside his realm's own land;
  // his bond: as his side's commander he always challenges the enemy's to single combat before a battle
  'the-vow-of-the-banner': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theVowItIsTheBoonAndBondOf: 'banner',
    theDuelStanceItsBondHoldsHimTo: 'challenge',
    theNumbers: {
      theStrengthAttacking: {
        value: 1.5,
        writtenAs: 'as a multiplier',
        inItsCreedsSection:
          "attacks a province his realm doesn't hold (one nobody holds, or another realm's), it fights at {N}",
        inTheIntrosTable: "the Banner, his host {N} attacking land his realm doesn't hold",
        inTheReportsSummary:
          "Vow of the Banner: attacking land his realm doesn't hold, the host he leads fights at {N}",
      },
    },
  },
  // the Vow of the Champion (B-09b): his Melee and Archery count levels higher in personal combat with another hero
  // outside a battle's duel; his bond: he casts no spells in those fights
  'the-vow-of-the-champion': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theVowItIsTheBoonAndBondOf: 'champion',
    theSkillsItRaises: ['melee', 'archery'],
    theNumbers: {
      theLevelsHigher: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'or one hero calling another out), his Melee and Archery count {N} levels higher',
        inTheIntrosTable:
          'the Champion, Melee and Archery {N} levels higher when he fights another hero, except in the duel before a battle',
        inTheReportsSummary:
          'Vow of the Champion: when he fights another hero, except in the duel before a battle, his Melee and Archery count {N} levels higher',
      },
    },
  },
  // the Vow of Mercy (B-09b): at the turn's end every friendly hero in his province (his realm's and its allies', R-266)
  // heals up to a share of his full HP, rounded up, and the province loses every stack of Terror and the plague ("turnEnd:
  // a sworn hero's vow tends his province at the turn's end"); his bond: he may never lead companies (read by
  // theVowWhoseBondForbidsAHeroToLeadCompanies, src/engine/rules-on-plain-values/the-vow-a-hero-holds-…ts)
  'the-vow-of-mercy': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theVowItIsTheBoonAndBondOf: 'mercy',
    theBondForbidsHimToLeadCompanies: true,
    theNumbers: {
      theShareOfHisFullHpItHeals: {
        value: 0.5,
        writtenAs: 'as a fraction',
        inItsCreedsSection: 'each friendly hero who shares his province regains up to {N} his full hit points',
        inTheIntrosTable: 'Mercy, friendly heroes beside him heal up to {N} their full hit points',
        inTheReportsSummary:
          'Vow of Mercy: at the end of each turn, each friendly hero who shares his province regains up to {N}',
      },
    },
  },
  // B-09b item 11: the Vow of the Lore. Its boon: each school of magic he has a level in, and his Sage, counts a level
  // higher (as an item's bonus does, R-261); its bond: no other skill of his ever rises.
  'the-vow-of-the-lore': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theVowItIsTheBoonAndBondOf: 'lore',
    theSkillsItRaises: ['white', 'psychic', 'illusory', 'elemental', 'necromancy', 'sage'],
    theBondLetsNoOtherSkillRise: true,
    theNumbers: {
      theLevelsHigher: {
        value: 1,
        writtenAs: 'as it is',
        inItsCreedsSection: 'each school of magic he has a level in, and his Sage, counts {N} level higher',
        inTheIntrosTable: 'the Lore, each magic school and Sage he has counts {N} level higher',
        inTheReportsSummary:
          'Vow of the Lore: each school of magic he has a level in, and his Sage, counts {N} level higher',
      },
    },
  },
  // B-09b item 12: loyal hearts. Every hero serving a Good realm (R-260) can't be Charmed and stays in its
  // service when it can't pay him.
  'loyal-hearts': { howItIsUsed: 'always on', alignment: 'Good', theNumbers: {} },
  // B-09c2 item 8 (R-275): a Good realm allies with no Evil or Undead realm. A Treat that would make them allies is
  // refused (peace is still made), and an alliance between them that stands ends in peace as the next turn begins.
  // Read in src/engine/rules-on-plain-values/, which the player portal shares (the Diplomacy card's buttons)
  'a-good-realm-allies-with-no-evil-or-undead-realm': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theCreedsItActsAgainst: ['Evil', 'Undead'],
    theNumbers: {},
  },
  // B-09c2 item 9 (R-276): a Good realm and its ally each see what the other sees of a realm both are at war with (its
  // heroes, the hosts they lead and its garrisons), only of a realm both have met. Read in
  // src/engine/rules-on-plain-values/, which the view asks for each realm
  'a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {},
  },
  // B-09c2 item 10 (R-277): a Good host on Defend also rides out to its ally's province under attack (R-264 widened), and
  // a host of a Good realm or of its ally standing in the other's province joins its defence in the battle, against a
  // realm its own is at war with. Read in src/engine/rules-on-plain-values/
  'a-good-realm-and-its-ally-defend-each-others-land': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {},
  },
  // B-09c2 item 11: a host of a Good realm or of its ally (either way) defending the other's province, against a realm
  // at war with both, fights at a factor, multiplied with the battle's other factors (R-258); Shield of the Realm's is
  // the owner's own, so the two never meet on one side
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theStrengthDefendingTheAllysLand: {
        value: 1.25,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fights at {N} in its defence',
        inTheReportsSummary: 'fights at {N} in its defence',
        inTheJoinForm: "fight at {N} in the defence of each other's provinces",
      },
    },
  },
  // B-09c2 item 12 (R-278): each realm of an alliance with a Good realm earns gold at Early Winter each turn from the turn
  // after they ally: the first allied turn's gift, then a rise each turn after, with no cap. Read in
  // src/engine/rules-on-plain-values/
  'a-good-realm-and-its-ally-exchange-gifts-of-friendship': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theGiftOfTheFirstAlliedTurn: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: '{N}g its first turn allied',
        inTheReportsSummary: '{N}g its first turn allied',
        inTheJoinForm: '{N}g the first turn allied',
      },
      theRiseEachAlliedTurn: {
        value: 2,
        writtenAs: 'as it is',
        inItsCreedsSection: 'rising {N}g each turn after, with no limit',
        inTheReportsSummary: 'rising {N}g each turn after, with no limit',
        inTheJoinForm: 'rising {N}g each turn after',
      },
    },
  },
  // B-09c2 item 13 (R-279): a host of a Good realm fights at a factor against a realm that declared war on the Good
  // realm or on one of its allies, while that war lasts, attacking or defending, multiplied with the battle's other
  // factors (R-258)
  'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': {
    howItIsUsed: 'always on',
    alignment: 'Good',
    theNumbers: {
      theStrengthInAJustWar: {
        value: 1.25,
        writtenAs: 'as a multiplier',
        inItsCreedsSection: 'fight at {N} against a realm that declared war on you or your ally',
        inTheReportsSummary: 'fight at {N} against a realm that declared war on you or your ally',
        inTheJoinForm: 'fight at {N} against a realm that declared war on them or their ally',
      },
    },
  },
} as const satisfies Readonly<Record<string, AnAlignmentAbility>>;

/** An ability's slug: a key of the rows. */
export type AlignmentAbilitySlug = keyof typeof ALIGNMENT_ABILITIES;

/** An alignment order's slug: a key of a row given as an order. */
type AlignmentOrderSlug = {
  [S in AlignmentAbilitySlug]: (typeof ALIGNMENT_ABILITIES)[S] extends AnAlignmentAbilityGivenAsAnOrder ? S : never;
}[AlignmentAbilitySlug];

/** The alignment orders: each row given as an order, and no other (one left out, or one that isn't, fails to compile),
 *  by slug, in the order of ALIGNMENT_ORDER_KEYS. */
export const THE_ALIGNMENT_ORDERS = {
  consecrate: ALIGNMENT_ABILITIES.consecrate,
  broker: ALIGNMENT_ABILITIES.broker,
  embargo: ALIGNMENT_ABILITIES.embargo,
  'trade-pact': ALIGNMENT_ABILITIES['trade-pact'],
  'perform-rite': ALIGNMENT_ABILITIES['perform-rite'],
  'swear-a-vow': ALIGNMENT_ABILITIES['swear-a-vow'],
  'lend-the-kings-arm': ALIGNMENT_ABILITIES['lend-the-kings-arm'],
  'proclaim-crusade': ALIGNMENT_ABILITIES['proclaim-crusade'],
  'end-crusade': ALIGNMENT_ABILITIES['end-crusade'],
  'spread-dread': ALIGNMENT_ABILITIES['spread-dread'],
  'night-attack': ALIGNMENT_ABILITIES['night-attack'],
  'bind-the-bones': ALIGNMENT_ABILITIES['bind-the-bones'],
  'blight-the-land': ALIGNMENT_ABILITIES['blight-the-land'],
  'hidden-paths': ALIGNMENT_ABILITIES['hidden-paths'],
  'grow-the-wild': ALIGNMENT_ABILITIES['grow-the-wild'],
  'call-the-mist': ALIGNMENT_ABILITIES['call-the-mist'],
} satisfies { readonly [S in AlignmentOrderSlug]: (typeof ALIGNMENT_ABILITIES)[S] };

/** The alignment a realm of none reads as (P1-19bb1): a realm whose alignment is empty or not given fights, commands,
 *  hires, charms, raises its Wonder and crowns its heir as this one, and a hero's name of an alignment with no name
 *  pools is drawn from this one's. The engine reads it through src/engine/rules-on-plain-values/the-alignment-a-realm-
 *  reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts. No game today holds a realm of none. */
export const THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS = 'Neutral' satisfies (typeof KC_ALIGNMENTS)[number];

/** The Victor's Choice's settings (B-09b), as a hero's plan holds them (`encounterPlan.victorsChoice`) and the order
 *  form offers them, in the form's order: Mercy, Parole, Tend the Wounded. */
export const THE_VICTORS_CHOICES = ['mercy', 'parole', 'tend-the-wounded'] as const;
/** One of the Victor's Choice's settings. */
export type AVictorsChoice = (typeof THE_VICTORS_CHOICES)[number];
/** The choice a hero of a realm that makes the Victor's Choice takes when his plan sets none (R-265): Parole. */
export const THE_VICTORS_CHOICE_A_HERO_WITH_NONE_SET_TAKES: AVictorsChoice = 'parole';

/** The five vows a hero swears by Swear a Vow (B-09b), by key, in the books' order: the Quest, the Banner, the
 *  Champion, Mercy and the Lore. A hero holds his as the save's `vow`. */
export const THE_VOWS = ['quest', 'banner', 'champion', 'mercy', 'lore'] as const;
/** One of the five vows. */
export type AVow = (typeof THE_VOWS)[number];
/** Each vow's name, as the books, the lines and the order form write it. */
export const THE_NAME_OF_EACH_VOW = {
  quest: 'Vow of the Quest',
  banner: 'Vow of the Banner',
  champion: 'Vow of the Champion',
  mercy: 'Vow of Mercy',
  lore: 'Vow of the Lore',
} as const satisfies Readonly<Record<AVow, string>>;

/** The race the risen dead are made as (P1-19bb2): each unit raised from the fallen (Skeletal
 *  Armies, Raise Wraiths, Death's Dominion, the Iron Throne's rises) and an Undead king's skeletal companies are of this
 *  race, and the one test of an undead company that Control Undead and the Holy Symbol both ask reads it (R-197),
 *  among a hero's forces and in a battle. A unit's race, not an alignment: the word is the Undead creed's name, but
 *  no rule reads one for the other. */
export const THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS = 'Undead';

/** A Wonder (a Grand Design, P1-19bb3): the alignment whose realms raise it and whom alone it serves. Its name and its
 *  text are KC_GRAND_DESIGNS's, by that alignment. */
export interface AWonder {
  readonly alignment: keyof typeof KC_GRAND_DESIGNS;
}

/** The seven Wonders, by slug, one for each alignment (a table beside the rows, not abilities: what each does is the
 *  rule that asks for it). The engine asks whether a Wonder serves a realm by its slug (`theWonderServesTheRealm`,
 *  src/engine/discoveries.ts): the realm is of the row's alignment, has raised its Grand Design, and holds the Wonder's
 *  province. */
export const THE_WONDERS = {
  'grand-cathedral': { alignment: 'Divine' },
  'free-city-charter': { alignment: 'Good' },
  'grand-library': { alignment: 'Neutral' },
  'standing-stones': { alignment: 'Pagan' },
  'iron-throne-of-skulls': { alignment: 'Evil' },
  'deathless-legion': { alignment: 'Undead' },
  'world-tree-grove': { alignment: 'Druidic' },
} as const satisfies Readonly<Record<string, AWonder>>;

/** A Wonder's slug: a key of THE_WONDERS. */
export type AWondersSlug = keyof typeof THE_WONDERS;

/** A part of a realm's view of the world that only the realms of some creeds read (B-06bx): the view adds it for a
 *  realm of one of the part's creeds, and leaves it out for any other (src/engine/sight/what-each-realm-may-see-of-the-
 *  world.ts's `doesARealmOfTheAlignmentReadThePart`). */
export interface APartOfTheViewOnlySomeCreedsRead {
  readonly theCreedsWhoseRealmsReadIt: readonly (typeof KC_ALIGNMENTS)[number][];
}

/** The parts of a realm's view only the realms of some creeds read, by slug (a table beside the rows, not abilities):
 *  each named by the fields it holds. */
export const THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ = {
  // a province's `terror` (its record's `_terrorStacks`, `_terrorTurn`, `_terrorPct` and `_terrorisedBy`), and the
  // report's readings of it (src/views/turn-report.ts's `theTerrorAnEvilRealmSees`)
  'a-provinces-terror': { theCreedsWhoseRealmsReadIt: ['Evil'] },
  // Watch-fires (B-09c1, R-274): the provinces its watch-fires reach (a province's `seen.withinTheWatchFires`), where it
  // sees each hero of a realm at war with it who leads companies, with his best skill (a hero's `topSkill` in the
  // heroes it sees, told as its fame band); the reach is the sight rules' row,
  // THE_PROVINCES_FROM_ITS_LAND_A_GOOD_REALMS_WATCH_FIRES_REACH
  'the-watch-fires': { theCreedsWhoseRealmsReadIt: ['Good'] },
  // whether Terror lingers on a province where one of its own heroes stands (a province's
  // `terrorLingersWhereItsHeroStands`): the report's forecast of its Healers' fees asks it, as Early Winter asks
  // terrorLingersOnAProvince (the maintainer's answer of 22 December 2026)
  'terror-where-its-heroes-stand': { theCreedsWhoseRealmsReadIt: ['Druidic'] },
} as const satisfies Readonly<Record<string, APartOfTheViewOnlySomeCreedsRead>>;

/** A slug of a part of the view only some creeds read: a key of THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ. */
export type APartOfTheViewOnlySomeCreedsReadsSlug = keyof typeof THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ;

// The alignments' ladder (P1-19av2): a table beside the rows, not abilities. The rungs run down the moral spectrum from
// holiest to unholiest, and their order is data: a wandering hero's wage is set by the steps between two rungs, Divine
// and Undead (the full gulf) never serve each other, a king's starting heroes are dealt within a step of his rung (a die
// drawn by the order: reorder the rungs and every world changes), and the bots court and fight by the steps. Each rung
// gives the mercy a foe of its alignment shows a felled coward's plea (his own alignment, not his realm's: Decision G).
// Read in src/engine/rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts (the player portal shares it).

/** A number of the ladder: its value, how the books write it, and the words around it where they state it (`{N}` the
 *  value as written; the words as a reader sees them, without the page's markup); a place not given doesn't state it. */
export interface ANumberOfTheLadder {
  readonly value: number;
  readonly writtenAs: HowTheBooksWriteAnAlignmentAbilitysNumber;
  /** In the rulebook's paragraph on the alignments ("Alignment sets your battle fervour…"), where it states it. */
  readonly inTheRulebooksParagraphOnTheAlignments?: string;
  /** In the rulebook's paragraph on hiring a wandering hero ("When you hire a wandering hero…"), where it states it. */
  readonly inTheRulebooksParagraphOnHiring?: string;
  /** In the rulebook's entry on the Cowardly temper ("Cowardly — Opening Shot & Beg for Mercy"), where it states it. */
  readonly inTheRulebooksEntryOnTheCowardly?: string;
  /** A rung's number: in its creed's section in the rulebook ("The Seven Alignments"), where it states it. */
  readonly inItsCreedsSection?: string;
}

/** A rung of the ladder: an alignment, and what a foe of it does when a felled coward begs him for mercy. */
export interface ARungOfTheLadder {
  readonly alignment: (typeof KC_ALIGNMENTS)[number];
  /** The chance a foe of this alignment spares the plea (a foe of no alignment, or one the ladder doesn't hold, spares
   *  it at the resolver's own 50%). */
  readonly theChanceAFoeSparesAPlea: ANumberOfTheLadder;
  /** Whether a foe of this alignment refuses it with laughter (its words drawn by no die), not one of two lines. */
  readonly aFoesRefusalIsLaughter: boolean;
  /** The cards of this alignment in the wandering heroes' deck (P1-19ay1): the deck holds each rung's, in the rungs'
   *  order, and deals a wanderer his alignment from it (a die drawn by the order). */
  readonly theWanderersCardsInTheDeck: ANumberOfTheLadder;
}

/** The ladder: its rungs in order, and its numbers. */
export interface TheLadderOfTheAlignments {
  readonly theRungs: readonly ARungOfTheLadder[];
  readonly theNumbers: {
    /** A wandering hero's wage at no distance (and one step), in gold a turn. */
    readonly theWageOfAHeroAtNoDistance: ANumberOfTheLadder;
    /** The steps between the hirer's rung and the hero's for each gold more. */
    readonly theStepsForEachGoldMore: ANumberOfTheLadder;
    /** The steps of the full gulf (Divine to Undead), at which a hero refuses to serve. */
    readonly theStepsOfTheGulf: ANumberOfTheLadder;
    /** The steps from his king's rung a starting hero is dealt within (the books don't state it). */
    readonly theStepsAKingsHeroesAreDealtWithin: ANumberOfTheLadder;
  };
}

const AT_75 = 'spared {N} of the time by a Good, Divine or Druidic foe';
const AT_50 = '{N} by Neutral or Pagan';
const AT_20 = '{N} by Evil or Undead';
export const THE_LADDER_OF_THE_ALIGNMENTS: TheLadderOfTheAlignments = {
  theRungs: [
    {
      alignment: 'Divine',
      theChanceAFoeSparesAPlea: { value: 75, writtenAs: 'as a percentage', inTheRulebooksEntryOnTheCowardly: AT_75 },
      aFoesRefusalIsLaughter: false,
      theWanderersCardsInTheDeck: { value: 1, writtenAs: 'as it is' },
    },
    {
      alignment: 'Good',
      theChanceAFoeSparesAPlea: {
        value: 75,
        writtenAs: 'as a percentage',
        inTheRulebooksEntryOnTheCowardly: AT_75,
        inItsCreedsSection: 'A felled Cowardly enemy who begs your mercy is spared {N} of the time',
      },
      aFoesRefusalIsLaughter: false,
      theWanderersCardsInTheDeck: { value: 2, writtenAs: 'as it is' },
    },
    {
      alignment: 'Druidic',
      theChanceAFoeSparesAPlea: { value: 75, writtenAs: 'as a percentage', inTheRulebooksEntryOnTheCowardly: AT_75 },
      aFoesRefusalIsLaughter: false,
      theWanderersCardsInTheDeck: { value: 4, writtenAs: 'as it is' },
    },
    {
      alignment: 'Neutral',
      theChanceAFoeSparesAPlea: { value: 50, writtenAs: 'as a percentage', inTheRulebooksEntryOnTheCowardly: AT_50 },
      aFoesRefusalIsLaughter: false,
      theWanderersCardsInTheDeck: { value: 6, writtenAs: 'as it is' },
    },
    {
      alignment: 'Pagan',
      theChanceAFoeSparesAPlea: { value: 50, writtenAs: 'as a percentage', inTheRulebooksEntryOnTheCowardly: AT_50 },
      aFoesRefusalIsLaughter: false,
      theWanderersCardsInTheDeck: { value: 4, writtenAs: 'as it is' },
    },
    {
      alignment: 'Evil',
      theChanceAFoeSparesAPlea: {
        value: 20,
        writtenAs: 'as a percentage',
        inTheRulebooksEntryOnTheCowardly: AT_20,
        inItsCreedsSection: 'A felled Cowardly enemy begging your mercy is spared only {N} of the time',
      },
      aFoesRefusalIsLaughter: true,
      theWanderersCardsInTheDeck: { value: 2, writtenAs: 'as it is' },
    },
    {
      alignment: 'Undead',
      theChanceAFoeSparesAPlea: { value: 20, writtenAs: 'as a percentage', inTheRulebooksEntryOnTheCowardly: AT_20 },
      aFoesRefusalIsLaughter: true,
      theWanderersCardsInTheDeck: { value: 1, writtenAs: 'as it is' },
    },
  ],
  theNumbers: {
    theWageOfAHeroAtNoDistance: {
      value: 2,
      writtenAs: 'as it is',
      inTheRulebooksParagraphOnTheAlignments: 'a wandering hero costs {N}g/turn',
      inTheRulebooksParagraphOnHiring: '{N}g for a close match',
    },
    theStepsForEachGoldMore: {
      value: 2,
      writtenAs: 'as a word',
      inTheRulebooksParagraphOnTheAlignments: '+1g for every {N} steps between your alignment and theirs',
    },
    theStepsOfTheGulf: {
      value: 6,
      writtenAs: 'as a word',
      inTheRulebooksParagraphOnTheAlignments: 'across the full gulf of {N} steps',
    },
    theStepsAKingsHeroesAreDealtWithin: { value: 1, writtenAs: 'as it is' },
  },
};

// The sites of the world (P1-19ay1): a table of the sites world creation places, each with the alignment that must be
// in the game for it to be placed at all (with none, no die is drawn for it). Read in src/engine/rules-on-plain-values/
// the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts.

/** A site of the world: the alignment a realm of the game must hold for world creation to place it. */
export interface ASiteOfTheWorld {
  readonly theAlignmentThatMustBeInTheGame: (typeof KC_ALIGNMENTS)[number];
}

/** The sites of the world, by kind: the ritual stones (the old gods' standing stones, where a Pagan realm performs its
 *  rites) first, then the barrows (the old dead's mounds, where an Undead realm draws its strength: R-332). */
export const THE_SITES_OF_THE_WORLD = {
  'the-ritual-stones': { theAlignmentThatMustBeInTheGame: 'Pagan' },
  'the-barrows': { theAlignmentThatMustBeInTheGame: 'Undead' },
} as const satisfies Readonly<Record<string, ASiteOfTheWorld>>;
