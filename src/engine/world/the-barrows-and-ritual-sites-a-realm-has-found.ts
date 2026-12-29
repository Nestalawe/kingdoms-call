// ── THE BARROWS AND RITUAL SITES A REALM HAS FOUND (R-532) ────
// A barrow or a ritual site is found as a lair is: by exploring its province, or on the march. Holding the province
// shows nothing. Until its holder has found it, it gives that realm nothing (no Necromancy, no standing dead, no
// graves filled, no rising king, no Ground of the Old Gods), and a ritual site cannot be woken. The one check of
// "found" is here, on plain values: the realm discovered the feature (its `discoveredBy`), or has explored the
// province far enough for the feature to show on its map, as its view shows it
// (src/engine/sight/what-each-realm-may-see-of-the-world.ts).
import {
  type AFeatureAsTheRitualSitesRulesReadIt,
  theFavourOfTheOldGods,
} from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theShareOfAProvinceExploredAtWhichAFeatureShows } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';

/** A feature as its finding is read. */
interface AFeatureAsItsFindingIsRead {
  readonly barrow?: boolean | null | undefined;
  readonly ritualSite?: boolean | null | undefined;
  readonly discovered?: boolean | null | undefined;
  readonly discoveredBy?: readonly number[] | null | undefined;
  readonly _legacyAll?: boolean | null | undefined;
}
/** A province as the finding of its features is read. */
interface AProvinceAsItsFeaturesFindingIsRead {
  readonly owner?: number | null | undefined;
  readonly features?: readonly (AFeatureAsItsFindingIsRead | null | undefined)[] | null | undefined;
  readonly exploredBy?: Readonly<Partial<Record<string, number>>> | null | undefined;
}

/** Whether a realm has found the feature at a place among a province's features: it discovered it, an older save
 *  discovered it for everyone, or the realm has explored the province far enough for it to show. */
export function hasARealmFoundTheFeatureAtAPlace(
  prov: AProvinceAsItsFeaturesFindingIsRead,
  itsPlace: number,
  realm: number | null | undefined,
): boolean {
  const f = prov.features?.[itsPlace];
  if (!f || realm == null) return false;
  if (f._legacyAll) return true;
  if (Array.isArray(f.discoveredBy) ? f.discoveredBy.includes(realm) : !!f.discovered) return true;
  const explored = prov.exploredBy?.[String(realm)] ?? 0;
  return explored >= theShareOfAProvinceExploredAtWhichAFeatureShows(itsPlace, prov.features.length);
}

/** Whether a province holds a barrow a realm has found. */
export function doesAProvinceHoldABarrowARealmHasFound(
  prov: AProvinceAsItsFeaturesFindingIsRead | null | undefined,
  realm: number | null | undefined,
): boolean {
  return (
    !!prov && (prov.features ?? []).some((f, i) => !!f?.barrow && hasARealmFoundTheFeatureAtAPlace(prov, i, realm))
  );
}

/** Whether a province holds a ritual site a realm has found. */
export function doesAProvinceHoldARitualSiteARealmHasFound(
  prov: AProvinceAsItsFeaturesFindingIsRead | null | undefined,
  realm: number | null | undefined,
): boolean {
  return (
    !!prov && (prov.features ?? []).some((f, i) => !!f?.ritualSite && hasARealmFoundTheFeatureAtAPlace(prov, i, realm))
  );
}

/** The barrows a realm holds and has found: its provinces that hold one it has found (R-335: each raises its
 *  necromancers a level; an unfound one raises nothing, R-532). */
export function theBarrowsARealmHoldsAndHasFound(
  provinces: readonly (AProvinceAsItsFeaturesFindingIsRead | null | undefined)[] | null | undefined,
  realm: number | null | undefined,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).filter((p) => p?.owner === realm && doesAProvinceHoldABarrowARealmHasFound(p, realm)).length;
}

/** A realm's Favour of the Old Gods in the world (R-372), as both battles read it: each ritual site counted once its
 *  holder has found it. */
export function theFavourOfTheOldGodsOfARealmInTheWorld(
  provinces: Parameters<
    typeof theFavourOfTheOldGods<
      AFeatureAsItsFindingIsRead & AFeatureAsTheRitualSitesRulesReadIt,
      AProvinceAsItsFeaturesFindingIsRead
    >
  >[0],
  realm: number | null | undefined,
): number {
  return theFavourOfTheOldGods(provinces, realm, (_theSite, itsProvince, itsPlace) =>
    hasARealmFoundTheFeatureAtAPlace(itsProvince, itsPlace, realm),
  );
}

// ── A NEW WORLD ────
/** A site as a new world's making places it among its province's features. */
interface ASiteAsANewWorldPlacesIt {
  readonly barrow?: boolean | null | undefined;
  readonly ritualSite?: boolean | null | undefined;
  discovered?: boolean | null | undefined;
  discoveredBy?: number[] | undefined;
  readonly _legacyAll?: boolean | null | undefined;
}
const isABarrowOrARitualSite = (f: ASiteAsANewWorldPlacesIt | null | undefined): boolean =>
  !!f && (!!f.barrow || !!f.ritualSite);

/** Mixes a new world's barrows and ritual sites in among the lairs of their provinces, in place (R-532): the making
 *  lays each last, so each would be the last thing an explorer finds. Each takes a place worked out from its
 *  province's id, so no die is drawn and the same world is always mixed the same way. Only a new world: a running
 *  game's lairs are remembered by their places, which must not move. */
export function theBarrowsAndRitualSitesMixedInAmongTheLairs(
  provinces: readonly ({ readonly id: number; features: ASiteAsANewWorldPlacesIt[] } | null | undefined)[],
): void {
  for (const p of provinces) {
    if (!p || p.features.length < 2 || !p.features.some(isABarrowOrARitualSite)) continue;
    const theSites = p.features.filter(isABarrowOrARitualSite);
    const mixed = p.features.filter((f) => !isABarrowOrARitualSite(f));
    theSites.forEach((theSite, k) => {
      mixed.splice((p.id + k) % (mixed.length + 1), 0, theSite);
    });
    p.features = mixed;
  }
}

/** Makes a site known to a realm as the world is made (the site beside its home: R-532). */
export function theSiteIsKnownToARealmFromTheStart(theSite: ASiteAsANewWorldPlacesIt, realm: number): void {
  const known = theSite.discoveredBy ?? [];
  if (!known.includes(realm)) known.push(realm);
  theSite.discoveredBy = known;
  theSite.discovered = true;
}

/** A running game's save, mended once (R-532): each barrow and ritual site in a province a realm holds is known to
 *  that realm, as holding the province showed it before, so no realm loses a site it could see. Returns how many it
 *  made known. */
export function everyBarrowAndRitualSiteARealmHoldsKnownToIt(
  provinces: readonly (
    | { readonly owner?: number | null | undefined; readonly features?: (ASiteAsANewWorldPlacesIt | null)[] | null }
    | null
    | undefined
  )[],
): number {
  let made = 0;
  for (const p of provinces) {
    if (p?.owner == null) continue;
    for (const f of p.features ?? []) {
      if (!f || !isABarrowOrARitualSite(f) || (f.discoveredBy ?? []).includes(p.owner)) continue;
      // one an older save discovered for everyone is every realm's already (the upgrade's pass 17 keeps it so)
      if (f._legacyAll || (!Array.isArray(f.discoveredBy) && f.discovered)) continue;
      theSiteIsKnownToARealmFromTheStart(f, p.owner);
      made++;
    }
  }
  return made;
}
