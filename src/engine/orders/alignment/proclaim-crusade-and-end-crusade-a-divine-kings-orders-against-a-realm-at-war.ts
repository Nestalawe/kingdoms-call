// Proclaim Crusade and End Crusade (B-09d item 8; R-285, R-286, R-287): a Divine realm's king names a realm (the
// order's target: its index). Proclaim: a realm his realm is at war with and doesn't crusade against already, for its
// price (a share of the gold the realm collected at its last Early Winter, rounded up: rules-on-plain-values/a-divine-
// realms-crusade-its-price-and-the-checks-a-proclaim-makes.ts); the crusade is kept on the realm's record with the turn.
// End: a realm it crusades against; the crusade ends at once. Each is the king's order for its phase, and each kind is
// given once a turn (R-256: asked once who may give it has passed him, so one refused for its realm still counts as
// given). Who may give each (the creed, then the king) is the alignment abilities' registry's, at "orderValidity: who
// may give an alignment order". Early Winter takes each crusade's price again, or ends it (turn/early-winter-a-divine-
// realms-crusades-paid-or-ended.ts); the battles read the record (realms/relations-and-captures.ts,
// doesTheRealmCrusadeAgainst). Each refusal, the proclaim and the end are told in a line. No die.
import { THE_ALIGNMENT_ORDERS } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { thePriceOfACrusadeForARealm } from '../../realms/the-price-of-a-crusade-for-a-realm.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../../turn/events-and-their-audiences.ts';
import { servesARealm } from '../spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { theRealmIsHanded } from '../recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theCheckAnAlignmentOrderRefusesAHeroOn } from '../../rules/the-registry-of-alignment-abilities.ts';
import { areEnemies } from '../../realms/relations-and-captures.ts';
import { whyAKingMayNotProclaimACrusade } from '../../rules-on-plain-values/a-divine-realms-crusade-its-price-and-the-checks-a-proclaim-makes.ts';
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

/** The line-writer of a king's order: a line to his realm alone. */
function theTellerFor(turnContext: TurnContext, c: Character & { readonly player: number }) {
  return (fact: TheFactOfTheRealmWorksOrdersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
}

/** Proclaim Crusade: the king `c` proclaims a crusade against the realm `target` names, or is refused with a line. */
export function resolveProclaimCrusadeOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  // Only a hero of a realm acts in a phase, and processOrder hands him his realm; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm proclaims a crusade');
  theRealmIsHanded(player);
  const tell = theTellerFor(turnContext, c);
  const theOrder = THE_ALIGNMENT_ORDERS['proclaim-crusade'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only a Divine crown proclaims a crusade', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king proclaims a crusade', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  const theFoe = theRealmNamed(turnContext, target);
  const theAnswer = whyAKingMayNotProclaimACrusade({
    theFoe,
    hisRealm: c.player,
    areTheyAtWar: () => areEnemies(turnContext, c.player, theFoe),
    theCrusades: () => player.crusades ?? [],
    thePrice: () => thePriceOfACrusadeForARealm(player._goldCollectedAtTheLastEarlyWinter),
    theTreasury: () => player.gold || 0,
  });
  const theFoesName = theFoe === null ? '' : (G.players[theFoe]?.name ?? '');
  if (theAnswer.refused === 'it names no other realm') {
    tell({ kind: 'a crusade must name another realm', heroName: c.name });
    return;
  }
  if (theAnswer.refused === 'they are not at war') {
    tell({ kind: 'a crusade is proclaimed only against a realm at war', heroName: c.name, foeName: theFoesName });
    return;
  }
  if (theAnswer.refused === 'the realm crusades against it already') {
    tell({ kind: 'the realm already crusades against the foe', heroName: c.name, foeName: theFoesName });
    return;
  }
  if (theAnswer.refused === 'the treasury cannot pay') {
    tell({ kind: 'the treasury cannot pay for a crusade', heroName: c.name, cost: theAnswer.thePrice });
    return;
  }
  if (theFoe === null) return; // (refused above: it names no other realm)
  player.gold = (player.gold || 0) - theAnswer.thePrice;
  player.crusades = [...(player.crusades ?? []), { against: theFoe, since: G.turn }];
  tell({ kind: 'a Divine king proclaims a crusade', heroName: c.name, foeName: theFoesName, cost: theAnswer.thePrice });
}

/** End Crusade: the king `c` ends the crusade against the realm `target` names, or is refused with a line. */
export function resolveEndCrusadeOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  player: Realm | undefined,
): void {
  const { G } = turnContext;
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm ends a crusade');
  theRealmIsHanded(player);
  const tell = theTellerFor(turnContext, c);
  const theOrder = THE_ALIGNMENT_ORDERS['end-crusade'];
  const whoMayGiveIt = theCheckAnAlignmentOrderRefusesAHeroOn(theOrder, {
    isHeTheKing: c.isKing,
    theAlignmentOfHisRealm: G.players[c.player]?.alignment,
  });
  if (whoMayGiveIt === 'his realm is not of its creed') {
    tell({ kind: 'only a Divine crown ends a crusade', heroName: c.name });
    return;
  }
  if (whoMayGiveIt === 'he is not the king') {
    tell({ kind: 'only the king ends a crusade', heroName: c.name });
    return;
  }
  if (aKingsOrderGivenAlreadyThisTurnIsRefused(turnContext, c, player, theOrder)) return;
  const theFoe = theRealmNamed(turnContext, target);
  const theCrusades = player.crusades ?? [];
  if (theFoe === null || !theCrusades.some((x) => x.against === theFoe)) {
    tell({ kind: 'the realm holds no crusade against the realm named', heroName: c.name });
    return;
  }
  player.crusades = theCrusades.filter((x) => x.against !== theFoe);
  tell({ kind: 'a Divine king ends a crusade', heroName: c.name, foeName: G.players[theFoe]?.name ?? '' });
}
