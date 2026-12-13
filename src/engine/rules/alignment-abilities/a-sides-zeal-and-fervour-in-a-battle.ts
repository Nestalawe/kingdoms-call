// A side's zeal and fervour in a battle (plan P1-19's alignment abilities family, row P1-19au1): each creed's chance of
// fanatical zeal ("strength: a realm's alignment gives a side its chance of zeal"; the doubling on consecrated ground went
// in B-09d) and the dead fear nothing ("strength: a realm's alignment strengthens a company its commander leads", B-09g:
// skeletal fervour's place; savage fury is a whole-force factor since B-09f). Each reads its numbers from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runners
// (the-registry-of-alignment-abilities.ts) ask those the side's realm's alignment holds. No effect draws a die: the
// chance is returned, and both battles draw the roll where they drew it before.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheStrengthsStages = TheStagesOfEachHookPoint['strength'];

/** A creed's chance of zeal, its row's percentage as a share: 25 / 100 is exactly 0.25, as each of the seven is the
 *  number it was written as before (0.2, 0.15, 0.1, 0; Good's and Divine's 0 since B-09b and B-09d). */
const theChanceOfZealOf = (slug: TheSlugsOfTheZeals): number =>
  ALIGNMENT_ABILITIES[slug].theNumbers.theChanceOfZeal.value / 100;

type TheSlugsOfTheZeals =
  | 'zeal-of-a-divine-realm'
  | 'zeal-of-a-good-realm'
  | 'zeal-of-a-druidic-realm'
  | 'zeal-of-a-neutral-realm'
  | 'zeal-of-a-pagan-realm'
  | 'zeal-of-an-evil-realm'
  | 'zeal-of-an-undead-realm';

/** "strength: a realm's alignment gives a side its chance of zeal": each creed's chance, before its discoveries'. */
export const A_REALMS_ALIGNMENT_GIVES_A_SIDE_ITS_CHANCE_OF_ZEAL = {
  'zeal-of-a-divine-realm': () => theChanceOfZealOf('zeal-of-a-divine-realm'),
  'zeal-of-a-good-realm': () => theChanceOfZealOf('zeal-of-a-good-realm'),
  'zeal-of-a-druidic-realm': () => theChanceOfZealOf('zeal-of-a-druidic-realm'),
  'zeal-of-a-neutral-realm': () => theChanceOfZealOf('zeal-of-a-neutral-realm'),
  'zeal-of-a-pagan-realm': () => theChanceOfZealOf('zeal-of-a-pagan-realm'),
  'zeal-of-an-evil-realm': () => theChanceOfZealOf('zeal-of-an-evil-realm'),
  'zeal-of-an-undead-realm': () => theChanceOfZealOf('zeal-of-an-undead-realm'),
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment gives a side its chance of zeal"]>
>;

/** The dead fear nothing's factor for a realm holding `n` blighted provinces (B-09h item 6): the row's strength, and
 *  its share for each, up to its most; reckoned in thousandths, so 1.5 and three shares of 0.05 are 1.65 as written. */
const theFactorTheDeadFearNothingGives = (n: number): number => {
  const { theStrengthOfASkeletalCompany, theShareOfABlightedProvince, theMostStrength } =
    ALIGNMENT_ABILITIES['the-dead-fear-nothing'].theNumbers;
  const inThousandths = (x: number) => Math.round(x * 1000);
  return (
    Math.min(
      inThousandths(theMostStrength.value),
      inThousandths(theStrengthOfASkeletalCompany.value) + inThousandths(theShareOfABlightedProvince.value) * n,
    ) / 1000
  );
};

/** "strength: a realm's alignment strengthens a company its commander leads": the dead fear nothing (R-325), a skeletal
 *  company of an Undead host its king or any hero leads, at its row's factor, lifted by each blighted province its
 *  realm holds (B-09h item 6); a living company, none. No roll. */
export const A_REALMS_ALIGNMENT_STRENGTHENS_A_COMPANY_ITS_COMMANDER_LEADS = {
  'the-dead-fear-nothing': (facts) =>
    facts.isItSkeletal ? theFactorTheDeadFearNothingGives(facts.theBlightedProvincesItsRealmHolds) : null,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens a company its commander leads"]>
>;
