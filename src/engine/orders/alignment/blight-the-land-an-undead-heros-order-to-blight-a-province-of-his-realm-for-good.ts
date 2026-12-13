// Blight the Land (B-09h item 4, R-338 to R-340): an Undead realm's hero's order, any hero's, the king's too: the
// humanoid province of his realm he stands in is blighted, for good, for the row's price. Who may give it (the creed
// alone) is the alignment abilities' registry's, at "orderValidity: who may give an alignment order"; the checks are
// the shared ones on plain values (whyAHeroMayNotBlightAProvince): his realm's province, never a capital (any realm's
// founding capital), never the wild's land, never blighted already, and the treasury. The mark is the world's
// (layBlight). It draws no die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { homeProvinceIdFor } from '../../grand-design.ts';
import { isBlighted, layBlight } from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { theProvinceIsHanded, theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { whyAHeroMayNotBlightAProvince } from '../../rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import type { Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';

export function resolveBlightTheLandOrder(
  turnContext: TurnContext,
  c: Character,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm blights the land');
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(THE_ALIGNMENT_ORDERS['blight-the-land'], {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt !== null) {
    tell({ kind: 'only an Undead realm blights the land', heroName: c.name });
    return;
  }
  theRealmIsHanded(player);
  theProvinceIsHanded(prov);
  const theAnswer = whyAHeroMayNotBlightAProvince({
    itIsHisRealms: prov.owner === c.player,
    isItACapital: () => G.players.some((_, pi) => homeProvinceIdFor(G, pi) === prov.id),
    theRaceOfItsFolk: () => prov.race,
    isItBlightedAlready: () => isBlighted(G.world, prov.id),
    theTreasury: () => player.gold || 0,
  });
  if (theAnswer.refused === 'it is not a province of his realm') {
    tell({ kind: 'only land of the realm can be blighted', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'it is a capital') {
    tell({ kind: 'a capital is never blighted', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === "it is the wild's land") {
    tell({ kind: "the wild's land is never blighted", heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'it is blighted already') {
    tell({ kind: 'the province is blighted already', heroName: c.name, provinceName: prov.name });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'the treasury cannot pay to blight the land', heroName: c.name, cost: theAnswer.thePrice });
    return;
  }
  player.gold -= theAnswer.thePrice;
  layBlight(G.world, prov.id);
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: 'a hero blights the land',
      realm: c.player,
      heroName: c.name,
      provinceName: prov.name,
      cost: theAnswer.thePrice,
    },
    audience: { actor: c.player, realms: [c.player], seen: 'there' },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
    env: true,
  });
}
