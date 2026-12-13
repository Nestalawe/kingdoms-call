// Consecrate (plan P1-19's alignment abilities family, row P1-19aw2; a hero's order since B-09d): a Divine realm's
// hero sanctifies the province he stands in, for its price. Who may give it (the creed alone) is the alignment
// abilities' registry's, at "orderValidity: who may give an alignment order"; the checks are the shared ones on plain
// values (whyAHeroMayNotConsecrateAProvince): his realm's province, not the capital, not holy already, beside the
// capital while the realm holds it or beside its holy ground, his White Magic as it counts, and the treasury. It draws
// no die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { homeProvinceIdFor } from '../../grand-design.ts';
import {
  consecratedIds,
  isBlighted,
  isDesecrated,
  layConsecratedGround,
} from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { getNeighborsP } from '../../world/map-helpers.ts';
import { effStat } from '../../heroes/effective-skills-and-hidden-heroes.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { theProvinceIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { whyAHeroMayNotConsecrateAProvince } from '../../rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import type { Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
// DIVINE — Consecrate: sanctify the province the hero stands in, one province at a time outward from the capital.
export function resolveConsecrateOrder(
  turnContext: TurnContext,
  c: Character,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase (actingThisPhase passes none without one, and Release Hero frees only the
  // hero who gives it, for the phases after), so he serves one; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm consecrates');
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS.consecrate, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt !== null) {
    // (its checks ask the creed alone, B-09d)
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the gods answer a consecration only from a Divine crown', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  theRealmIsHanded(player); // his realm (processOrder's: there is one, for it is of the creed)
  theProvinceIsHanded(prov); // the province he stands in (processOrder's: there is one)
  // the checks on plain values (plan P1-11e22), each fact asked only once the checks before it have passed
  const theAnswer = whyAHeroMayNotConsecrateAProvince({
    theProvinceId: prov.id,
    itIsHisRealms: prov.owner === c.player,
    theCapital: () => {
      // its founding capital, while the realm holds it (R-283)
      const theHomeId = homeProvinceIdFor(G, c.player);
      return theHomeId != null && G.world.provinces[theHomeId]?.owner === c.player ? theHomeId : null;
    },
    isItBlighted: () => isBlighted(G.world, prov.id),
    isItDesecrated: () => isDesecrated(G.world, prov.id),
    theConsecrated: () => consecratedIds(player),
    theProvincesBesideIt: () => getNeighborsP(prov, G.world.cols, G.world.rows, G.world.provinces).map((x) => x.id),
    hisWhiteAsItCounts: () => effStat(turnContext, c, 'white'),
    theTreasury: () => player.gold || 0,
  });
  if (theAnswer.refused === 'it is not a province of his realm') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'only a province of the realm can be consecrated', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'it is the capital') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the capital is where holy ground begins', heroName: c.name, provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'it is desecrated') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'desecrated land is never made holy again', heroName: c.name, provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'it is blighted') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'blighted land is never made holy', heroName: c.name, provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'it is consecrated already') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the province is already consecrated', provinceName: prov.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'it borders neither the capital nor holy ground') {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'holy ground grows only beside the capital or holy ground',
        heroName: c.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'his White Magic is too low') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'consecration flows from the White arts', heroName: c.name, theLeast: theAnswer.theLeast },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the treasury cannot pay for a consecration', heroName: c.name, cost: theAnswer.thePrice },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  const { theConsecrated: _cList, thePrice } = theAnswer;
  player.gold -= thePrice;
  layConsecratedGround(_cList, prov.id); // the marks' module lays it (plan P1-19ay2)
  // 2026-10-15 (Toby, D8): no Hierophant merit — consecrating was a creed-only route to a title (R-116). Bless Province,
  // Holy Symbol and Resurrect still count.
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: 'a hero consecrates a province',
      heroName: c.name,
      provinceName: prov.name,
      consecrated: _cList.length,
      cost: thePrice,
    },
    audience: { actor: c.player, realms: [c.player], seen: 'there' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
    env: true,
  });
  return;
}
