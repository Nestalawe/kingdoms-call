// BARROWS FIRST (R-563, the owner's words of 30 December 2026). A computer Undead realm's hosts make for the nearest
// barrow its map shows that it doesn't hold: in the choice of a host's next step (botScanTargets) and of the land it
// marches across the realm to strike (botDistantStrike), the barrow's own province is worth most, and land on the way
// to it a little less with each province still to cross. Only the order of the targets changes: a host still attacks
// only what it can beat. A barrow gives its holder nothing until it is found (R-532), so the realm's scouts explore
// its own land and the unclaimed land beside it before other ground.
// It reads only what the realm's view shows (R-043): a barrow no report has shown it draws nobody.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { botTheNeighbourOnTheMap, botTheProvinceOnTheMap } from './intel.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** Whether the realm is of the creed that raises the dead: the one that may blight land and bind bones. */
export const isItsCreedTheOneOfTheDead = (input: TheInputAComputerRealmPlansFrom): boolean =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['bind-the-bones'], input.realm()?.alignment);

/** Whether the realm's map shows a barrow there. */
export const doesItsMapShowABarrowIn = (input: TheInputAComputerRealmPlansFrom, id: number): boolean =>
  (input.view().provinces[id]?.features ?? []).some((f) => !!f.barrow);

/** The worth of land that lies the provinces given from a barrow. */
function theWorthOfLandOnTheWay(provinces: number): number {
  const theWeights = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  return theWeights.theWorthOfLandOnTheWayToABarrow - provinces * theWeights.whatEachProvinceToABarrowTakesOffThatWorth;
}

/** How many provinces each province lies from the nearest barrow the realm's map shows and it doesn't hold, across any
 *  land its map shows, as far as such a barrow draws a host. Worked out once a turn: the view is the turn's own. */
const theStepsToABarrow = new WeakMap<readonly unknown[], ReadonlyMap<number, number>>();
function theStepsFromTheNearestBarrowItDoesNotHold(
  input: TheInputAComputerRealmPlansFrom,
): ReadonlyMap<number, number> {
  const { provinces, sight } = input.view();
  const kept = theStepsToABarrow.get(provinces);
  if (kept) return kept;
  const steps = new Map<number, number>();
  let edge = provinces.flatMap((p) => (!sight.owned.has(p.id) && doesItsMapShowABarrowIn(input, p.id) ? [p.id] : []));
  edge.forEach((id) => steps.set(id, 0));
  for (let d = 1; edge.length && theWorthOfLandOnTheWay(d) > 0; d++) {
    const next: number[] = [];
    for (const id of edge) {
      const P = botTheProvinceOnTheMap(input, id);
      for (let i = 0; P && i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, P, i);
        if (!N || steps.has(N.id) || provinces[N.id]?.terrain === 'sea') continue;
        steps.set(N.id, d);
        next.push(N.id);
      }
    }
    edge = next;
  }
  theStepsToABarrow.set(provinces, steps);
  return steps;
}

/** What a province adds to its score as a target of an Undead realm's host: a barrow's worth where one lies, less with
 *  each province from it to the nearest; nothing for another creed, or far from any. */
export function theWorthOfGoingTowardsABarrow(input: TheInputAComputerRealmPlansFrom, id: number): number {
  if (!isItsCreedTheOneOfTheDead(input)) return 0;
  const steps = theStepsFromTheNearestBarrowItDoesNotHold(input).get(id);
  if (steps === undefined) return 0;
  return steps === 0
    ? THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theWorthOfABarrowToAnUndeadHost
    : theWorthOfLandOnTheWay(steps);
}

/** What unexplored land adds to its score for an Undead realm's scout: its own land may hold a barrow it has not
 *  found, which gives it nothing until it is. */
export const theWorthOfLookingForABarrowInItsOwnLand = (input: TheInputAComputerRealmPlansFrom): number =>
  isItsCreedTheOneOfTheDead(input)
    ? THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theWorthOfItsOwnUnexploredLandToAnUndeadRealmsScout
    : 0;
