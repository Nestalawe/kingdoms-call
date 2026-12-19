// Whether a hero a Charm seizes from a rival realm will hunt a quarry: on plain values so the order form's Encounter
// field can share it (R-446). A seized hero will not raise a hand against his own lord's people: no Encounter against a
// hero of the realm the Charm seized him from, while it holds him; any other realm's heroes are fair game. Moved as it
// was from resolveEncounterCharacterOrder (src/engine/orders/encounter-and-defend-orders-chasing-a-hero-down-and-
// keeping-watch.ts), which refuses the order by it.

/** Whether the hero will not hunt the quarry: `theRealmACharmSeizedHimFrom` is the realm of the lord he still serves
 *  while a Charm holds him (none: no Charm holds him, or it seized a wanderer, who serves no lord), `theQuarrysRealm`
 *  the quarry's. */
export function aHeroACharmSeizesWillNotHuntThisQuarry(
  theRealmACharmSeizedHimFrom: unknown,
  theQuarrysRealm: unknown,
): boolean {
  return theRealmACharmSeizedHimFrom != null && theQuarrysRealm === theRealmACharmSeizedHimFrom;
}
