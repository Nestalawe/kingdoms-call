// THE WAY HOME (B-50g, a maintainer's answers of 17 December 2026): a computer realm's host that lost half its companies in
// the turn just played goes to the nearest land of its own that raises companies. Once there it stays one turn to raise
// them, and is then free to march again. The march (bots/movement.ts) asks before it plans any assault. What a turn cost
// the host is read from the battles its leader commanded, as the realm's report told them (theBattlesItsHeroesLedIn); a
// host that fought under another's command is not sent home.
import { theBattlesItsHeroesLedIn } from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botTheProvinceOnTheMap, whetherTheProvinceIsItsOwnAsItsViewShows, type ABotRealmsLedger } from './intel.ts';
import {
  botFieldRecruitTokens,
  botGarrisonOrder,
  botLandReach,
  botMoveOrder,
  botPathDirs,
  botRecruitOrder,
} from './strategy.ts';
import { botNearestOf } from './missions.ts';
import { botFillOrders } from './spellcraft.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** The share of its companies the host he commanded lost in the turn just played, over its battles one after another. */
function theShareOfItsCompaniesHisHostLost(input: TheInputAComputerRealmPlansFrom, c: Character): number {
  const theShareLeft = theBattlesItsHeroesLedIn(input.realm(), input.turn - 1)
    .filter((x) => x.h === c.id && x.n > 0)
    .reduce((left, x) => left * (1 - x.l / x.n), 1);
  return 1 - theShareLeft;
}

/** His orders for the turn while his halved host goes home or raises companies there, or null when he is free: his host
 *  lost less, or no land of its own that raises companies is in his reach. */
export function theOrdersOfAHalvedHost(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  L: ABotRealmsLedger,
): ReturnType<typeof botFillOrders> | null {
  const { theShareOfItsCompaniesAHostLosesInATurnToGoHome } = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementSplitsAndMusters;
  if (theShareOfItsCompaniesHisHostLost(input, c) >= theShareOfItsCompaniesAHostLosesInATurnToGoHome)
    c._botGoesHomeToRaiseCompanies = true;
  if (!c._botGoesHomeToRaiseCompanies) return null;
  const home = botNearestOf(
    input,
    c,
    input
      .view()
      .provinces.filter(
        (X) =>
          X.terrain !== 'sea' &&
          whetherTheProvinceIsItsOwnAsItsViewShows(input, X) &&
          (asItsGuardReadsIt(X.armyTypes) ?? []).some((type) => !/garrison/i.test(type)),
      ),
    false,
  );
  if (!home || home.d === 0) delete c._botGoesHomeToRaiseCompanies;
  if (!home) return null;
  if (home.d === 0) {
    const theGarrison = botGarrisonOrder(input, home.X, L);
    const theRecruits = botRecruitOrder(botFieldRecruitTokens(input, c, home.X, L), null);
    return botFillOrders(
      input,
      c,
      [theGarrison, theRecruits].filter((o) => o != null),
      [],
    );
  }
  const from = botTheProvinceOnTheMap(input, c.location);
  const hops = Math.min(botLandReach(input, c), THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
  const way = (botPathDirs(input, input.seat, from, home.X.id, hops, false) ?? []).flatMap((d) =>
    d === undefined ? [] : [botMoveOrder(d, 'Home with what is left of the host, to ' + (home.X.name ?? ''))],
  );
  return way.length ? botFillOrders(input, c, [], way) : null;
}
