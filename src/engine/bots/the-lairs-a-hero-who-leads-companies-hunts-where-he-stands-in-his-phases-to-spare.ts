// THE LAIRS A HERO WHO LEADS COMPANIES HUNTS WHERE HE STANDS. A general's march seldom takes his five phases: the rest
// went to drill. A player's king spends them on the lairs of the land he stands in, which is where a realm's best
// fighter grows. So a hero who leads companies, the king too, gives the phases his plan ends with to the same hunt a
// hero alone gives (missions.ts's `theLairOrdersOfAHero`: his rests, the rumours he asks, the lairs he searches on a
// good one), in the province his march leaves him in and no farther. This runs once every other pass has written its
// orders, before the order check.
import { A_PROVINCES_FULL_MAP } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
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
import type { TheInputsOfTheComputerRealmsBySeat } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** Gives the phases to spare at the end of each general's plan to the lairs of the province he ends in. */
export function theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    const theHunt = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair;
    for (const c of theHeroesItOrders(input)) {
      if (leadsNoCompanies(c)) continue;
      const plan = thePlanOfAHero(input, c);
      let kept = plan.length;
      while (kept > 0 && isToSpare(plan[kept - 1])) kept--;
      if (plan.length - kept < theHunt.thePhasesToSpareFromWhichAHeroWhoLeadsCompaniesHuntsWhereHeStands) continue;
      const province = botOrderLocs(input, c, plan.length + 1)[kept];
      if (province == null) continue;
      const pre = plan.slice(0, kept);
      const hunt = theLairOrdersOfAHero(input, c, pre, botLedger(input), { province, reach: 0 });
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
