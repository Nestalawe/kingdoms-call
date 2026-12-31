// THE LAIRS A HERO WHO LEADS COMPANIES HUNTS WHERE HE STANDS. A general's march seldom takes his five phases: the rest
// went to drill. A player's king spends them on the lairs of the land he stands in, which is where a realm's best
// fighter grows. So a hero who leads companies, the king too, gives the phases his plan ends with to the same hunt a
// hero alone gives (missions.ts's `theLairOrdersOfAHero`: his rests, the rumours he asks, the lairs he searches on a
// good one), in the province his march leaves him in and no farther. This runs once every other pass has written its
// orders, before the order check.
// THE REALM'S CARRIER looks farther. A realm's lair wins count most on one hero: each win adds to his hit points, and
// the higher grades ask for many. So the hero of the realm with the most hit points at his best (the king before
// another of as many, then the one who joined first), where he leads companies and his plan ends with phases enough,
// also walks his host to a lair in a province of his realm's own land next to him. He leaves his realm's land for none:
// the host that goes with him still stands in the realm.
import { A_PROVINCES_FULL_MAP } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { hexDistP } from '../world/map-helpers.ts';
import {
  botRelationRaw,
  botTheHeroesItSeesAsItsViewShowsThem,
  botTheProvinceOnTheMap,
  theMapsColumnsAndRows,
} from './intel.ts';
import { theLairOrdersOfAHero, botOrderLocs } from './missions.ts';
import { botLedger } from './strategy.ts';
import {
  isToSpare,
  leadsNoCompanies,
  theHeroesItOrders,
  thePlanOfAHero,
  writeThePlanOfAHero,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** The realm's one lair hero: of the heroes it orders, the one of the most hit points at full health; of equals, its
 *  king, then the lowest id. */
export function theRealmsLairHero(input: TheInputAComputerRealmPlansFrom): Character | null {
  return theHeroesItOrders(input).reduce<Character | null>(
    (best, c) =>
      !best ||
      c.maxHp > best.maxHp ||
      (c.maxHp === best.maxHp && (c.isKing && !best.isKing ? true : c.isKing === best.isKing && c.id < best.id))
        ? c
        : best,
    null,
  );
}
/** Gives the phases to spare at the end of each general's plan to the lairs of the province he ends in. */
export function theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    const theHunt = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair;
    const theCarrier = theRealmsLairHero(input);
    for (const c of theHeroesItOrders(input)) {
      if (leadsNoCompanies(c)) continue;
      const plan = thePlanOfAHero(input, c);
      let kept = plan.length;
      while (kept > 0 && isToSpare(plan[kept - 1])) kept--;
      if (plan.length - kept < theHunt.thePhasesToSpareFromWhichAHeroWhoLeadsCompaniesHuntsWhereHeStands) continue;
      const province = botOrderLocs(input, c, plan.length + 1)[kept];
      if (province == null) continue;
      const pre = plan.slice(0, kept);
      const here = botTheProvinceOnTheMap(input, province);
      // he walks nowhere while a hero of another realm, no ally's, is seen within a watch's reach of where he ends
      const aRivalIsSeenNear =
        !here ||
        botTheHeroesItSeesAsItsViewShowsThem(input, input.seat).some((e) => {
          if (e.player == null || e.player === input.seat) return false;
          if (botRelationRaw(input, input.seat, e.player) === THE_STATES_TWO_REALMS_STAND_IN.allied) return false;
          const X = botTheProvinceOnTheMap(input, e.location);
          return (
            X != null &&
            hexDistP(here, X, theMapsColumnsAndRows(input).cols) <=
              THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyReach.theHexesWithinWhichAnArmedHostSetsAWatch
          );
        });
      const carries =
        !aRivalIsSeenNear &&
        c.id === theCarrier?.id &&
        plan.length - kept >= theHunt.thePhasesToSpareFromWhichTheRealmsCarrierWalksHisHostToALair;
      const hunt = theLairOrdersOfAHero(input, c, pre, botLedger(input), {
        province,
        reach: carries ? theHunt.theProvincesOfItsOwnLandTheRealmsCarrierWalksHisHostToALair : 0,
        onlyInItsOwnLand: true,
      });
      if (hunt) {
        writeThePlanOfAHero(input, c, [...pre, ...hunt, ...plan.slice(kept + hunt.length)]);
        continue;
      }
      // no lair he may hunt there yet: he maps the land, which is how its lairs are found (R-043: its own record of it)
      const land = input.view().provinces[province];
      if (
        land &&
        land.terrain !== 'sea' &&
        (input.view().sight.owned.has(land.id) || land.owner == null) &&
        (Number(land.explored) || 0) < A_PROVINCES_FULL_MAP
      )
        writeThePlanOfAHero(input, c, [
          ...pre,
          ...plan
            .slice(kept)
            .map(() => ({ action: 'explore', target: '', extra: '', desc: 'Explore ' + (land.name ?? '') })),
        ]);
    }
  });
}
