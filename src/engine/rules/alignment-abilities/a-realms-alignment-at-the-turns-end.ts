// A realm's alignment at the turn's end (plan P1-19's alignment abilities family, row P1-19at1): the abilities that add
// to a realm's tax ("turnEnd: a realm's alignment adds to its tax") and, from row P1-19at2, raise a province's tax on
// consecrated ground ("turnEnd: a realm's consecrated ground raises a province's tax"), and from B-09b cut the wage of
// a company on its realm's own ground (Shield of the Realm). Each is handed the facts of its stage and reads its
// numbers from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runner
// (the-registry-of-alignment-abilities.ts) asks those the realm's alignment holds. No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theWageACompanyPaysUnderTheShieldOfTheRealm } from '../../rules-on-plain-values/the-wage-a-company-pays-on-its-realms-own-ground-under-the-shield-of-the-realm.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheTurnsEndsStages = TheStagesOfEachHookPoint['turnEnd'];

/** "turnEnd: a realm's alignment adds to its tax": the Neutral trade, its row's share of the provinces' income, rounded
 *  down. The share is a percentage, so the income is divided by 100 / 20 = 5 exactly: integer division, so Early
 *  Winter's collection and the report's forecast never part by a floating-point hair (`income * 0.2` would). */
export const A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX = {
  'neutral-trade': (facts) =>
    Math.floor(
      (Number(facts.theIncome) || 0) /
        (100 / ALIGNMENT_ABILITIES['neutral-trade'].theNumbers.theShareOfTheProvincesIncome.value),
    ),
} satisfies Partial<Record<AlignmentAbilitySlug, TheTurnsEndsStages["a realm's alignment adds to its tax"]>>;

/** "turnEnd: a realm's consecrated ground raises a province's tax": the province pays its row's share more, rounded to
 *  the nearest gold. The factor is 1 + 50 / 100, exactly 1.5, so the sum is `Math.round(t * 1.5)` as before. */
export const A_REALMS_CONSECRATED_GROUND_RAISES_A_PROVINCES_TAX = {
  'consecrated-ground-tax': (facts) =>
    Math.round(
      facts.theTax * (1 + ALIGNMENT_ABILITIES['consecrated-ground-tax'].theNumbers.theShareMoreTax.value / 100),
    ),
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheTurnsEndsStages["a realm's consecrated ground raises a province's tax"]>
>;

/** "turnEnd: a realm's alignment cuts the wage of a company on its own ground": Shield of the Realm (B-09b), a company
 *  standing in a province its realm owns paying its row's share, the half golds carried
 *  (theWageACompanyPaysUnderTheShieldOfTheRealm, which the order form's ledger and army card read too). */
export const A_REALMS_ALIGNMENT_CUTS_THE_WAGE_OF_A_COMPANY_ON_ITS_OWN_GROUND = {
  'shield-of-the-realm': (facts) => theWageACompanyPaysUnderTheShieldOfTheRealm(facts),
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheTurnsEndsStages["a realm's alignment cuts the wage of a company on its own ground"]>
>;
