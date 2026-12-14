// The prices and the scholars of a realm's alignment (plan P1-19's alignment abilities family, row P1-19av1): the
// abilities that set the share of a mercenary band's price a realm pays and lift the band a tier ("orderOutcome: a
// realm's alignment sets the share of a mercenary band's price it pays" and "…lifts a hired band's quality": B-09k's
// the League hires best), and that muster a recruit at a grade ("orderOutcome: a realm's alignment musters a recruit at a
// grade": Blessed levies, B-09d). Each is handed the facts of its stage and reads its numbers
// from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runner
// (the-registry-of-alignment-abilities.ts) asks those the realm's alignment holds. No effect draws a die. (The Druids'
// Creature need is read in src/engine/rules-on-plain-values/, which the player portal shares; Evil's Monsters' went in
// B-09f; the Neutral scholars, who added to a Research's chance, in B-09k, and the Divine blessing of a Bless in B-09d.)
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';
import { discUnitIs } from '../../rules-on-plain-values/units-a-discoverys-effect-reaches-by-type-class-race-and-quality.ts';

type TheOrdersOutcomesStages = TheStagesOfEachHookPoint['orderOutcome'];

/** "orderOutcome: a realm's alignment sets the share of a mercenary band's price it pays": the League hires best, its
 *  row's share. */
export const A_REALMS_ALIGNMENT_SETS_THE_SHARE_OF_A_MERCENARY_BANDS_PRICE_IT_PAYS = {
  'the-league-hires-best': () => ALIGNMENT_ABILITIES['the-league-hires-best'].theNumbers.theShareOfThePrice.value,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheOrdersOutcomesStages["a realm's alignment sets the share of a mercenary band's price it pays"]
  >
>;

/** "orderOutcome: a realm's alignment lifts a hired band's quality": the League hires best, its row's tiers. */
export const A_REALMS_ALIGNMENT_LIFTS_A_HIRED_BANDS_QUALITY = {
  'the-league-hires-best': () => ALIGNMENT_ABILITIES['the-league-hires-best'].theNumbers.theTiersHigher.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheOrdersOutcomesStages["a realm's alignment lifts a hired band's quality"]>
>;

/** "orderOutcome: a realm's alignment marks a band it hires": Condottieri (B-09k item 6, R-393), always. */
export const A_REALMS_ALIGNMENT_MARKS_A_BAND_IT_HIRES = {
  condottieri: () => true,
} satisfies Partial<Record<AlignmentAbilitySlug, TheOrdersOutcomesStages["a realm's alignment marks a band it hires"]>>;

/** "turnStart: a realm's alignment draws the mercenary bands to its capital": the bands come to the League (B-09k item
 *  7, R-390), always. */
export const A_REALMS_ALIGNMENT_DRAWS_THE_MERCENARY_BANDS_TO_ITS_CAPITAL = {
  'the-bands-come-to-the-league': () => true,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['turnStart']["a realm's alignment draws the mercenary bands to its capital"]
  >
>;

/** "orderOutcome: a realm's alignment musters a recruit at a grade": Blessed levies (B-09d), its row's grade for a
 *  company of the realm's own peoples (the discoveries' "humanoid") recruited on the realm's consecrated ground. */
export const A_REALMS_ALIGNMENT_MUSTERS_A_RECRUIT_AT_A_GRADE = {
  'blessed-levies': (facts) =>
    facts.isItRecruitedOnTheRealmsConsecratedGround && discUnitIs('humanoid', facts.theType, true)
      ? ALIGNMENT_ABILITIES['blessed-levies'].theNumbers.theGrade.value
      : null,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheOrdersOutcomesStages["a realm's alignment musters a recruit at a grade"]>
>;
