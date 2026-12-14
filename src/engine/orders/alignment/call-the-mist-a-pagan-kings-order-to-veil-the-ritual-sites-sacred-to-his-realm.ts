// Call the Mist (B-09j item 10; R-382, R-383): a Pagan realm's king's order, free, but the king's order for its phase,
// and given once a turn (R-256). Given anywhere, it marks the realm (`_mistThisTurn`) from the order to the turn's end
// and its views; the turn's start lifts it (before-the-first-phase-…ts). While the mark holds, a mist covers each woken
// ritual site sacred to the realm and the provinces beside it (src/engine/sight/the-mist-a-pagan-king-calls-…ts): every
// hero and host there is hidden from realms not the realm's allies, but by a Spy or Clairvoyance, and their Defend
// doesn't ride out there. Who may give it (the creed, then the king) is the alignment abilities' registry's, at
// "orderValidity: who may give an alignment order". Each refusal and the order are told in a line. No die.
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
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Character, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Call the Mist: the king `c` calls the mist (his realm is marked for the turn), or is refused with a line. */
export function resolveCallTheMistOrder(turnContext: TurnContext, c: Character, player: Realm | undefined): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm calls the mist');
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
  const theOrder = THE_ALIGNMENT_ORDERS['call-the-mist'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only a Pagan crown calls the mist', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king calls the mist', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  player._mistThisTurn = true;
  tell({ kind: 'the king calls the mist', heroName: c.name });
}
