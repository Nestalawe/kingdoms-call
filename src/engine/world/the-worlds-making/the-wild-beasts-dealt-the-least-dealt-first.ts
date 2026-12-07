// The wild beasts a new world is dealt, the least dealt first (R-252): when a stage of the world's making gives a
// province a wild beast (a Creature or Monster province ashore, S3, the creed's neighbour, S9, the wild country near the
// two crowns, S10; a primal sea or poor waters, S6), it takes, of the beasts the province's terrain allows, the one the
// fewest provinces of the world hold so far, a tie broken by the dice. Every stage reads and adds to one count, made by
// the set-up (S0) and handed from stage to stage, never saved; a stage that takes a beast off the map (a wild province
// made humanoid, or given another beast) gives it back, so the count is always the map's. So every beast appears before
// any appears twice, wherever the terrain allows.
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';

/** How many provinces of the world being made hold each wild beast, by the beast's name (a beast none holds: missing,
 *  or 0). */
export type TheWildBeastsOnTheMap = Map<string, number>;

/** The count as a new world starts: no beast on the map yet. */
export function noWildBeastOnTheMapYet(): TheWildBeastsOnTheMap {
  return new Map<string, number>();
}

/** The beast a province is dealt: of `allowed` (the beasts its terrain allows, for its kind), the one the fewest
 *  provinces hold so far, a tie broken by the die `rnd` (drawn only for a tie), counted onto the map. Throws when
 *  `allowed` is empty. */
export function theBeastDealtLeastSoFar(
  allowed: readonly string[],
  onTheMap: TheWildBeastsOnTheMap,
  rnd: () => number,
): string {
  let least = Infinity;
  let tied: string[] = [];
  for (const beast of new Set(allowed)) {
    const held = onTheMap.get(beast) ?? 0;
    if (held < least) {
      least = held;
      tied = [beast];
    } else if (held === least) tied.push(beast);
  }
  const dealt = tied.length > 1 ? tied[Math.floor(rnd() * tied.length)] : tied[0];
  if (dealt === undefined) throw new TypeError('a wild beast dealt from no beast at all');
  onTheMap.set(dealt, (onTheMap.get(dealt) ?? 0) + 1);
  return dealt;
}

/** A province's wild beast taken off the map, as the province is made humanoid or given another beast: its count
 *  lowered by one. A province that holds no wild beast (its race not the wild's) changes nothing. */
export function theBeastTakenOffTheMap(
  province: { readonly race: string | null; readonly armyTypes: readonly string[] },
  onTheMap: TheWildBeastsOnTheMap,
): void {
  if (!isTheRaceTheWildsOrOneOfItsSubRaces(province.race)) return;
  const beast = province.armyTypes[0];
  if (beast === undefined) return;
  const held = onTheMap.get(beast) ?? 0;
  if (held > 0) onTheMap.set(beast, held - 1);
}
