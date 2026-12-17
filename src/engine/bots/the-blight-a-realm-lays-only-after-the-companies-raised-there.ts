// A BLIGHT COMES AFTER THE COMPANIES (B-50m, R-416, the maintainer's answers of 17 December 2026). Blighted land raises no
// living company (R-338), so a computer Undead realm raises the garrison of poor land before a hero blights it, and no
// hero blights land before the last company any hero of the realm raises there this turn: the turn would refuse them.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { ABotRealmsLedger, AProvinceTheBotsNameByItsId } from './intel.ts';
import { botOrderLocs } from './missions.ts';
import { botGarrisonOrder } from './strategy.ts';
import { aPaddingOrder } from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import {
  givesWayToHisRealmsOwnOrder,
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const THE_BLIGHT = THE_ALIGNMENT_ORDERS['blight-the-land'];
const mayBlight = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_BLIGHT, input.realm()?.alignment);

/** The garrison an Undead realm's hero raises where he stands before he may blight it: land poor enough to blight, not
 *  its capital, with fewer companies than it is meant to hold; none elsewhere. */
export function theGarrisonRaisedBeforeABlight(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsId,
  L: ABotRealmsLedger,
): PhaseOrder | null {
  const here = input.view().provinces[P.id];
  if (!mayBlight(input) || !here || here.isAFoundingCapital || here.blighted || !input.view().sight.owned.has(P.id))
    return null;
  const tax = Number(here.tax) || 0;
  return tax <= THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theMostTaxOfLandAnUndeadRealmBlights
    ? botGarrisonOrder(input, P, L)
    : null;
}

/** Moves each blight the realm's plans hold past the last phase in which a company is raised there: to the next phase its
 *  hero has to spare while he still stands there, or, where he raises the company himself, to right after it. With no
 *  such phase he blights nothing this turn. */
export function theBlightsComeAfterTheCompaniesRaisedThere(theInputs: TheInputsOfTheComputerRealmsBySeat): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    if (!mayBlight(input)) return;
    const theHeroes = theHeroesItOrders(input);
    const theLastRecruitIn = new Map<number, number>();
    for (const c of theHeroes) {
      const places = botOrderLocs(input, c);
      thePlanOfAHero(input, c).forEach((o, p) => {
        const at = places[p];
        if (o?.action === THE_HERO_ORDERS.recruit.key && at != null)
          theLastRecruitIn.set(at, Math.max(theLastRecruitIn.get(at) ?? -1, p));
      });
    }
    for (const c of theHeroes) {
      const plan = thePlanOfAHero(input, c);
      const places = botOrderLocs(input, c);
      const from = plan.findIndex((o) => o?.action === THE_BLIGHT.key);
      const theBlight = plan[from];
      const at = places[from];
      const last = at == null ? undefined : theLastRecruitIn.get(at);
      if (!theBlight || last === undefined || last < from) continue;
      const hisOwn = plan[last]?.action === THE_HERO_ORDERS.recruit.key && places[last] === at;
      if (hisOwn) {
        plan.splice(from, 1);
        plan.splice(last, 0, theBlight); // right after the recruit, which the blight's leaving moved one phase up
      } else {
        const to = plan.findIndex((o, p) => p > last && places[p] === at && givesWayToHisRealmsOwnOrder(o));
        plan[from] = aPaddingOrder(input, 'hold', {
          action: THE_HERO_ORDERS.defend.key,
          target: '',
          extra: '',
          desc: 'Hold',
        });
        if (to >= 0) plan[to] = theBlight;
      }
      writeThePlanOfAHero(input, c, plan);
    }
  });
}
