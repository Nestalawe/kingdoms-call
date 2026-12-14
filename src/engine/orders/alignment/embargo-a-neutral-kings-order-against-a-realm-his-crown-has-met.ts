// Embargo (B-09k item 9; R-391, R-392): a Neutral realm's king names a realm his crown has met (the order's target: its
// index), not his own, for its price. The realm named keeps the last turn the Embargo covers (this turn's Early Winter
// and the next ones, its row's turns: rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-
// a-beast.ts); a new one on the same realm starts them again and is paid again, and the later end counts (R-391).
// Early Winter reads it (the tax cut), and so does the price the Recruit Armies order charges (a beast's doubled). The
// king's order for its phase, given once a turn (R-256). Who may give it (the creed, then the king) is the alignment
// abilities' registry's, at "orderValidity: who may give an alignment order". Each refusal and the Embargo are told in
// a line to the king's realm; the realm named is told it is under an Embargo. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import { realmHasMet } from '../../realms/relations-and-captures.ts';
import {
  THE_PRICE_OF_AN_EMBARGO,
  theTurnAnEmbargoEndsIn,
  whyAKingMayNotLayAnEmbargo,
} from '../../rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-a-beast.ts';
import { aKingsOrderGivenAlreadyThisTurnIsRefused } from './each-kind-of-kings-order-is-given-once-a-turn.ts';
import type { TheFactOfTheRealmWorksOrdersLine } from '../the-facts-the-realm-works-orders-lines-record.ts';
import type { Character, Realm } from '../../../schemas/saved-game-state.ts';
import type { TurnContext } from '../../turn/context.ts';

/** The realm the order's target names (its index, as words), or null for none the game holds. */
function theRealmNamed(turnContext: TurnContext, target: string): number | null {
  const t = target.trim();
  if (!/^\d+$/.test(t)) return null;
  const i = Number(t);
  return turnContext.G.players[i] ? i : null;
}

/** Embargo: the king `c` lays an Embargo on the realm `target` names, or is refused with a line. */
export function resolveEmbargoOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm lays an embargo');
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
  const theOrder = THE_ALIGNMENT_ORDERS.embargo;
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only a Neutral crown lays an embargo', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king lays an embargo', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  const theNamed = theRealmNamed(turnContext, target);
  const theAnswer = whyAKingMayNotLayAnEmbargo({
    theRealm: theNamed,
    hisRealm: c.player,
    hasHisCrownMetIt: () => theNamed !== null && realmHasMet(turnContext, c.player, theNamed),
    theTreasury: () => player.gold || 0,
  });
  const theRealm = theNamed === null ? undefined : G.players[theNamed];
  if (theAnswer.refused === 'it names no other realm' || !theRealm) {
    tell({ kind: 'an embargo must name another realm', heroName: c.name });
    return;
  }
  if (theAnswer.refused === 'his crown has not met it') {
    tell({ kind: 'an embargo names only a realm the crown has met', heroName: c.name, realmName: theRealm.name });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'the treasury cannot pay for an embargo', heroName: c.name, cost: THE_PRICE_OF_AN_EMBARGO });
    return;
  }
  player.gold = (player.gold || 0) - THE_PRICE_OF_AN_EMBARGO;
  const until = theTurnAnEmbargoEndsIn(G.turn, theRealm._embargoedUntil);
  theRealm._embargoedUntil = until;
  tell({
    kind: 'a Neutral king lays an embargo',
    heroName: c.name,
    realmName: theRealm.name,
    cost: THE_PRICE_OF_AN_EMBARGO,
    until,
  });
  emit(turnContext, {
    type: 'system',
    fact: { kind: 'a realm is put under an embargo', byRealmName: player.name, until },
    audience: { actor: c.player, realms: [theRealm.id] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
}
