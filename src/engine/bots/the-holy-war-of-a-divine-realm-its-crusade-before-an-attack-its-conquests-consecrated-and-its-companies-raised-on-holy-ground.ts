// THE HOLY WAR OF A COMPUTER DIVINE REALM (B-50n, R-416, R-418 and R-419, the maintainer's answers of 17 December 2026).
// Its price is kept back before the hosts raise companies. Once the march is planned, the king proclaims a crusade only
// against a foe a host of his attacks this turn, in a phase before that attack; and land a host takes beside the capital
// or holy ground is consecrated in a later phase of the same turn. A host with no fight ahead raises its companies on
// holy ground one or two provinces off, where the levies muster as Veterans.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { consecratedIds } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import {
  botBelievedOwner,
  botRelationRaw,
  botTheNameOfAProvinceAsItsViewGivesIt,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
} from './intel.ts';
import type { ABotRealmsLedger, AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import {
  botConsecrateOK,
  botOrderLocs,
  isHisWhiteEnoughToConsecrate,
  theCrusadeOrderABotsKingGives,
  thePriceOfACrusadeTheBotsKingPays,
} from './missions.ts';
import { botFieldRecruitTokens, botMoveOrder, botPathDirs, botPathLen, botRecruitOrder, botSpend } from './strategy.ts';
import {
  givesWayToHisRealmsOwnOrder,
  isAMove,
  leadsNoCompanies,
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
  type APhase,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const CONSECRATE = THE_ALIGNMENT_ORDERS.consecrate;
const isItDivine = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(CONSECRATE, input.realm()?.alignment);

/** A march into land another holds, or nobody: who marches, in which phase, the land, and the realm that holds it. */
interface AMarchIntoLand {
  readonly c: Character;
  readonly p: number;
  readonly at: number;
  readonly from: number | null;
}
/** The land its hosts march into this turn, as their plans stand: none's, or a realm's it is at war with. */
function theLandItsHostsMarchInto(input: TheInputAComputerRealmPlansFrom): AMarchIntoLand[] {
  return theHeroesItOrders(input)
    .filter((c) => !leadsNoCompanies(c))
    .flatMap((c) => {
      const places = botOrderLocs(input, c);
      return places.flatMap((at, i) => {
        const was = places[i - 1];
        const land = at == null || was == null || was === at ? null : botTheProvinceOnTheMap(input, at);
        if (!land || input.view().sight.owned.has(land.id)) return [];
        const from = botBelievedOwner(input, land) ?? null;
        const taken = from === null || botRelationRaw(input, input.seat, from) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
        return taken && from !== input.seat ? [{ c, p: i - 1, at: land.id, from }] : [];
      });
    });
}

/** Keeps back, before any host raises a company, the price of a crusade, while land its map shows a foe of his holds lies
 *  beside his realm's or beside a host, and the price of one consecration, while a hero of the realm may give it. */
export function thePricesOfTheHolyWarAreKeptBack(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!isItDivine(input)) return;
  const kept = { theCrusades: 0, theConsecrations: 0 };
  const theHosts = new Set(
    theHeroesItOrders(input)
      .filter((c) => !leadsNoCompanies(c))
      .map((c) => c.location),
  );
  const king = theHeroesItOrders(input).find((c) => c.isKing);
  const thePrice = thePriceOfACrusadeTheBotsKingPays(input);
  const theFoesNear = new Set(
    input.view().provinces.flatMap((p) => {
      const near = theHosts.size > 0 && theLandBeside(input, p.id).some((id) => ownsOrStands(input, theHosts, id));
      return p.owner != null && near ? [p.owner] : [];
    }),
  );
  const theCrusade = king && theCrusadeOrderABotsKingGives(input, king, L.budget, theFoesNear);
  if (theCrusade?.action === THE_ALIGNMENT_ORDERS['proclaim-crusade'].key) kept.theCrusades = thePrice;
  if (L.budget - kept.theCrusades >= CONSECRATE.theNumbers.thePrice.value && theHeroesWhoConsecrate(input).length > 0)
    kept.theConsecrations = CONSECRATE.theNumbers.thePrice.value;
  botSpend(L, kept.theCrusades + kept.theConsecrations, 0);
  (L.sig ??= {}).keptForTheHolyWar = kept;
}
const theLandBeside = (input: TheInputAComputerRealmPlansFrom, id: number): number[] => {
  const P = botTheProvinceOnTheMap(input, id);
  return P ? [0, 1, 2, 3, 4, 5].flatMap((i) => botTheNeighbourOnTheMap(input, P, i)?.id ?? []) : [];
};
const ownsOrStands = (input: TheInputAComputerRealmPlansFrom, theHosts: ReadonlySet<number>, id: number): boolean =>
  input.view().sight.owned.has(id) || theHosts.has(id);
/** The realm's heroes whose White Magic counts enough to consecrate. */
const theHeroesWhoConsecrate = (input: TheInputAComputerRealmPlansFrom): Character[] =>
  theHeroesItOrders(input).filter((c) => isHisWhiteEnoughToConsecrate(input, c));

/** Writes the king's crusade and the consecrations of the land its hosts take this turn, and gives back the gold kept for
 *  those nobody gives. */
export function theHolyWarOnceTheMarchIsPlanned(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!isItDivine(input)) return;
  const sig = (L.sig ??= {});
  const kept = sig.keptForTheHolyWar;
  if (kept) botSpend(L, -(kept.theCrusades + kept.theConsecrations), 0);
  sig.keptForTheHolyWar = undefined;
  theKingProclaimsACrusadeBeforeAnAttack(input, L);
  theLandTakenIsConsecrated(input, L);
}

function theKingProclaimsACrusadeBeforeAnAttack(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  const king = theHeroesItOrders(input).find((c) => c.isKing);
  if (!king || L.sig?.crusade) return;
  /** The foes attacked in a phase after the one given. */
  const theFoesAttackedAfter = (p: number): Set<number> =>
    new Set(theLandItsHostsMarchInto(input).flatMap((m) => (m.from !== null && m.p > p ? [m.from] : [])));
  const asWritten = thePlanOfAHero(input, king);
  const giveIt = (p: number): boolean => {
    const theCrusade = theCrusadeOrderABotsKingGives(input, king, L.budget, theFoesAttackedAfter(p));
    if (theCrusade?.action !== THE_ALIGNMENT_ORDERS['proclaim-crusade'].key) return false;
    const plan = thePlanOfAHero(input, king);
    plan[p] = theCrusade;
    writeThePlanOfAHero(input, king, plan);
    botSpend(L, thePriceOfACrusadeTheBotsKingPays(input), 0);
    (L.sig ??= {}).crusade = true;
    return true;
  };
  const toSpare = asWritten.findIndex(givesWayToHisRealmsOwnOrder);
  if (toSpare >= 0 && giveIt(toSpare)) return;
  // no phase to spare before the attack: his plan waits a phase, its last step left out
  const theLast = asWritten.at(-1);
  if (!asWritten.some(isAMove) || !(givesWayToHisRealmsOwnOrder(theLast) || isAMove(theLast))) return;
  writeThePlanOfAHero(input, king, [null, ...asWritten]);
  if (!giveIt(0)) writeThePlanOfAHero(input, king, asWritten);
}

function theLandTakenIsConsecrated(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  const thePrice = CONSECRATE.theNumbers.thePrice.value;
  const theClaimed = ((L.sig ??= {}).consecrated ??= []);
  const theCrusades = new Set((input.realm()?.crusades ?? []).map((x) => x.against));
  for (const land of theLandItsHostsMarchInto(input)) {
    if (L.budget < thePrice) return;
    // what a crusade takes from its foe is holy at once, and free (B-09d)
    if (theClaimed.includes(land.at) || (land.from !== null && theCrusades.has(land.from))) continue;
    const X = botTheProvinceOnTheMap(input, land.at);
    const theWhites = theHeroesItOrders(input).filter((c) => X && botConsecrateOK(input, c, X, 'as though it held it'));
    const given = theWhites.some((c) => {
      const plan = thePlanOfAHero(input, c);
      const places = botOrderLocs(input, c);
      const isHeThere = (p: number) => p > land.p && places[p] === land.at;
      const theOrder: APhase = {
        action: CONSECRATE.key,
        target: '',
        extra: '',
        desc: 'Consecrate ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, land.at) ?? ''),
      };
      const toSpare = plan.findIndex((o, p) => isHeThere(p) && givesWayToHisRealmsOwnOrder(o));
      if (toSpare >= 0) plan[toSpare] = theOrder;
      else {
        // he marches on: the rest of his plan waits a phase, where a later one gives way
        const at = plan.findIndex((_, p) => isHeThere(p));
        const givesWay = at < 0 ? -1 : plan.findLastIndex((o, p) => p > at && givesWayToHisRealmsOwnOrder(o));
        if (givesWay < 0) return false;
        plan.splice(givesWay, 1);
        plan.splice(at, 0, theOrder);
      }
      writeThePlanOfAHero(input, c, plan);
      return true;
    });
    if (!given) continue;
    theClaimed.push(land.at);
    botSpend(L, thePrice, 0);
  }
}

/** The way of a host with no fight ahead to the nearest holy ground within its walk that raises field companies, and the
 *  order that raises them there (paid for); null where it stands on holy ground, or none lies near or raises any. */
export function theWayToRecruitOnHolyGround(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  theMostPhases: number,
): {
  readonly steps: PhaseOrder[];
  readonly recruit: PhaseOrder;
  readonly at: AProvinceTheBotsNameByItsIdAndPlace;
} | null {
  const theHoly = isItDivine(input) ? consecratedIds(input.realm()) : [];
  if (theHoly.includes(P.id)) return null;
  const theMostSteps = Math.min(
    theMostPhases - 1,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theProvincesAwayAHostGoesToRecruitOnHolyGround,
  );
  const theNear = theHoly
    .flatMap((id) => {
      const X = input.view().sight.owned.has(id) ? botTheProvinceOnTheMap(input, id) : null;
      const d = X ? botPathLen(input, input.seat, P, id, false) : null;
      return X && d !== null && d <= theMostSteps ? [{ X, d }] : [];
    })
    .sort((a, b) => a.d - b.d || a.X.id - b.X.id);
  for (const { X } of theNear) {
    const path = botPathDirs(input, input.seat, P, X.id, theMostSteps, false) ?? [];
    const recruit = path.length ? botRecruitOrder(botFieldRecruitTokens(input, c, X, L), null) : null;
    if (!recruit) continue;
    const to = 'To raise companies on the holy ground of ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, X.id) ?? '');
    return { steps: path.flatMap((d) => (d === undefined ? [] : [botMoveOrder(d, to)])), recruit, at: X };
  }
  return null;
}
