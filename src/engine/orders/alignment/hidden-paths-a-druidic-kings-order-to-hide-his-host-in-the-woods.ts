// Hidden Paths (B-09i item 10; R-361, R-362): a Druidic realm's king's order, free, but the king's order for its phase,
// and given once a turn (R-256). Given anywhere, it marks the realm (`_hiddenPathsThisTurn`) for the rest of the turn
// and its views; the turn's start lifts it (before-the-first-phase-…ts), so it holds until the next turn's orders.
// While the mark holds, the king's host is hidden whenever it stands in forest or jungle: from the sight that shows a
// rival's host next to a realm's land and from Good's Watch-fires (the sight's rule: theHiddenPathsHideHim, src/engine/
// sight/heroes-in-sight-features-discovered-and-army-size-bands.ts). Who may give it (the creed, then the king) is the
// alignment abilities' registry's, at "orderValidity: who may give an alignment order". Each refusal and the order are
// told in a line. No die.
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

/** Hidden Paths: the king `c` takes the hidden paths (his realm is marked for the turn), or is refused with a line. */
export function resolveHiddenPathsOrder(turnContext: TurnContext, c: Character, player: Realm | undefined): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm takes the hidden paths');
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
  const theOrder = THE_ALIGNMENT_ORDERS['hidden-paths'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only a Druidic crown walks the hidden paths', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king walks the hidden paths', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  player._hiddenPathsThisTurn = true;
  tell({ kind: 'the king takes the hidden paths', heroName: c.name });
}
