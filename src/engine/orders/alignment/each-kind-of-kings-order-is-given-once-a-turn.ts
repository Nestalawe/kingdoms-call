// Each kind of king's order is given once a turn (R-256, B-09a): a king may give Consecrate, Call to Arms and Broker
// (and the king's orders the new alignment abilities add) once each a turn, several kinds in the same turn. An order
// counts once he gives it, though the turn then refuses it for its target or its cost (the maintainers' answer of
// 8 December 2026); one refused because his realm is not of its creed, or because he is not the king, was never his to
// give, and doesn't count. The record is the realm's (an heir crowned in the turn gives no second one). Each king's
// order's resolver asks this once it has asked who may give it, before its own checks; a hero's order passes. The rule
// on plain values is the shared one (rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-
// give-each.ts), which the order form's once-a-turn list reads too.
import type { AnAlignmentAbilityGivenAsAnOrder } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aKingsOrderOfThisKindWasGivenThisTurn } from '../../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import type { Character, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** Whether the king's order `order` is refused because the realm's king gave one of its kind already this turn: if so,
 *  the refusal's line is written; if not, a king's order is recorded as given this turn. A hero's order is never
 *  refused here, and not recorded. */
export function aKingsOrderGivenAlreadyThisTurnIsRefused(
  turnContext: TurnContext,
  c: Character & { readonly player: number },
  realm: Realm,
  order: Pick<AnAlignmentAbilityGivenAsAnOrder, 'howItIsUsed' | 'key' | 'name'>,
): boolean {
  if (order.howItIsUsed !== "a king's order") return false;
  const { turn } = turnContext.G;
  if (aKingsOrderOfThisKindWasGivenThisTurn(order, realm._theTurnEachKingsOrderWasLastGiven, turn)) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "the king has already given a king's order of this kind this turn",
        heroName: c.name,
        orderName: order.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return true;
  }
  realm._theTurnEachKingsOrderWasLastGiven = { ...realm._theTurnEachKingsOrderWasLastGiven, [order.key]: turn };
  return false;
}
