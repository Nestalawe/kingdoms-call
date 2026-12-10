// The other battle factors of a realm's alignment (plan P1-19's alignment abilities family, row P1-19au2): consecrated
// ground weakening an Undead or Evil attacker ("strength: consecrated ground weakens an attacker's host"), Shield of the
// Realm's ×1.5 ("strength: a realm's alignment strengthens its defence of its own ground"), Home of the Wild and the Reign of
// Fear (two stages, each one rounded step of a unit's strength at its own point of armStr) and the Deathless March
// ("fate: a realm's alignment holds a beaten host on the field"), and the Vow of the Banner's ×1.5 ("strength: a sworn
// commander's vow strengthens his host attacking outside his realm's land", B-09b, handed his vow). Each reads its numbers from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the runners
// (the-registry-of-alignment-abilities.ts) ask those the alignment handed holds. None draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  CREATURE_ARMIES,
  MONSTER_ARMIES,
} from '../../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheStrengthsStages = TheStagesOfEachHookPoint['strength'];

/** "strength: a sworn commander's vow strengthens his host attacking outside his realm's land": the Vow of the
 *  Banner's factor, for the commander who holds it (B-09b). */
export const A_SWORN_COMMANDERS_VOW_STRENGTHENS_HIS_HOST_ATTACKING_OUTSIDE_HIS_REALMS_LAND = {
  'the-vow-of-the-banner': (theVow) => {
    const row = ALIGNMENT_ABILITIES['the-vow-of-the-banner'];
    return theVow === row.theVowItIsTheBoonAndBondOf ? row.theNumbers.theStrengthAttacking.value : null;
  },
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStrengthsStages["a sworn commander's vow strengthens his host attacking outside his realm's land"]
  >
>;

/** "strength: consecrated ground weakens an attacker's host": an attacker of a creed the row names fights at 1 less
 *  its share, as (100 − 15) / 100, exactly the 0.85 it was. */
export const CONSECRATED_GROUND_WEAKENS_AN_ATTACKERS_HOST = {
  'consecrated-ground-weakens-an-unholy-attacker': (facts) => {
    const row = ALIGNMENT_ABILITIES['consecrated-ground-weakens-an-unholy-attacker'];
    // (the row's list, read as names: its `as const` literals can't be asked for any string)
    const theCreeds: readonly string[] = row.theCreedsItActsAgainst;
    return theCreeds.includes(facts.theAttackersAlignment) ? (100 - row.theNumbers.theShareWeaker.value) / 100 : null;
  },
} satisfies Partial<Record<AlignmentAbilitySlug, TheStrengthsStages["consecrated ground weakens an attacker's host"]>>;

/** "strength: a realm's alignment strengthens its defence of its own ground": Shield of the Realm's factor (B-09b; ×1.5,
 *  Righteous Defence's ×1.1 before it). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_OWN_GROUND = {
  'shield-of-the-realm': () => ALIGNMENT_ABILITIES['shield-of-the-realm'].theNumbers.theStrengthDefending.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens its defence of its own ground"]>
>;

/** "strength: a realm's alignment strengthens its defence of its ally's ground": the factor a host of a Good realm or
 *  of its ally fights at defending the other's province (B-09c2 item 11), multiplied with Shield of the Realm's stage's
 *  neighbours (R-258). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_ALLYS_GROUND = {
  'a-good-realm-and-its-ally-fight-harder-defending-each-others-land': () =>
    ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-fight-harder-defending-each-others-land'].theNumbers
      .theStrengthDefendingTheAllysLand.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens its defence of its ally's ground"]>
>;

/** "strength: a realm's alignment strengthens its host in a just war": the factor a host of a Good realm fights at against a realm that declared war on it or its ally
 *  (B-09c2 item 13, R-279), multiplied with the battle's other factors (R-258). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_ITS_HOST_IN_A_JUST_WAR = {
  'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it': () =>
    ALIGNMENT_ABILITIES['a-good-realm-fights-a-just-war-against-the-realm-that-declared-it'].theNumbers
      .theStrengthInAJustWar.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens its host in a just war"]>
>;

/** "strength: a realm's alignment strengthens a unit in the wild": a Creature unit in forest or jungle, at its row's
 *  factor. */
export const A_REALMS_ALIGNMENT_STRENGTHENS_A_UNIT_IN_THE_WILD = {
  'home-of-the-wild': (facts) =>
    (facts.theTerrain === 'forest' || facts.theTerrain === 'jungle') && CREATURE_ARMIES.has(facts.theUnitType)
      ? ALIGNMENT_ABILITIES['home-of-the-wild'].theNumbers.theStrengthOfACreature.value
      : null,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens a unit in the wild"]>
>;

/** "strength: a realm's alignment strengthens a unit by its reign of fear": a Monster unit, at its row's factor (the
 *  caller asks only for an attacker on ground its realm's Terror grips). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_A_UNIT_BY_ITS_REIGN_OF_FEAR = {
  'reign-of-fear': (facts) =>
    MONSTER_ARMIES.has(facts.theUnitType)
      ? ALIGNMENT_ABILITIES['reign-of-fear'].theNumbers.theStrengthOfAMonster.value
      : null,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens a unit by its reign of fear"]>
>;

/** "fate: a realm's alignment holds a beaten host on the field": a host of skeletons alone (at least one company). */
export const A_REALMS_ALIGNMENT_HOLDS_A_BEATEN_HOST_ON_THE_FIELD = {
  'the-deathless-march': (facts) =>
    facts.theCompanies.length > 0 && facts.theCompanies.every((company) => company._isSkeletal),
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStagesOfEachHookPoint['fate']["a realm's alignment holds a beaten host on the field"]>
>;
