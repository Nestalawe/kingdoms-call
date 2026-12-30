// THE RITES OF A COMPUTER PAGAN REALM (R-423 to R-425, the maintainer's answers of 17 December 2026). Before its hosts
// raise a company, the realm pays for the waking of each ritual site it holds, by the hero who stands there or the
// nearest one alone, who walks to it. A hero with no host calls the Wild Hunt only when he and the beasts can win land
// this turn or the next. Once the march is planned, the king calls the mist only for a host that attacks under it.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';
import { botBattleForce, botRelationRaw, botTheProvinceOnTheMap } from './intel.ts';
import type { ABotRealmsLedger, ABotRealmsRoles, AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import { botPutSpring } from './phase-one.ts';
import { botChainHops, botDistantStrike, type TheWeightsAMarchReads } from './specialists.ts';
import { botLandReach, botPathDirs, botSpend } from './strategy.ts';
import { theMistABotsKingCalls, theWakingOfASite, theWildHuntHeMayCall } from './missions.ts';
import {
  givesWayToHisRealmsOwnOrder,
  isAMove,
  leadsNoCompanies,
  theHeroesItOrders,
  theirPlansAPhaseLater,
  theLandItsHostsMarchInto,
  thePlanOfAHero,
  theWayOfAHeroAlone,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const isItPagan = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['perform-rite'], input.realm()?.alignment);

/** Pays, before any host raises a company, for the waking of each site the realm holds, while the year's wages are still
 *  met, and hands each to a hero: the one who stands there, whose own plan then holds it, or the nearest one alone, whose
 *  walk and rite it returns. */
export function itsSitesAreWokenFirst(
  input: TheInputAComputerRealmPlansFrom,
  L: ABotRealmsLedger,
  roles: ABotRealmsRoles,
  assigned: ReadonlySet<number>,
): Map<number, PhaseOrder[]> {
  const theWalks = new Map<number, PhaseOrder[]>();
  if (!isItPagan(input)) return theWalks;
  const theMostSteps = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theProvincesAwayALoneHeroGoesToWakeASite;
  const theHeroes = theHeroesItOrders(input);
  const isFree = (c: Character) =>
    !c.isKing &&
    leadsNoCompanies(c) &&
    !assigned.has(c.id) &&
    !theWalks.has(c.id) &&
    !roles.leaders.includes(c.id) &&
    !roles.defenders.includes(c.id);
  let theChest = input.view().me.gold || 0;
  for (const p of input.view().provinces) {
    if (!p.seen.owned || !p.features.some((f) => !!f.ritualSite)) continue;
    const X = botTheProvinceOnTheMap(input, p.id);
    if (!X) continue;
    const there = theHeroes.filter((c) => c.location === X.id);
    const [theNearest] = there.length
      ? []
      : theHeroes
          .filter(isFree)
          .flatMap((c) => {
            const way = theWayOfAHeroAlone(input, c.location, X.id, 'To wake the site at ' + (p.name ?? ''));
            return way && way.length <= theMostSteps ? [{ c, way }] : [];
          })
          .sort((a, b) => a.way.length - b.way.length || a.c.id - b.c.id);
    if (!there.length && !theNearest) continue;
    const thePurse = Math.min(
      theChest,
      (L.theGoldTheWagesLeave ?? L.budget) -
        THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyRecruiting.theGoldARealmKeepsOnceItsWagesArePaid,
    );
    const theWaking = theWakingOfASite(input, X, L, thePurse);
    if (!theWaking) continue;
    botSpend(L, theWaking.thePrice, 0);
    theChest -= theWaking.thePrice;
    if (theNearest) theWalks.set(theNearest.c.id, [...theNearest.way, theWaking.order]);
    else ((L.sig ??= {}).theRitesPaidFor ??= new Map()).set(X.id, theWaking);
  }
  return theWalks;
}

/** Gives each rite paid for, that no hero gave where he stood, to one who still stands there in a phase to spare; else
 *  its gold back. */
function theRitesPaidForAreGivenOrRefunded(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  for (const [id, theWaking] of L.sig?.theRitesPaidFor ?? []) {
    const isItGiven = theHeroesItOrders(input).some((c) => {
      const plan = thePlanOfAHero(input, c);
      const p = c.location === id ? plan.findIndex(givesWayToHisRealmsOwnOrder) : -1;
      const theFirstStep = plan.findIndex((o) => isAMove(o));
      if (p < 0 || (theFirstStep >= 0 && theFirstStep < p)) return false;
      plan[p] = theWaking.order;
      writeThePlanOfAHero(input, c, plan);
      return true;
    });
    if (!isItGiven) botSpend(L, -theWaking.thePrice, 0);
  }
  L.sig?.theRitesPaidFor?.clear();
}

/** The Wild Hunt of a hero with no host, and his march with the beasts, when they can win land this turn or the next. */
export function theHuntOfAHeroWithNoHost(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  T: TheWeightsAMarchReads,
  L: ABotRealmsLedger,
  thePhasesLeft: number,
): PhaseOrder[] | null {
  if (!isItPagan(input) || c.isKing || !leadsNoCompanies(c) || thePhasesLeft < 2) return null;
  const theHunt = theWildHuntHeMayCall(input, P, L);
  if (!theHunt) return null;
  const theBeasts: Army[] = theHunt.theBeasts.map((a) => ({ ...a }));
  const he: Character = { ...c, armies: theBeasts };
  const force = botBattleForce(input, he, null, 'plain', undefined);
  const theReach = botLandReach(input, he);
  const theHops = Math.min(thePhasesLeft - 1, theReach);
  const theNext = botChainHops(input, he, P, force, T, 1, new Set([P.id]), 0);
  const isItAFight = theNext.some((o) => /^(Attack|Advance)$/.test(o.desc));
  const theStrike = isItAFight ? null : botDistantStrike(input, he, P, force, T, theHops);
  // the beasts serve this turn and the next: the land beside the strike's last stage, reached by then
  const theSteps = theStrike ? (botPathDirs(input, input.seat, P, theStrike.stageId, 99, false)?.length ?? 99) + 1 : 0;
  const theMarch = isItAFight
    ? botChainHops(input, he, P, force, T, theHops, new Set([P.id]), 0)
    : theSteps <= theHops + theReach
      ? theStrike?.moves
      : null;
  if (!theMarch?.length) return null;
  botSpend(L, theHunt.thePrice, 0);
  return [theHunt.order, ...theMarch];
}

/** Whether a hero leads the Wild Hunt's beasts and nothing else: he marches as a host of his own. */
export const leadsAWildHuntAlone = (c: Character): boolean =>
  !leadsNoCompanies(c) && c.armies.every((a) => a._wildHuntUntilTurn != null);

/** Whether the king's plan has room for the mist in its first phase, and holds it now. Where his march waits a phase for
 *  it, those who march with him wait too. */
function isTheMistCalledFirst(input: TheInputAComputerRealmPlansFrom, king: Character, theMist: PhaseOrder): boolean {
  const orders = thePlanOfAHero(input, king);
  const theFirstStep = orders.findIndex(isAMove);
  if (!botPutSpring(orders, theMist)) return false;
  if (theFirstStep >= 0 && orders.findIndex(isAMove) !== theFirstStep) {
    const thePlans = theirPlansAPhaseLater(input, king);
    if (!thePlans) return false;
    thePlans.forEach(({ c, later }) => {
      writeThePlanOfAHero(input, c, later);
    });
  }
  writeThePlanOfAHero(input, king, orders);
  return true;
}

/** Once the march is planned: the rites paid for, and the king's mist, for a host that attacks a realm at war from land
 *  the mist covers or in it. */
export function theRitesOnceTheMarchIsPlanned(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!isItPagan(input)) return;
  theRitesPaidForAreGivenOrRefunded(input, L);
  const king = theHeroesItOrders(input).find((c) => c.isKing);
  const mayCallIt = aRealmOfThisCreedMayGiveTheAlignmentOrder(
    THE_ALIGNMENT_ORDERS['call-the-mist'],
    input.realm()?.alignment,
  );
  if (!king || !mayCallIt) return;
  const theAttacks = theLandItsHostsMarchInto(input).filter(
    (m) => m.from !== null && botRelationRaw(input, input.seat, m.from) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
  );
  // each attack under it, with the order that calls it
  const theVeiled = theAttacks.flatMap(({ was, at, p }) => {
    const theMist = theMistABotsKingCalls(input, [was, at]);
    return theMist ? [{ theMist, p }] : [];
  });
  const [theFirst] = theVeiled;
  if (!theFirst || isTheMistCalledFirst(input, king, theFirst.theMist)) return;
  // no room at the start of his plan: in a phase he can spare, while an attack is still to come
  const plan = thePlanOfAHero(input, king);
  const isBeforeAnAttack = (p: number) => theVeiled.some((m) => p < m.p);
  const theSpare = plan.findIndex((o, p) => isBeforeAnAttack(p) && givesWayToHisRealmsOwnOrder(o));
  const p = theSpare >= 0 ? theSpare : plan.findIndex((o, i) => isBeforeAnAttack(i) && o?.desc === 'Watch');
  if (p < 0) return;
  plan[p] = theFirst.theMist;
  writeThePlanOfAHero(input, king, plan);
}
