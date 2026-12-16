// LAND FIRST (B-50d to B-50f, a maintainer's answers of 16 December 2026): what a computer realm whose creed may make a
// Trade Pact does before its hosts plan. Its heroes who lead no companies buy the land no realm holds, the richest the
// treasury pays for first, as far as each can walk and still buy this turn; only then are companies raised and seas
// claimed. From a turn of the game on, and not while an enemy host stands in or beside its land: then the hosts' own
// musters, and a garrison where the hero stands, come before his purchase (bots/movement.ts asks for him alone).
// It chooses among today's orders: the pact's checks and price are the turn's (bots/missions.ts), read
// from the realm's view.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { hexDistP } from '../world/map-helpers.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import {
  botBelievedOwner,
  botTheNameOfAProvinceAsItsViewGivesIt,
  botTheProvinceOnTheMap,
  theMapsColumnsAndRows,
  whetherTheProvinceIsItsOwnAsItsViewShows,
  type ABotRealmsLedger,
  type AProvinceTheBotsNameByItsIdAndPlace,
} from './intel.ts';
import { thePriceOfATradePactAsItsViewShows, theTradePactClaimedAndPaid } from './missions.ts';
import { botMoveOrder, botPathDirs, botPathLen, botUnderAttack } from './strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';

/** Whether the realm's creed lets its heroes buy land by Trade Pact. */
export const mayItsHeroesBuyLand = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['trade-pact'], input.realm()?.alignment);

/** Whether a hero is one the realm sends to buy land: he leads no companies, and isn't the king. */
export const isAHeroSentToBuyLand = (c: Character): boolean => !c.isKing && !asItsGuardReadsIt(c.armies)?.length;

/** Whether the realm buys land before it raises a company or claims a sea this turn. */
export function doesLandComeFirstThisTurn(input: TheInputAComputerRealmPlansFrom): boolean {
  return (
    mayItsHeroesBuyLand(input) &&
    (input.turn || 0) >= THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementLandBought.theTurnFromWhichLandIsBoughtFirst &&
    !botUnderAttack(input)
  );
}

/** A hero on his round: where his orders have brought him, and the orders. */
interface ARound {
  readonly c: Character;
  at: AProvinceTheBotsNameByItsIdAndPlace;
  readonly orders: PhaseOrder[];
  /** The orders he may still give. */
  left: number;
}

/** The next land to buy: the richest province no realm holds that a hero on his round can reach and buy with the orders
 *  he has left, and the nearest such hero (the first on a tie); null for none. */
function theNextLandToBuy(
  input: TheInputAComputerRealmPlansFrom,
  rounds: readonly ARound[],
  L: ABotRealmsLedger,
): { round: ARound; P: AProvinceTheBotsNameByItsIdAndPlace; d: number; tax: number; thePrice: number } | null {
  const theMost = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementLandBought.theMostProvincesAHeroWalksToBuyLand;
  const cols = theMapsColumnsAndRows(input).cols;
  let best: ReturnType<typeof theNextLandToBuy> = null;
  for (const seen of input.view().provinces) {
    const P: AProvinceTheBotsNameByItsIdAndPlace = seen;
    const tax = Number(seen.tax) || 0;
    if (best && tax < best.tax) continue;
    if (whetherTheProvinceIsItsOwnAsItsViewShows(input, seen) || botBelievedOwner(input, P) != null) continue;
    const thePrice = thePriceOfATradePactAsItsViewShows(input, P, L);
    if (thePrice === null) continue;
    for (const round of rounds) {
      const reach = Math.min(round.left - 1, theMost);
      if (reach < 0 || hexDistP(round.at, P, cols) > reach) continue;
      const d = round.at.id === P.id ? 0 : botPathLen(input, input.seat, round.at, P.id, true);
      if (d === null || d > reach) continue;
      if (!best || tax > best.tax || d < best.d) best = { round, P, d, tax, thePrice };
    }
  }
  return best;
}

/** The land bought by these heroes, all that the treasury spares: again and again the richest province no realm holds
 *  that any of them can reach and buy with the orders he has left, by the nearest of them (the first on a tie), so a
 *  hero with orders left buys again from where he stands. Each hero's orders, by his id; none for one who buys
 *  nothing. `theOrdersAlreadyPlanned`: the orders each has given before he sets out. */
export function theLandTheseHeroesBuy(
  input: TheInputAComputerRealmPlansFrom,
  theHeroes: readonly Character[],
  L: ABotRealmsLedger,
  theOrdersAlreadyPlanned = 0,
): Map<number, PhaseOrder[]> {
  const out = new Map<number, PhaseOrder[]>();
  if (!mayItsHeroesBuyLand(input)) return out;
  const rounds = theHeroes.filter(isAHeroSentToBuyLand).flatMap((c): ARound[] => {
    const at = botTheProvinceOnTheMap(input, c.location);
    return at ? [{ c, at, orders: [], left: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - theOrdersAlreadyPlanned }] : [];
  });
  for (;;) {
    const best = theNextLandToBuy(input, rounds, L);
    if (!best) return out;
    const { round, P, thePrice } = best;
    const thePlace = botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? '';
    const way = round.at.id === P.id ? [] : (botPathDirs(input, input.seat, round.at, P.id, best.d, true) ?? []);
    way.forEach((d) => {
      if (d !== undefined) round.orders.push(botMoveOrder(d, `To ${thePlace}, to buy it`));
    });
    round.orders.push(theTradePactClaimedAndPaid(input, P, L, thePrice));
    round.left -= way.length + 1;
    round.at = P;
    out.set(round.c.id, round.orders);
  }
}
