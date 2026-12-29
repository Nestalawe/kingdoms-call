// POOR LAND BLIGHTED AS SOON AS IT CAN BE PAID FOR (R-569, the owner's words of 30 December 2026). Every hero of a
// computer Undead realm who leads no companies and has nothing to do walks to the nearest land of his realm poor enough
// to blight (R-415), raises its garrison first where it holds none (R-416), blights it, and goes on to the next while he
// has phases left; only then does he go looking for wanderers to join the realm. No two heroes choose the same province.
// The gold for the blights is kept back before the realm's hosts raise living companies; what no hero spends goes back
// to them. Land so poor pays an Undead realm more once blighted: 1 tax and the 5g of Grave Goods (R-527), 6g in all.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { ProvinceAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { botTheProvinceOnTheMap } from './intel.ts';
import type { ABotRealmsLedger } from './intel.ts';
import { theBlightABotsHeroGives } from './missions.ts';
import { botPathLen } from './strategy.ts';
import { theGarrisonRaisedBeforeABlight } from './the-blight-a-realm-lays-only-after-the-companies-raised-there.ts';
import { isItsCreedTheOneOfTheDead } from './the-barrows-an-undead-realm-makes-for-first-and-looks-for-in-its-own-land.ts';
import {
  theHeroesAloneWithNothingToDo,
  thePlanOfAHero,
  theWayOfAHeroAlone,
  withNoStep,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** The realm's land poor enough to blight, not a capital, not blighted, nor claimed for a blight this turn. */
function itsPoorLand(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): ProvinceAsSeen[] {
  const { theMostTaxOfLandAnUndeadRealmBlights } = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  const { provinces, sight } = input.view();
  return provinces.filter(
    (p) =>
      sight.owned.has(p.id) &&
      p.terrain !== 'sea' &&
      !p.isAFoundingCapital &&
      !p.blighted &&
      (p.tax ?? 0) <= theMostTaxOfLandAnUndeadRealmBlights &&
      !(L.sig?.blighted ?? []).includes(p.id),
  );
}

/** Keeps back, before any host raises a living company, the gold for the blights the realm may lay this turn. */
export function theGoldForItsBlightsIsKeptBack(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!isItsCreedTheOneOfTheDead(input)) return;
  const thePrice = THE_ALIGNMENT_ORDERS['blight-the-land'].theNumbers.thePrice.value;
  const { theBlightsAnUndeadRealmKeepsGoldBackFor } = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  const theGold =
    thePrice *
    Math.min(
      theBlightsAnUndeadRealmKeepsGoldBackFor,
      itsPoorLand(input, L).length,
      Math.max(0, Math.floor(L.budget / thePrice)),
    );
  if (theGold <= 0) return;
  L.budget -= theGold;
  (L.sig ??= {}).keptForItsBlights = theGold;
}

/** The walks and blights of a hero with no companies, each paid for: none for another creed's, or where he reaches no
 *  poor land the realm can pay to blight. The phases are those he has free. */
export function theBlightsAHeroGoesToLay(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  L: ABotRealmsLedger,
  thePhases = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
): PhaseOrder[] {
  if (!isItsCreedTheOneOfTheDead(input)) return [];
  const { theProvincesAwayALoneHeroGoesToBlightLand } = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  const theNextFrom = (at: number, theMostSteps: number) =>
    itsPoorLand(input, L)
      .flatMap((p) => {
        const d = p.id === at ? 0 : botPathLen(input, input.seat, botTheProvinceOnTheMap(input, at), p.id, true);
        return d !== null && d <= theMostSteps ? [{ p, d }] : [];
      })
      .sort((a, b) => a.d - b.d || (a.p.tax ?? 0) - (b.p.tax ?? 0) || a.p.id - b.p.id);
  /** The way to a province and the orders that blight it, paid for; none where it can't be. */
  const theBlightOf = (at: number, p: ProvinceAsSeen, left: number): PhaseOrder[] => {
    const way = theWayOfAHeroAlone(input, at, p.id, 'To blight ' + (p.name ?? ''));
    const theLand = botTheProvinceOnTheMap(input, p.id);
    if (!way || !theLand || way.length + 2 > left) return [];
    const theGarrison = theGarrisonRaisedBeforeABlight(input, theLand, L);
    const theBlight = theBlightABotsHeroGives(input, theLand, L);
    return theBlight ? [...way, ...(theGarrison ? [theGarrison] : []), theBlight] : [];
  };
  const round: PhaseOrder[] = [];
  let at: number = c.location;
  for (;;) {
    const left = thePhases - round.length;
    const theMostSteps = Math.min(left - 2, theProvincesAwayALoneHeroGoesToBlightLand);
    const [next] = theMostSteps < 0 ? [] : theNextFrom(at, theMostSteps);
    const orders = next ? theBlightOf(at, next.p, left) : [];
    if (!next || !orders.length) return round;
    round.push(...orders);
    at = next.p.id;
  }
}

/** Sends each hero with nothing to do to the realm's poor land to blight it, and gives back the gold no blight took. */
export function itsLoneHeroesBlightItsPoorLand(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  if (!isItsCreedTheOneOfTheDead(input)) return;
  for (const c of theHeroesAloneWithNothingToDo(input)) {
    const round = theBlightsAHeroGoesToLay(input, c, L);
    if (!round.length) continue;
    const walks = round.some((o) => o.action === THE_HERO_ORDERS.move.key);
    writeThePlanOfAHero(input, c, walks ? round : [...round, ...withNoStep(thePlanOfAHero(input, c))]);
  }
  L.budget += L.sig?.keptForItsBlights ?? 0;
  (L.sig ??= {}).keptForItsBlights = 0;
}
