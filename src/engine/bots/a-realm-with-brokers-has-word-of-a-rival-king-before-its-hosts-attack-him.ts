// WORD OF A KING (R-411, a maintainer's answers of 17 December 2026): a computer realm whose creed gives the
// Broker order (Neutral) has word of a rival king before a host of its own attacks him. While it has none, its king buys
// word from the king's province by the Broker, or, where the Broker can't reach, a lone hero goes there to spy; no host
// attacks him that turn. Where neither can be had, its hosts attack as any computer realm's do. A king on its own land is
// attacked without word. All of it as the realm's view and its notes show it (R-043).
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { hexDistP } from '../world/map-helpers.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import {
  botIntel,
  botRelationRaw,
  botSees,
  botTheProvinceOnTheMap,
  botTurnCache,
  theMapsColumnsAndRows,
  whetherTheProvinceIsItsOwnAsItsViewShows,
  type ABotRealmsLedger,
  type AProvinceTheBotsNameByItsIdAndPlace,
} from './intel.ts';
import { botEnemyIntel, botLandReach, botMoveOrder, botSeaReach, botSpend } from './strategy.ts';
import { botPathAny, botPathLenAny } from './spellcraft.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** Whether the realm's creed gives the Broker order. */
const hasItBrokers = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS.broker, input.realm()?.alignment);

const leadsCompanies = (c: Character): boolean => (asItsGuardReadsIt(c.armies) ?? []).length > 0;

/** Whether the realm's brokers reach province `provId`, as the order reads it (R-190): its own land, or land its heroes
 *  have visited or explored. */
export function doItsBrokersReach(input: TheInputAComputerRealmPlansFrom, provId: number): boolean {
  const view = input.view();
  const X = view.provinces[provId];
  return view.sight.owned.has(provId) || X?.seen.visited === true || (Number(X?.explored) || 0) > 0;
}

/** Whether it has word of who stands in the province: its brokers or a spy of its own told it last turn. */
const hasItWordFrom = (input: TheInputAComputerRealmPlansFrom, provId: number): boolean =>
  botIntel(input, input.seat).spied.has(provId);

/** The provinces, not its own, where it knows a king at war with it leads a host: he stands there as its view shows him,
 *  or stood there when it last saw him, within the turns a host it has seen still counts. */
function whereItKnowsARivalKingsHostStands(
  input: TheInputAComputerRealmPlansFrom,
): AProvinceTheBotsNameByItsIdAndPlace[] {
  const { theTurnsAnEarlierHostStillCountsAgainstATarget: theMostTurns } =
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsAlliesAndLairs;
  const ids = Object.values(botEnemyIntel(input).generals).flatMap((r) => {
    const turnsAgo = input.turn - r.turn;
    if (!r.isKing || !r.units || turnsAgo > theMostTurns) return [];
    if (botRelationRaw(input, input.seat, r.player) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) return [];
    return turnsAgo > 0 && botSees(input, input.seat, r.provId) ? [] : [r.provId]; // it sees there now: he has gone
  });
  return [...new Set(ids)].flatMap((id) => {
    const X = botTheProvinceOnTheMap(input, id);
    return X && !whetherTheProvinceIsItsOwnAsItsViewShows(input, X) ? [X] : [];
  });
}

/** How it gets word this turn of the rival kings its hosts could reach, the nearest first: its king's brokers for one,
 *  whose price it pays here (the order is written as its king's turn is planned: the Broker's, bots/missions.ts), and a
 *  lone hero for each other, the best spy, the nearest of two as good, its admiral without ships the last of them. The orders of those heroes, by their ids. Its
 *  hosts wait on each of these kings this turn (doesItWaitForWordOfTheKingIn). */
export function howItGetsWordOfTheKingsItsHostsCouldReach(
  input: TheInputAComputerRealmPlansFrom,
  theHeroesWhoMayGo: readonly Character[],
  L: ABotRealmsLedger,
): Map<number, PhaseOrder[]> {
  const theSpies = new Map<number, PhaseOrder[]>();
  if (!hasItBrokers(input)) return theSpies;
  const cols = theMapsColumnsAndRows(input).cols;
  const theHosts = input.heroes().flatMap((c) => {
    const at = leadsCompanies(c) ? botTheProvinceOnTheMap(input, c.location) : undefined;
    return at ? [{ at, reach: Math.max(botLandReach(input, c), botSeaReach(input, c) || 0) }] : [];
  });
  const theKings = whereItKnowsARivalKingsHostStands(input)
    .filter((X) => !hasItWordFrom(input, X.id))
    .flatMap((X) => {
      const d = theHosts.flatMap((h) => {
        const steps = hexDistP(h.at, X, cols);
        return steps <= h.reach ? [steps] : [];
      });
      return d.length ? [{ X, d: Math.min(...d) }] : [];
    })
    .sort((a, b) => a.d - b.d || a.X.id - b.X.id);
  const thePrice = THE_ALIGNMENT_ORDERS.broker.theNumbers.thePriceOfWordFromAProvince.value;
  const sig = (L.sig ??= {});
  const waits = new Set<number>();
  for (const { X } of theKings) {
    if (
      sig.wordOf === undefined &&
      !sig.broker &&
      L.budget >= thePrice &&
      input.heroes().some((c) => c.isKing) &&
      doItsBrokersReach(input, X.id)
    ) {
      botSpend(L, thePrice, 0);
      sig.wordOf = X.id;
      waits.add(X.id);
      continue;
    }
    const theSpy = theLoneHeroWhoSpiesThere(
      input,
      theHeroesWhoMayGo.filter((c) => !theSpies.has(c.id)),
      X,
    );
    if (!theSpy) continue;
    theSpies.set(theSpy.id, theSpy.orders);
    waits.add(X.id);
  }
  const cache = botTurnCache(input);
  (cache.waitsForWordOf ??= {})[input.seat] = waits;
  return theSpies;
}

/** The lone hero who can stand there this turn with an order left to spy: the best spy, the nearest of two as good; its
 *  admiral, who leads no ships, only where no other lone hero can, whatever their Spy levels. */
function theLoneHeroWhoSpiesThere(
  input: TheInputAComputerRealmPlansFrom,
  theHeroes: readonly Character[],
  X: AProvinceTheBotsNameByItsIdAndPlace,
): { id: number; orders: PhaseOrder[] } | null {
  const theMostSteps = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1;
  const theirSpy = (c: Character) => Number(asItsGuardReadsIt(c.skills)?.spy) || 0;
  const [best] = theHeroes
    .filter((c) => !c.isKing && !c._isHeir && !leadsCompanies(c))
    .flatMap((c) => {
      const from = botTheProvinceOnTheMap(input, c.location);
      const d = c.location === X.id ? 0 : botPathLenAny(input, from, X.id, theMostSteps);
      return d !== null && d <= theMostSteps ? [{ c, from, d }] : [];
    })
    .sort(
      (a, b) =>
        Number(a.c._botRole === 'admiral') - Number(b.c._botRole === 'admiral') ||
        theirSpy(b.c) - theirSpy(a.c) ||
        a.d - b.d ||
        a.c.id - b.c.id,
    );
  if (!best) return null;
  const theName = input.view().provinces[X.id]?.name ?? '';
  const way = best.d ? (botPathAny(input, best.from, X.id, theMostSteps) ?? []) : [];
  if (way.length !== best.d) return null;
  const orders = way.map((d): PhaseOrder => botMoveOrder(d, 'To spy on the king at ' + theName));
  while (orders.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    orders.push({ action: 'spy', target: '', extra: '', desc: 'Spy on ' + theName });
  return { id: best.c.id, orders };
}

/** Whether word told it of a rival king's host in the province, not its own: a host it can't beat there Defends. */
export function hasItWordOfAKingIn(input: TheInputAComputerRealmPlansFrom, provId: number): boolean {
  return (
    hasItBrokers(input) &&
    hasItWordFrom(input, provId) &&
    whereItKnowsARivalKingsHostStands(input).some((X) => X.id === provId)
  );
}
