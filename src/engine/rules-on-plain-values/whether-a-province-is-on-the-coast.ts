// Whether a province is on the coast (provIsCoastal's rule, on plain values since R-167): land with the sea beside it.
// The turn asks it of the map (Sea Giants' Tidal Might, a spy's discoveries scoped to the coast); the order form asks
// it of the report's map, for a Spy on a hero's discoveries.

/** Whether a province of the ground `itsGround` is on the coast, beside provinces of the grounds listed: land, with at
 *  least one sea beside it. */
export function isAProvinceOnTheCoast(
  itsGround: string | null | undefined,
  theGroundsBesideIt: readonly unknown[],
): boolean {
  return itsGround !== 'sea' && theGroundsBesideIt.some((g) => g === 'sea');
}
