// The other battle factors of a realm's alignment (plan P1-19's alignment abilities family, row P1-19au2; consecrated
// ground's weakening of an Undead or Evil attacker went in B-09d; Smite the Unholy came, "strength: a realm's alignment
// smites its foe"; Savage Fury came in B-09f, "strength: a realm's alignment strengthens a side's whole force"): Shield of the
// Realm's ×1.5 ("strength: a realm's alignment strengthens its defence of its own ground"), Home of the Wild (one
// rounded step of a unit's strength in armStr; the Reign of Fear went in B-09f) and the Deathless March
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
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheStrengthsStages = TheStagesOfEachHookPoint['strength'];

/** "strength: a realm's alignment smites its foe": Smite the Unholy (B-09d, R-290), its row's factor against a foe of an
 *  Evil realm, its greater one against an Undead realm's; none against a foe of any other creed or of no realm. And a
 *  crusade's factor against a realm crusaded against: the runner takes the better of the two (R-285). */
export const A_REALMS_ALIGNMENT_SMITES_ITS_FOE = {
  'smite-the-unholy': (facts) => {
    const row = ALIGNMENT_ABILITIES['smite-the-unholy'];
    const [theEvil, theUndead] = row.theCreedsItActsAgainst;
    if (facts.theFoesAlignment === theUndead) return row.theNumbers.theStrengthAgainstUndead.value;
    return facts.theFoesAlignment === theEvil ? row.theNumbers.theStrengthAgainstEvil.value : null;
  },
  // a crusade (B-09d, R-285): its row's factor against the forces of a realm the side's realm crusades against
  'a-divine-realms-hosts-on-crusade': (facts) =>
    facts.isItAFoeTheRealmCrusadesAgainst
      ? ALIGNMENT_ABILITIES['a-divine-realms-hosts-on-crusade'].theNumbers.theStrengthOnCrusade.value
      : null,
} satisfies Partial<Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment smites its foe"]>>;

/** "strength: a realm's alignment strengthens a side's whole force": Savage Fury (B-09f, R-313), a force of an Evil
 *  realm with any Monster company in it, a garrison with no hero too, at its row's factor attacking or defending; and
 *  Dominion of the Pits (B-09f), at its row's factor in Monster country, each multiplied with the other. */
export const A_REALMS_ALIGNMENT_STRENGTHENS_A_SIDES_WHOLE_FORCE = {
  'savage-fury': (facts) => {
    if (!facts.theForce.some((a) => MONSTER_ARMIES.has(a.type))) return null;
    const { theStrengthAttacking, theStrengthDefending } = ALIGNMENT_ABILITIES['savage-fury'].theNumbers;
    return facts.isItAttacking ? theStrengthAttacking.value : theStrengthDefending.value;
  },
  // Dominion of the Pits (B-09f): a province of the wild's folk whose first beast is a Monster, attacked while no realm
  // holds it, or defended by the realm that holds it
  'dominion-of-the-pits': (facts) => {
    const p = facts.theProvince;
    const isItMonsterCountry =
      isTheRaceTheWildsOrOneOfItsSubRaces(p.race) && MONSTER_ARMIES.has(p.armyTypes?.[0] ?? '');
    const isItTheirDominion = facts.isItAttacking ? p.isItHeldByNoRealm : p.isItHeldByTheSidesRealm;
    return isItMonsterCountry && isItTheirDominion
      ? ALIGNMENT_ABILITIES['dominion-of-the-pits'].theNumbers.theStrengthInMonsterCountry.value
      : null;
  },
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens a side's whole force"]>
>;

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

/** "strength: a realm's alignment strengthens its defence of its own ground": Shield of the Realm's factor (B-09b; ×1.5,
 *  Righteous Defence's ×1.1 before it). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_OWN_GROUND = {
  'shield-of-the-realm': () => ALIGNMENT_ABILITIES['shield-of-the-realm'].theNumbers.theStrengthDefending.value,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStrengthsStages["a realm's alignment strengthens its defence of its own ground"]>
>;

/** "strength: a realm's alignment strengthens its defence of its consecrated ground": Holy defence's factor (B-09d,
 *  R-284). */
export const A_REALMS_ALIGNMENT_STRENGTHENS_ITS_DEFENCE_OF_ITS_CONSECRATED_GROUND = {
  'holy-defence': () => ALIGNMENT_ABILITIES['holy-defence'].theNumbers.theStrengthDefending.value,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStrengthsStages["a realm's alignment strengthens its defence of its consecrated ground"]
  >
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

/** "fate: a realm's alignment holds a beaten host on the field": a host of skeletons alone (at least one company). */
export const A_REALMS_ALIGNMENT_HOLDS_A_BEATEN_HOST_ON_THE_FIELD = {
  'the-deathless-march': (facts) =>
    facts.theCompanies.length > 0 && facts.theCompanies.every((company) => company._isSkeletal),
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStagesOfEachHookPoint['fate']["a realm's alignment holds a beaten host on the field"]>
>;
