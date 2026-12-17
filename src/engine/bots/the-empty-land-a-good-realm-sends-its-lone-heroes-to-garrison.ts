// THE EMPTY LAND A COMPUTER GOOD REALM GARRISONS (B-50o, R-421, the maintainer's answers of 17 December 2026). Once the
// march is planned, each of its heroes with no companies and nothing to do walks to the nearest land of the realm with
// no garrison and raises one company there, then goes on to the next while his phases last: people's land first, then the
// wild's, with the cheapest company it raises, while the chest holds enough gold.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { areAProvincesPeopleHumanoid } from '../rules-on-plain-values/trade-pact-its-checks.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { ProvinceAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botTheCompaniesGarrisonedAsItsViewListsThem, botTheProvinceOnTheMap } from './intel.ts';
import type { ABotRealmsLedger } from './intel.ts';
import { botGarrisonOrder, botPathLen, theCheapestCompanyRaisedInto } from './strategy.ts';
import {
  theHeroesAloneWithNothingToDo,
  thePlanOfAHero,
  theWayOfAHeroAlone,
  withNoStep,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const isItTheWilds = (p: ProvinceAsSeen): boolean =>
  !areAProvincesPeopleHumanoid(typeof p.race === 'string' ? p.race : null);

/** The land of the realm with no garrison that raises companies, nor one any hero raises there this turn. */
function itsEmptyLand(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): ProvinceAsSeen[] {
  return input
    .view()
    .provinces.filter(
      (p) =>
        p.seen.owned &&
        p.terrain !== 'sea' &&
        !p.isAFoundingCapital &&
        !p.blighted &&
        (p.armyTypes ?? []).length > 0 &&
        botTheCompaniesGarrisonedAsItsViewListsThem(input, p) === 0 &&
        Object.keys(L.recruitedByProv[p.id] ?? {}).length === 0,
    );
}

/** Writes the walk and the Recruit orders of each lone hero of a Good realm with nothing to do, each paid for. */
export function itsLoneHeroesGarrisonItsEmptyLand(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['swear-a-vow'], input.realm()?.alignment)) return;
  const W = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  const theChest = input.view().me.gold || 0;
  const thePurse = L.budget;
  const theEmpty = new Map(itsEmptyLand(input, L).map((p) => [p.id, p]));
  /** The order that raises one company into the land's garrison, paid for; null when the realm can't pay. */
  const theCompanyRaisedIn = (p: ProvinceAsSeen): PhaseOrder | null => {
    const hasItAHoard = theChest - (thePurse - L.budget) >= W.theGoldFromWhichAGoodRealmGarrisonsTheWildsLand;
    if (isItTheWilds(p) && !hasItAHoard) return null;
    // the hoard pays a garrison's wage past the ceiling the realm plans its hosts' wages by; never past what it can pay
    // this year (botCanAfford's other check, B-50c)
    const theCeiling = L.upkeepCap;
    if (hasItAHoard) L.upkeepCap = Infinity;
    const theOrder = isItTheWilds(p) ? theCheapestCompanyRaisedInto(input, p, L) : botGarrisonOrder(input, p, L);
    L.upkeepCap = theCeiling;
    return theOrder;
  };
  const theNextFrom = (at: number, phasesLeft: number) => {
    const from = botTheProvinceOnTheMap(input, at);
    const theMostSteps = Math.min(phasesLeft - 1, W.theProvincesAwayALoneHeroGoesToGarrisonEmptyLand);
    return [...theEmpty.values()]
      .flatMap((p) => {
        const d = p.id === at ? 0 : botPathLen(input, input.seat, from, p.id, false);
        return d !== null && d <= theMostSteps ? [{ p, d }] : [];
      })
      .sort(
        (a, b) =>
          Number(isItTheWilds(a.p)) - Number(isItTheWilds(b.p)) ||
          a.d - b.d ||
          (b.p.tax ?? 0) - (a.p.tax ?? 0) ||
          a.p.id - b.p.id,
      );
  };
  const theRoundOf = (c: Character): PhaseOrder[] => {
    const round: PhaseOrder[] = [];
    let at: number = c.location;
    for (;;) {
      const left = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - round.length;
      const next = left < 1 ? [] : theNextFrom(at, left);
      let gone = false;
      for (const { p } of next) {
        const way = theWayOfAHeroAlone(input, at, p.id, 'To garrison ' + (p.name ?? ''));
        const raise = way && way.length < left ? theCompanyRaisedIn(p) : null;
        if (!way || !raise) continue;
        round.push(...way, raise);
        theEmpty.delete(p.id);
        at = p.id;
        gone = true;
        break;
      }
      if (!gone) return round;
    }
  };
  for (const c of theHeroesAloneWithNothingToDo(input)) {
    if (!theEmpty.size) return;
    const round = theRoundOf(c);
    const walks = round.some((o) => o.action === THE_HERO_ORDERS.move.key);
    if (round.length)
      writeThePlanOfAHero(input, c, walks ? round : [...round, ...withNoStep(thePlanOfAHero(input, c))]);
  }
}
