// ── EARLY WINTER: A DIVINE REALM'S CRUSADES PAID OR ENDED (B-09d item 8; R-286, R-287) ──
// Early Winter (turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts) hands each realm here,
// once its taxes and other income are collected and before its wages: the gold collected is kept as the realm's last
// collection, which a crusade's price is a share of. Then each crusade the realm keeps, in the order it proclaimed them:
// one whose foe is no longer at war with it, or has no realm left, ends with a line and no price (R-286); one proclaimed
// this turn was paid when proclaimed; any other pays its price (R-287: the row's share of this collection, rounded up)
// with a line, or, the treasury short of it, ends with a line.
import { areEnemies } from '../realms/relations-and-captures.ts';
import { thePriceOfACrusadeForARealm } from '../realms/the-price-of-a-crusade-for-a-realm.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from './events-and-their-audiences.ts';
import type { TheFactOfAnEarlyWintersLine } from './the-facts-early-winters-lines-record.ts';
import type { Realm } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from './context.ts';

/** Keeps `collected` as the realm's last collection, then pays each crusade it keeps, or ends it, each with a line. */
export function theCrusadesARealmPaysForAtEarlyWinter(
  turnContext: TurnContext,
  p: Pick<Realm, 'id' | 'name' | 'gold' | 'crusades' | '_goldCollectedAtTheLastEarlyWinter'>,
  collected: number,
): void {
  const { G } = turnContext;
  p._goldCollectedAtTheLastEarlyWinter = collected;
  const theCrusades = p.crusades ?? [];
  if (theCrusades.length === 0) return;
  const tell = (fact: TheFactOfAnEarlyWintersLine) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: p.id, realms: [p.id] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  };
  const thePrice = thePriceOfACrusadeForARealm(collected);
  p.crusades = theCrusades.filter((theCrusade) => {
    const theFoe = G.players[theCrusade.against];
    const foeName = theFoe?.name ?? '';
    if (!theFoe || theFoe._eliminated || !areEnemies(turnContext, p.id, theCrusade.against)) {
      tell({ kind: 'a crusade ends with its war', realmName: p.name, foeName });
      return false;
    }
    if (theCrusade.since >= G.turn) return true;
    if ((p.gold || 0) < thePrice) {
      tell({ kind: 'a crusade ends unpaid', realmName: p.name, foeName, cost: thePrice });
      return false;
    }
    p.gold = (p.gold || 0) - thePrice;
    tell({ kind: 'a realm pays for its crusade', realmName: p.name, foeName, cost: thePrice });
    return true;
  });
}
