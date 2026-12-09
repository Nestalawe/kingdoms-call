// The bonds of the vows: the orders a sworn hero may not give (B-09b, Swear a Vow), at the stage "orderValidity: a sworn
// hero's bond forbids an order". A hero of a Good realm swears one of the five vows (THE_VOWS) and keeps it until he
// dies; what a vow forbids is its bond, and the turn refuses an order that breaks it. processOrder (orders/order-
// dispatch-the-checks-before-a-hero-order-and-the-switch.ts) asks the registry's runner, theVowWhoseBondForbidsTheOrder,
// for each order of a hero who holds a vow, before the order's resolver runs, and refuses one his bond forbids with a
// line ("… is bound by the Vow of …: its bond forbids this order"). The runner is handed the vow, not an alignment: the
// vow is the hero's own, and goes with him.
// One bond a vow, keyed by the vow: a check of the order as the bond reads it (its kind, target and extra), true when
// it forbids it, or null for a vow whose bond forbids no order. Items 7 to 11 of B-09b fill them (the Quest, the
// Banner, the Champion, Mercy, the Lore): Mercy's refuses the orders that would give him companies to lead (a Recruit
// Armies to his own column, a Pick Up Army), and the Lore's a Practice of a skill that is neither magic nor Sage (the
// turn loses his every other rise where it would come: theVowWhoseBondForbidsASkillToRise); the turn refuses the
// companies others would give him where they act (theVowWhoseBondForbidsAHeroToLeadCompanies: a recruit or a hand-over
// to him, a coward's host); a bond that is no refusal of an order (a lair's gold halved, the Banner's duel, the
// Champion's spells) is its own rule's, where that rule acts: the Quest's halved gold and the Champion's spells
// below, handed his vow.
import {
  ALIGNMENT_ABILITIES,
  type AVow,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_HERO_ORDERS } from '../../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import {
  theVowWhoseBondForbidsAHeroToLeadCompanies,
  theVowWhoseBondForbidsASkillToRise,
} from '../../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import type { AnOrderAsASwornHerosBondReadsIt, TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** A vow's bond: whether it forbids the order. */
export type ABondOfAVow = (theOrder: AnOrderAsASwornHerosBondReadsIt) => boolean;

/** Whether a Recruit Armies musters its companies into the recruiter's own column: its destination, in its target's
 *  list or its extra's ('to:self', 'to:garrison' or 'to:<a comrade>'), names none or himself. */
const aRecruitMustersToTheRecruiter = (theOrder: AnOrderAsASwornHerosBondReadsIt): boolean => {
  const theDestination = [...theOrder.theTarget.split(','), ...theOrder.theExtra.split(',')]
    .map((t) => t.trim())
    .find((t) => t.startsWith('to:'));
  return theDestination === undefined || theDestination === 'to:self';
};
/** A bond that forbids the hero to lead companies: the orders that would give him some to lead. */
const aBondThatForbidsCompanies: ABondOfAVow = (theOrder) =>
  theVowWhoseBondForbidsAHeroToLeadCompanies({ vow: theOrder.theVow }) !== null &&
  (theOrder.theOrdersKind === THE_HERO_ORDERS.pickup_army.key ||
    (theOrder.theOrdersKind === THE_HERO_ORDERS.recruit.key && aRecruitMustersToTheRecruiter(theOrder)));

/** A bond that lets no skill rise but those its row raises: a Practice of any other (its target is the skill). */
const aBondThatLetsNoOtherSkillRise: ABondOfAVow = (theOrder) =>
  theOrder.theOrdersKind === THE_HERO_ORDERS.practice.key &&
  theVowWhoseBondForbidsASkillToRise({ vow: theOrder.theVow }, theOrder.theTarget) !== null;

/** Each vow's bond, by the vow, in the books' order (null: its bond forbids no order). */
export const THE_BONDS_OF_THE_VOWS: Record<AVow, ABondOfAVow | null> = {
  quest: null,
  banner: null,
  champion: null,
  mercy: aBondThatForbidsCompanies,
  lore: aBondThatLetsNoOtherSkillRise,
};

// Swear a Vow's effect: the vow the hero holds, when its bond forbids the order.
export const A_SWORN_HEROS_BOND_FORBIDS_AN_ORDER = {
  'swear-a-vow': (theOrder) => (THE_BONDS_OF_THE_VOWS[theOrder.theVow]?.(theOrder) === true ? theOrder.theVow : null),
} satisfies Record<'swear-a-vow', TheStagesOfEachHookPoint['orderValidity']["a sworn hero's bond forbids an order"]>;

// The bonds that are no refusal of an order act where their rule acts, each handed the hero's vow (B-09b).
const THE_VOW_OF_THE_QUEST = ALIGNMENT_ABILITIES['the-vow-of-the-quest'];
const THE_VOW_OF_THE_CHAMPION = ALIGNMENT_ABILITIES['the-vow-of-the-champion'];

/** "aHerosStanding: a sworn hero's bond forbids him spells in a fight": the Vow of the Champion's bond, in personal
 *  combat with another hero outside a battle's duel, the fights its boon lifts him in; no other vow's. */
export const A_SWORN_HEROS_BOND_FORBIDS_HIM_SPELLS_IN_A_FIGHT = {
  'the-vow-of-the-champion': (theVow, theSituation) =>
    theVow === THE_VOW_OF_THE_CHAMPION.theVowItIsTheBoonAndBondOf &&
    theSituation === "in personal combat outside a battle's duel",
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a sworn hero's bond forbids him spells in a fight"]
  >
>;

/** "orderOutcome: a sworn hero's bond cuts the gold he wins from a lair": the Vow of the Quest's bond, its row's share
 *  for the hero who holds it; null for any other vow. */
export const A_SWORN_HEROS_BOND_CUTS_THE_GOLD_HE_WINS_FROM_A_LAIR = {
  'the-vow-of-the-quest': (theVow) =>
    theVow === THE_VOW_OF_THE_QUEST.theVowItIsTheBoonAndBondOf
      ? THE_VOW_OF_THE_QUEST.theNumbers.theShareOfALairsGoldHeKeeps.value
      : null,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['orderOutcome']["a sworn hero's bond cuts the gold he wins from a lair"]
  >
>;
