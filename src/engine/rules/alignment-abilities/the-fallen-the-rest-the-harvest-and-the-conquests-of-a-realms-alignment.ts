// The fallen, the Rest, the harvest and the conquests of a realm's alignment (plan P1-19's alignment abilities family,
// row P1-19ax1): the abilities that raise a realm's fallen on holy ground ("turnStart: a realm's alignment raises its
// fallen on holy ground": Divine grace; the Divine Rest went in B-09d), claim gold for each foe destroyed ("fate: a realm's alignment claims gold for each foe destroyed": the Blood
// Harvest) and lay terror after a victory ("fate: a realm's alignment lays terror after its victory": Terror, B-09f). Each
// reads its numbers from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runner
// (the-registry-of-alignment-abilities.ts) asks those the realm's alignment holds. No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** "turnStart: a realm's alignment raises its fallen on holy ground": Divine grace, its row's turns until a hero's
 *  return and a king's (R-491), and share of health. */
export const A_REALMS_ALIGNMENT_RAISES_ITS_FALLEN_ON_HOLY_GROUND = {
  'divine-grace': () => {
    const theNumbers = ALIGNMENT_ABILITIES['divine-grace'].theNumbers;
    return {
      theTurnsUntilTheReturn: theNumbers.theTurnsUntilTheReturn.value,
      theTurnsUntilAKingsReturn: theNumbers.theTurnsUntilAKingsReturn.value,
      theShareOfHealth: theNumbers.theShareOfHealthTheFallenRiseWith.value,
    };
  },
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['turnStart']["a realm's alignment raises its fallen on holy ground"]
  >
>;

/** "orderOutcome: a realm's alignment multiplies a rest's whole heal": Fellowship of the Table (B-09c1, R-271), its row's
 *  factor when a companion stands beside him (R-268), else none. */
export const A_REALMS_ALIGNMENT_MULTIPLIES_A_RESTS_WHOLE_HEAL = {
  'fellowship-of-the-table': (facts) =>
    facts.theCompanionsBesideHim > 0
      ? ALIGNMENT_ABILITIES['fellowship-of-the-table'].theNumbers.theFactorOfARestWithACompanion.value
      : null,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['orderOutcome']["a realm's alignment multiplies a rest's whole heal"]
  >
>;

/** "fate: a realm's alignment claims gold for each foe destroyed": the Blood Harvest, its row's gold, and its row's
 *  chance (a percentage, given as a share) that a company of the victor's rises (B-09j, R-375). */
export const A_REALMS_ALIGNMENT_CLAIMS_GOLD_FOR_EACH_FOE_DESTROYED = {
  'a-pagan-victors-blood-harvest': () => {
    const { theGoldForEachFoeDestroyed, theChanceACompanyRises } =
      ALIGNMENT_ABILITIES['a-pagan-victors-blood-harvest'].theNumbers;
    const theWhole = 100; // a percentage's whole
    return {
      theGold: theGoldForEachFoeDestroyed.value,
      theChanceACompanyRises: theChanceACompanyRises.value / theWhole,
    };
  },
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['fate']["a realm's alignment claims gold for each foe destroyed"]
  >
>;

/** "fate: a realm's alignment lays terror after its victory": Terror (B-09f; the Terror doctrine's half of the old
 *  doctrine, which went), always. */
/** "fate: a realm's alignment turns the beaten deserters mercenary": deserters turn mercenary (B-09k item 8, R-386),
 *  always. */
export const A_REALMS_ALIGNMENT_TURNS_THE_BEATEN_DESERTERS_MERCENARY = {
  'deserters-turn-mercenary': () => true,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['fate']["a realm's alignment turns the beaten deserters mercenary"]
  >
>;

/** "fate: a realm's alignment takes the foe its hero strikes down captive": Ransom (B-09l item 4, R-401, R-402),
 *  always. */
export const A_REALMS_ALIGNMENT_TAKES_THE_FOE_ITS_HERO_STRIKES_DOWN_CAPTIVE = {
  ransom: () => true,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['fate']["a realm's alignment takes the foe its hero strikes down captive"]
  >
>;

export const A_REALMS_ALIGNMENT_LAYS_TERROR_AFTER_ITS_VICTORY = {
  terror: () => true,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStagesOfEachHookPoint['fate']["a realm's alignment lays terror after its victory"]>
>;
