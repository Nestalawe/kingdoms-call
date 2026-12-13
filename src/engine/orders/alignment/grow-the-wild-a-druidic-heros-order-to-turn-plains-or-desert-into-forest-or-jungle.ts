// Grow the Wild (B-09i item 11, R-363, R-364): a Druidic realm's hero's order, any hero's, the king's too: the plains or
// desert province of his realm he stands in becomes forest or jungle (the ground the order's target names), for good,
// for the row's price. Who may give it (the creed alone) is the alignment abilities' registry's, at "orderValidity: who
// may give an alignment order"; the checks are the shared ones on plain values (whyAHeroMayNotGrowTheWild): the ground
// named, his realm's province, plains or desert beneath, his Druid as a mastery reads it (R-356), and the treasury. Only
// the ground changes (R-364). Under a Flood the ground beneath the water grows, which the turn's end gives back; a parted
// sea is sea beneath; on a flooded province parted, the land beneath grows. It draws no die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { theProvinceIsHanded, theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theGroundBeneath, whyAHeroMayNotGrowTheWild } from '../../rules-on-plain-values/grow-the-wild-its-checks.ts';
import { theDruidAMasteryReadsOf } from '../../titles/perks.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import type { Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';

/** A province as Flood and Part Sea mark it: the ground the turn's end gives back. */
interface AProvinceTheWaterMayCover {
  terrain: string;
  _flood?: { orig: string } | undefined;
  _partSea?: { orig: string } | undefined;
}

export function resolveGrowTheWildOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm grows the wild');
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const theAlignmentOfHisRealm = G.players[c.player]?.alignment;
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['grow-the-wild'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm,
  });
  if (whoMayGiveIt !== null) {
    tell({ kind: 'only a Druidic realm grows the wild', heroName: c.name });
    return;
  }
  theRealmIsHanded(player);
  theProvinceIsHanded(prov);
  const where: AProvinceTheWaterMayCover = prov;
  const theAnswer = whyAHeroMayNotGrowTheWild({
    whatTheOrderNames: target,
    itIsHisRealms: prov.owner === c.player,
    theGroundBeneath: () => theGroundBeneath(where),
    theDruidHeCounts: () => theDruidAMasteryReadsOf(c, theAlignmentOfHisRealm),
    theTreasury: () => player.gold || 0,
  });
  if (theAnswer.refused === 'it names neither forest nor jungle') {
    tell({ kind: 'the wild grows forest or jungle', heroName: c.name });
    return;
  }
  if (theAnswer.refused === 'it is not a province of his realm') {
    tell({ kind: 'only land of the realm grows wild', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'it is not plains or desert') {
    tell({ kind: 'only plains or desert grow wild', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'he lacks the Druid') {
    tell({ kind: 'a hero lacks the Druid to grow the wild', heroName: c.name, level: theAnswer.theLeastDruid });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'the treasury cannot pay to grow the wild', heroName: c.name, cost: theAnswer.thePrice });
    return;
  }
  player.gold -= theAnswer.thePrice;
  // the ground the turn's end gives back (theGroundBeneath's): beneath a Flood's water, or the land a Part Sea parted
  // from a Flood (a parted sea is refused above), else the province's own
  if (where._flood) where._flood.orig = theAnswer.theGround;
  else if (where._partSea) where._partSea.orig = theAnswer.theGround;
  else where.terrain = theAnswer.theGround;
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: 'a hero grows the wild',
      realm: c.player,
      heroName: c.name,
      provinceName: prov.name,
      ground: theAnswer.theGround,
      cost: theAnswer.thePrice,
    },
    audience: { actor: c.player, realms: [c.player], seen: 'there' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
    env: true,
  });
}
