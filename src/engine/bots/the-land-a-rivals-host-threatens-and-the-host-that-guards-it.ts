// THE LAND A RIVAL'S HOST THREATENS (B-50f, a maintainer's answers of 16 December 2026): which hosts a computer realm
// that buys its land counts as a threat to it, whether its land is safe from them (B-50l), whether a host of its own can
// stand in a province this turn, and the one host it sets on Defend by its richest land while a rival king's host is near. A rival's host threatens while its
// realm is at war with this one, or may strike this very turn (its creed wars without warning, and no alliance holds
// it). All of it as the realm's view shows it (R-043).
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { doesADeclarationOfWarStandFromTheFirstPhase } from '../rules-on-plain-values/the-creeds-that-war-without-warning-and-the-creeds-that-may-not-ally.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { hexDistP } from '../world/map-helpers.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';
import {
  botAlignOf,
  botForceStrength,
  botRelationRaw,
  botTheHeroesItSeesAsItsViewShowsThem,
  botTheProvinceOnTheMap,
  theMapsColumnsAndRows,
  whetherAHeroItSeesLeadsCompanies,
  whetherTheProvinceIsItsOwnAsItsViewShows,
  type AProvinceTheBotsNameByItsIdAndPlace,
} from './intel.ts';
import { botHomeId, botLandReach, botPathLen } from './strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';

/** The rivals' heroes it sees leading companies whose realms may strike it this turn. */
function theHostsThatMayStrikeIt(input: TheInputAComputerRealmPlansFrom): Character[] {
  const pi = input.seat;
  return botTheHeroesItSeesAsItsViewShowsThem(input, pi).filter((e) => {
    if (e.player == null || e.player === pi || !whetherAHeroItSeesLeadsCompanies(input, e)) return false;
    const theyStandAs = botRelationRaw(input, pi, e.player);
    return (
      theyStandAs === THE_STATES_TWO_REALMS_STAND_IN.atWar ||
      doesADeclarationOfWarStandFromTheFirstPhase(botAlignOf(input, e.player), theyStandAs)
    );
  });
}

/** Whether no rival's host that may strike stands near any land of the realm's own (R-412). */
export function isItsLandSafe(input: TheInputAComputerRealmPlansFrom): boolean {
  const near =
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsSignatureOrders.theProvincesWithinWhichARivalHostPutsOffAnEmbargo;
  const cols = theMapsColumnsAndRows(input).cols;
  const theLand = input
    .view()
    .provinces.filter((P) => P.terrain !== 'sea' && whetherTheProvinceIsItsOwnAsItsViewShows(input, P));
  return !theHostsThatMayStrikeIt(input).some((e) => {
    const at = botTheProvinceOnTheMap(input, e.location);
    return at !== undefined && theLand.some((P) => hexDistP(at, P, cols) <= near);
  });
}

/** The companies a hero of its own leads. */
const hisCompanies = (c: Character): Army[] => (asItsGuardReadsIt(c.armies) ?? []).filter((a) => !a._phantom);

/** How many provinces off a host of its own stands from P, or null when it can't march there this turn. */
function theMarchThisTurn(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
): number | null {
  if (!c.alive || !hisCompanies(c).length) return null;
  if (c.location === P.id) return 0;
  const d = botPathLen(input, input.seat, botTheProvinceOnTheMap(input, c.location), P.id, false);
  return d !== null && d <= botLandReach(input, c) ? d : null;
}

/** Whether a rival's host that may strike stands in P or beside it, and no host of the realm's own can reach P this
 *  turn: land it could not hold, so it buys none there. */
export function isItLandItCouldNotCover(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
): boolean {
  const near = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementLandBought.theProvincesWithinWhichARivalHostThreatensLandToBuy;
  const cols = theMapsColumnsAndRows(input).cols;
  const beside = theHostsThatMayStrikeIt(input).some((e) => {
    const at = botTheProvinceOnTheMap(input, e.location);
    return at !== undefined && hexDistP(at, P, cols) <= near;
  });
  return beside && !input.heroes().some((c) => theMarchThisTurn(input, c, P) !== null);
}

/** The host that guards its land while a rival king's host is near, and the province it guards: the richest of its
 *  land near the king (its capital apart, which its own king's host comes home to) that one of `theHosts` can reach
 *  this turn; by the nearest of them, the strongest of two as near. None when no such king, land or host is there. */
export function theHostThatGuardsItsLand(input: TheInputAComputerRealmPlansFrom, theHosts: readonly Character[]) {
  const W = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementLandBought;
  const cols = theMapsColumnsAndRows(input).cols;
  const theMostSteps =
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsDefenders.theMostStepsADefenderWalksToHisPostInASeason;
  const theKings = theHostsThatMayStrikeIt(input)
    .filter((e) => e.isKing)
    .flatMap((e) => botTheProvinceOnTheMap(input, e.location) ?? []);
  if (!theKings.length) return null;
  const theLand = input
    .view()
    .provinces.filter(
      (P) =>
        P.terrain !== 'sea' &&
        P.id !== botHomeId(input) &&
        whetherTheProvinceIsItsOwnAsItsViewShows(input, P) &&
        theKings.some((K) => hexDistP(K, P, cols) <= W.theProvincesWithinWhichARivalKingSetsAHostOnGuard),
    )
    .sort((a, b) => (Number(b.tax) || 0) - (Number(a.tax) || 0));
  for (const X of theLand) {
    const [first] = theHosts
      .flatMap((c) => {
        const d = theMarchThisTurn(input, c, X);
        return d !== null && d <= theMostSteps ? [{ c, d, strength: botForceStrength(hisCompanies(c)) }] : [];
      })
      .sort((a, b) => a.d - b.d || b.strength - a.strength);
    if (first) return { c: first.c, X, d: first.d };
  }
  return null;
}
