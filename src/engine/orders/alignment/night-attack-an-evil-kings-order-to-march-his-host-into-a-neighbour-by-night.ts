// Night Attack (B-09f item 6, R-314): an Evil realm's king's order, free, the king's order for its phase and given once
// a turn (R-256: asked once who may give it has passed him, so one refused for its province still counts as given). It
// is a Move of his host into one neighbouring province (its target, by compass or by province), and everything else as
// a Move (a province at peace turns him back as a Move would); the province is marked as struck by night in this phase
// (battle/a-battle-fought-by-night.ts), so the battle his realm's host opens there is fought by night. The phase read
// the order as a Move by night before any order ran (turn/phase-intents-…: buildPhaseIntents), so no host on Defend
// rode out to meet it. Who may give it (the creed, then the king) is the alignment abilities' registry's, at
// "orderValidity: who may give an alignment order". Each refusal, and the strike, are told in a line. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import { aKingsOrderGivenAlreadyThisTurnIsRefused } from './each-kind-of-kings-order-is-given-once-a-turn.ts';
import { theNeighbourANightAttackFallsOn } from '../../turn/phase-intents-and-dependency-ordering.ts';
import { theNightFallsOn } from '../../battle/a-battle-fought-by-night.ts';
import { resolveMoveOrder } from '../move-order-marches-voyages-and-battles-on-arrival.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Character, Province, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Night Attack: the king `c` marches his host by night into the neighbour `target` names, or is refused with a line. */
export function resolveNightAttackOrder(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  target: string,
  prov: Province | undefined,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm strikes by night');
  theRealmIsHanded(player);
  const tell = (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const theOrder = THE_ALIGNMENT_ORDERS['night-attack'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only an Evil crown strikes by night', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king leads a Night Attack', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  const theNeighbour = theNeighbourANightAttackFallsOn(turnContext, c, { target });
  if (theNeighbour === null) {
    tell({ kind: 'a Night Attack falls only on a neighbouring province', heroName: c.name });
    return;
  }
  theNightFallsOn(turnContext, theNeighbour, c.player, ph);
  tell({
    kind: 'the king strikes by night',
    realm: c.player,
    heroName: c.name,
    provinceName: theNeighbour.name,
  });
  resolveMoveOrder(turnContext, c, ph, false, target, prov, player);
}
