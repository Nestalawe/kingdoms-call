// ── The step a mercenary band takes toward the nearest capital of the League (B-09k item 7, R-390) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world's state, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other. The turn's end (7f, the
// mercenaries' move) asks this rule for each land band that does not retire, handed the map and the capitals that draw
// the bands (each held capital of a realm whose alignment holds "the bands come to the League", in the realms' order):
// the band steps one province along the shortest way over land to the nearest of them, and stays once it is there. No
// die is rolled: two capitals as near go to the realm listed first, and two provinces on as short a way to the
// province with the lower id. With no such capital, or none it can reach over land, the turn rolls its random step.
import { theProvincesNextToAProvince } from './the-hexes-next-to-a-province-on-a-map-that-wraps-east-to-west.ts';

/** A province as the bands' way reads it: its place, its ground and its id. */
export interface AProvinceAsTheBandsWayReadsIt {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly terrain: string;
}

/** The map as the bands' way reads it. */
export interface TheMapAsTheBandsWayReadsIt {
  readonly cols: number;
  readonly rows: number;
  readonly provinces: readonly (AProvinceAsTheBandsWayReadsIt | null | undefined)[];
}

/** The steps over land from `from` to each land province it can reach (`from` itself at 0), by province id. */
function theStepsOverLandFrom(
  map: TheMapAsTheBandsWayReadsIt,
  from: AProvinceAsTheBandsWayReadsIt,
): Map<number, number> {
  const steps = new Map<number, number>([[from.id, 0]]);
  let edge = [from];
  for (let n = 1; edge.length > 0; n++) {
    const next: AProvinceAsTheBandsWayReadsIt[] = [];
    for (const p of edge)
      for (const q of theProvincesNextToAProvince(p, map.cols, map.rows, map.provinces))
        if (q.terrain !== 'sea' && !steps.has(q.id)) {
          steps.set(q.id, n);
          next.push(q);
        }
    edge = next;
  }
  return steps;
}

/** Where a land band standing in `where` goes this turn, and the capital that draws it: the next province along the
 *  shortest way over land to the nearest of `theCapitals` (province ids, in the realms' order), or `where` itself once
 *  it stands in one; null when it can reach none over land (the turn's random step then). */
export function theStepAMercenaryBandTakesTowardTheLeague(
  map: TheMapAsTheBandsWayReadsIt,
  where: number,
  theCapitals: readonly number[],
): { readonly theProvince: number; readonly theCapital: number } | null {
  let best: { steps: Map<number, number>; n: number; theCapital: number } | null = null;
  for (const id of theCapitals) {
    const capital = map.provinces[id];
    if (!capital || capital.terrain === 'sea') continue;
    const steps = theStepsOverLandFrom(map, capital);
    const n = steps.get(where);
    // the realm listed first keeps a tie
    if (n !== undefined && (best === null || n < best.n)) best = { steps, n, theCapital: id };
  }
  if (best === null) return null;
  if (best.n === 0) return { theProvince: where, theCapital: best.theCapital };
  const here = map.provinces[where];
  if (!here) return null;
  const theWay = best.steps,
    theStepsLeft = best.n - 1;
  const closer = theProvincesNextToAProvince(here, map.cols, map.rows, map.provinces)
    .filter((q) => theWay.get(q.id) === theStepsLeft)
    .map((q) => q.id);
  return closer.length === 0 ? null : { theProvince: Math.min(...closer), theCapital: best.theCapital };
}
