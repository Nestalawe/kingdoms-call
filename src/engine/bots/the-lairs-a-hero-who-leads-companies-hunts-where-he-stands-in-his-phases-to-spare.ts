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
// A HERO ALONE WHO IS FREE TO LEARN TO FIGHT (no king, no companies, no role or the slayer's) with a Weak lair where he
// stands (R-587): under the skill gate his lessons go to his better fighting skill, and each other such hero in the
// province takes the same skill, so they practise together; past the gate he hunts in place of his lessons. An admiral
// and a flying general keep their own lessons.
import { A_PROVINCES_FULL_MAP } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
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
    const theGate =
      THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone;
    const isFreeToLearnToFight = (c: Character): boolean =>
      !c.isKing && leadsNoCompanies(c) && ((c._botRole ?? '') === '' || c._botRole === 'slayer');
    const theFree = new Set(
      theHeroesItOrders(input)
        .filter(isFreeToLearnToFight)
        .map((c) => c.id),
    );
    const theSkillOf = (c: Character, skill: 'melee' | 'archery'): number => Number(c.skills[skill]) || 0;
    const theSkillTheProvinceLearns = new Map<number, 'melee' | 'archery'>();
    for (const c of theHeroesItOrders(input)) {
      if (!theFree.has(c.id)) continue;
      if (theSkillOf(c, 'melee') >= theGate || theSkillOf(c, 'archery') >= theGate) continue;
      const land = input.view().provinces[c.location];
      if (!(land?.features ?? []).some((f) => f.tier === 'Weak' && !f.cleared)) continue;
      const plan = thePlanOfAHero(input, c);
      if (!plan.some((o) => o?.action === THE_HERO_ORDERS.practice.key && isToSpare(o))) continue;
      const skill =
        theSkillTheProvinceLearns.get(c.location) ??
        (theSkillOf(c, 'archery') > theSkillOf(c, 'melee') ? 'archery' : 'melee');
      theSkillTheProvinceLearns.set(c.location, skill);
      writeThePlanOfAHero(
        input,
        c,
        plan.map((o) =>
          o?.action === THE_HERO_ORDERS.practice.key && isToSpare(o)
            ? { action: THE_HERO_ORDERS.practice.key, target: skill, extra: '', desc: 'Practice ' + skill }
            : o,
        ),
      );
    }
    for (const c of theHeroesItOrders(input)) {
      const alone = leadsNoCompanies(c);
      if (alone && !theFree.has(c.id)) continue;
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
      if (alone) continue; // a hero alone keeps his lessons where no lair is his to hunt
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
