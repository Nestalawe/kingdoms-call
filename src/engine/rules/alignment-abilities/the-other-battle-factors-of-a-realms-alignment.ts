// The other battle factors of a realm's alignment (plan P1-19's alignment abilities family, row P1-19au2; consecrated
// ground's weakening of an Undead or Evil attacker went in B-09d; Smite the Unholy came, "strength: a realm's alignment
// smites its foe"; Savage Fury came in B-09f, "strength: a realm's alignment strengthens a side's whole force"): Shield of the
// Realm's ×1.5 ("strength: a realm's alignment strengthens its defence of its own ground"), Home of the Wild (a
// whole-force factor since B-09i, R-352; the Reign of Fear went in B-09f; the Deathless March in B-09g), and the Vow of the Banner's ×1.5 ("strength: a sworn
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
import {
  theFactorFavourLiftsACompanyBy,
  theFactorTheGroundOfTheOldGodsGives,
} from '../../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import type {
  ASideAsItsRealmsAlignmentStrengthensItsWholeForce,
  TheStagesOfEachHookPoint,
} from '../the-registry-of-content-effects.ts';

type TheStrengthsStages = TheStagesOfEachHookPoint['strength'];

/** Whether a side stands on the Ground of the Old Gods (B-09j, R-374): it defends a province its realm holds that
 *  holds a ritual site. */
const isItTheGroundOfTheOldGods = (facts: ASideAsItsRealmsAlignmentStrengthensItsWholeForce): boolean =>
  !facts.isItAttacking && facts.theProvince.isItHeldByTheSidesRealm && facts.theProvince.doesItHoldARitualSite === true;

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
 *  realm with any Monster company in it, a garrison with no hero too, at its row's factor attacking or defending;
 *  Dominion of the Pits (B-09f), at its row's factor in Monster country; and Home of the Wild (B-09i, R-352), a
 *  Druidic realm's whole force in a forest or jungle province; and The beasts are yours (B-09i, R-353), a Druidic
 *  realm's host attacking a Creature province no realm holds; each multiplied with the others. */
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
  // Home of the Wild (B-09i, R-352): every company of the side, attacking or defending, in a forest or jungle province
  'home-of-the-wild': (facts) =>
    facts.theProvince.terrain === 'forest' || facts.theProvince.terrain === 'jungle'
      ? ALIGNMENT_ABILITIES['home-of-the-wild'].theNumbers.theStrengthInForestAndJungle.value
      : null,
  // The beasts are yours (B-09i, R-353): attacking a province no realm holds whose wild host is Creatures, the mirror
  // of Dominion of the Pits' Monster country (a Monster province doesn't count)
  'the-beasts-are-yours': (facts) => {
    const p = facts.theProvince;
    const isItCreatureCountry =
      isTheRaceTheWildsOrOneOfItsSubRaces(p.race) && CREATURE_ARMIES.has(p.armyTypes?.[0] ?? '');
    return facts.isItAttacking && p.isItHeldByNoRealm && isItCreatureCountry
      ? ALIGNMENT_ABILITIES['the-beasts-are-yours'].theNumbers.theStrengthInCreatureCountry.value
      : null;
  },
  // Favour of the Old Gods (B-09j, R-372, R-373): every company of the side, attacking or defending, by its realm's
  // Favour, the row's percentage a point, no cap; none at Favour 0, and none where Ground of the Old Gods stands in its
  // place (R-374)
  'favour-of-the-old-gods': (facts) =>
    facts.theFavourOfTheSidesRealm > 0 && !isItTheGroundOfTheOldGods(facts)
      ? theFactorFavourLiftsACompanyBy(facts.theFavourOfTheSidesRealm)
      : null,
  // Ground of the Old Gods (B-09j, R-374): defending a province its realm holds that holds a ritual site, the row's
  // factor or the Favour's, whichever is higher, in place of Favour
  'ground-of-the-old-gods': (facts) =>
    isItTheGroundOfTheOldGods(facts) ? theFactorTheGroundOfTheOldGodsGives(facts.theFavourOfTheSidesRealm) : null,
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
