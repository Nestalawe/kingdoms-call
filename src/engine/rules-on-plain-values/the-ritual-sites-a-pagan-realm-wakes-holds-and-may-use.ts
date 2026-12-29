// ── THE RITUAL SITES A PAGAN REALM WAKES, HOLDS AND MAY USE (R-366 to R-370) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them. A woken ritual site is sacred to one Pagan realm at a time (the feature's `sacredTo`, R-368);
// the rite, Early Winter, the report, the order form and the bots ask these rules of the provinces they read (the
// world's, or a realm's view of it).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { PRIMAL_ARMY_DEFS_P } from '../../content/kingdoms-call-data.ts';

const AWAKENING = ALIGNMENT_ABILITIES['the-rite-of-awakening'];
/** The Rite of Awakening's price, its row's. */
export const THE_RITE_OF_AWAKENINGS_PRICE = AWAKENING.theNumbers.thePrice.value;

/** A province's feature as these rules read it: whether it is a ritual site, and the realm it is sacred to (none: not
 *  woken). */
export interface AFeatureAsTheRitualSitesRulesReadIt {
  readonly ritualSite?: boolean | null | undefined;
  readonly sacredTo?: number | null | undefined;
}
/** A province as these rules read it: its holder and its features. */
export interface AProvinceAsTheRitualSitesRulesReadIt {
  readonly owner?: number | null | undefined;
  readonly features?: readonly (AFeatureAsTheRitualSitesRulesReadIt | null | undefined)[] | null | undefined;
}
/** The provinces these rules read; a gap in the list, or among a province's features, is passed over. */
export type TheProvincesTheRitualSitesRulesRead =
  readonly (AProvinceAsTheRitualSitesRulesReadIt | null | undefined)[] | null | undefined;

/** The ritual sites among a province's features. */
const theRitualSitesOf = (p: AProvinceAsTheRitualSitesRulesReadIt | null | undefined) =>
  (p?.features ?? []).filter((f): f is AFeatureAsTheRitualSitesRulesReadIt => !!f?.ritualSite);

/** Whether a ritual site is woken: sacred to a realm (R-368). */
export const isTheRitualSiteWoken = (f: AFeatureAsTheRitualSitesRulesReadIt | null | undefined): boolean =>
  f?.sacredTo != null;

/** The woken ritual sites sacred to a realm, wherever they are and whoever holds them: "its own" woken sites. */
export function theWokenRitualSitesSacredToARealm(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).reduce((n, p) => n + theRitualSitesOf(p).filter((f) => f.sacredTo === realm).length, 0);
}

/** The provinces a realm holds that hold a ritual site, woken or not. */
export function theRitualSiteProvincesARealmHolds(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).filter((p) => p?.owner === realm && theRitualSitesOf(p).length > 0).length;
}

/** The provinces a realm holds whose ritual site is woken and sacred to it. */
export function theHeldRitualSitesSacredToARealm(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).filter((p) => p?.owner === realm && theRitualSitesOf(p).some((f) => f.sacredTo === realm))
    .length;
}

/** A realm's Favour of the Old Gods (R-372, as the maintainer answered after the PR, 14 December 2026): 1 for each
 *  province it holds holding a ritual site it has found (`hasTheRealmFoundIt`: the caller's answer for the site at a
 *  place among a province's features, by R-532's check of "found"), and 1 more for each of those whose found site is woken and sacred to it. A site it
 *  hasn't found counts nothing. */
export function theFavourOfTheOldGods<
  TheFeature extends AFeatureAsTheRitualSitesRulesReadIt,
  TheProvince extends {
    readonly owner?: number | null | undefined;
    readonly features?: readonly (TheFeature | null | undefined)[] | null | undefined;
  },
>(
  provinces:
    | readonly (
        | (TheProvince & { readonly features?: readonly (TheFeature | null | undefined)[] | null | undefined })
        | null
        | undefined
      )[]
    | null
    | undefined,
  realm: number | null | undefined,
  hasTheRealmFoundIt: (theSite: TheFeature, itsProvince: TheProvince, itsPlace: number) => boolean,
): number {
  // each province with only the ritual sites the realm has found among its features
  const withTheSitesItFound = (provinces ?? []).map((p) =>
    p
      ? {
          owner: p.owner,
          features: (p.features ?? []).filter((f, i) => !!f && (!f.ritualSite || hasTheRealmFoundIt(f, p, i))),
        }
      : p,
  );
  return (
    theRitualSiteProvincesARealmHolds(withTheSitesItFound, realm) +
    theHeldRitualSitesSacredToARealm(withTheSitesItFound, realm)
  );
}

/** The factor every company of a Pagan realm fights at for its Favour (R-373): its row's percentage a point, no cap. */
export function theFactorFavourLiftsACompanyBy(theFavour: number): number {
  const theShare = ALIGNMENT_ABILITIES['favour-of-the-old-gods'].theNumbers.theShareAPointOfFavourAdds.value;
  const theWhole = 100; // a percentage's whole
  return (theWhole + theShare * theFavour) / theWhole;
}

/** The factor a Pagan realm's companies fight at defending a ritual-site province it holds (Ground of the Old Gods,
 *  R-374), in place of their Favour's: its row's, or their Favour's where that is higher. */
export function theFactorTheGroundOfTheOldGodsGives(theFavour: number): number {
  return Math.max(
    ALIGNMENT_ABILITIES['ground-of-the-old-gods'].theNumbers.theLeastFactorDefendingItsRitualSite.value,
    theFactorFavourLiftsACompanyBy(theFavour),
  );
}

/** The woken ritual sites a realm may use: those sacred to it or to a realm `isAnAlliedPaganRealm` names, wherever they
 *  are. */
export function theRitualSitesARealmMayUse(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
  isAnAlliedPaganRealm: (other: number) => boolean,
): number {
  if (realm == null) return 0;
  return (provinces ?? []).reduce(
    (n, p) =>
      n +
      theRitualSitesOf(p).filter(
        (f) => f.sacredTo != null && (f.sacredTo === realm || isAnAlliedPaganRealm(f.sacredTo)),
      ).length,
    0,
  );
}

/** What a realm's woken ritual sites pay it each turn, with its taxes (R-369): the row's gold a site sacred to it,
 *  whoever holds the province. */
export function theGoldARealmsWokenRitualSitesPayIt(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
): { readonly theSites: number; readonly theGold: number } {
  const theSites = theWokenRitualSitesSacredToARealm(provinces, realm);
  return { theSites, theGold: theSites * AWAKENING.theNumbers.theGoldAWokenSitePays.value };
}

/** Why a hero may not wake the ritual site where he stands, each check in the turn's order, or (refused: null) its
 *  price. */
export type WhyAHeroMayNotWakeARitualSite =
  | { readonly refused: 'it is not a province of his realm' }
  | { readonly refused: 'its ritual site is already woken' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number };
/** The facts the Rite of Awakening's checks read, each asked only once the checks before it have passed. */
export interface TheFactsTheRiteOfAwakeningsChecksRead {
  readonly itIsHisRealms: boolean;
  readonly theSite: AFeatureAsTheRitualSitesRulesReadIt;
  readonly theTreasury: () => number;
}
/** Why a hero may not wake the ritual site of the province he stands in, or (refused: null) that he may (R-367,
 *  R-368): his realm holds the province (the caller hands a site his realm has found: R-532); the site isn't woken yet; and the treasury holds the
 *  row's price. */
export function whyAHeroMayNotWakeARitualSite(
  facts: TheFactsTheRiteOfAwakeningsChecksRead,
): WhyAHeroMayNotWakeARitualSite {
  const thePrice = AWAKENING.theNumbers.thePrice.value;
  if (!facts.itIsHisRealms) return { refused: 'it is not a province of his realm' };
  if (isTheRitualSiteWoken(facts.theSite)) return { refused: 'its ritual site is already woken' };
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice };
}

/** The Rite of Supplanting's price, its row's. */
export const THE_RITE_OF_SUPPLANTINGS_PRICE = ALIGNMENT_ABILITIES['the-rite-of-supplanting'].theNumbers.thePrice.value;

/** Why a hero may not supplant the ritual site where he stands, each check in the turn's order, or (refused: null) its
 *  price. */
export type WhyAHeroMayNotSupplantARitualSite =
  | { readonly refused: 'it is not a province of his realm' }
  | { readonly refused: 'its ritual site is not woken' }
  | { readonly refused: 'its ritual site is sacred to his realm' }
  | { readonly refused: 'its ritual site is sacred to an ally' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number };
/** The facts the Rite of Supplanting's checks read, each asked only once the checks before it have passed. */
export interface TheFactsTheRiteOfSupplantingsChecksRead {
  readonly itIsHisRealms: boolean;
  readonly theSite: AFeatureAsTheRitualSitesRulesReadIt;
  readonly hisRealm: number;
  readonly isAnAlly: (other: number) => boolean;
  readonly theTreasury: () => number;
}
/** Why a hero may not supplant the ritual site of the province he stands in, or (refused: null) that he may (R-371):
 *  his realm holds the province; the site is woken, sacred to another realm, not an ally of his; and the treasury
 *  holds the row's price. */
export function whyAHeroMayNotSupplantARitualSite(
  facts: TheFactsTheRiteOfSupplantingsChecksRead,
): WhyAHeroMayNotSupplantARitualSite {
  const thePrice = THE_RITE_OF_SUPPLANTINGS_PRICE;
  if (!facts.itIsHisRealms) return { refused: 'it is not a province of his realm' };
  const theirs = facts.theSite.sacredTo;
  if (theirs == null) return { refused: 'its ritual site is not woken' };
  if (theirs === facts.hisRealm) return { refused: 'its ritual site is sacred to his realm' };
  if (facts.isAnAlly(theirs)) return { refused: 'its ritual site is sacred to an ally' };
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice };
}

/** Whether the rite an order names is the Rite of Supplanting (its case and spaces ignored). */
export const doesTheOrderNameTheRiteOfSupplanting = (target: string | null | undefined): boolean =>
  (target ?? '').trim().toLowerCase().startsWith('supplant');

/** Whether the rite an order names is the Rite of Awakening (its case and spaces ignored). */
export const doesTheOrderNameTheRiteOfAwakening = (target: string | null | undefined): boolean =>
  (target ?? '').trim().toLowerCase().startsWith('awak');

/** Whether the rites of a woken ritual site (the Wild Hunt, the Rite of Blood, the Ley) are open to a realm (R-377):
 *  while at least one woken site is sacred to it, wherever it is and whoever holds it. */
export function theRitesAreOpenToARealm(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
): boolean {
  return theWokenRitualSitesSacredToARealm(provinces, realm) > 0;
}

/** The rites performed at a woken ritual site. */
export type ARiteAtAWokenRitualSite = 'the Wild Hunt' | 'the Rite of Blood' | 'the Rite of the Ley';
/** Why a hero may not perform a rite at the ritual site where he stands, each check in the turn's order. */
export type WhyAHeroMayNotPerformARiteAtARitualSite =
  | { readonly refused: 'the rites are not open to his realm' }
  | { readonly refused: 'its ritual site is not woken' }
  | { readonly refused: 'its ritual site is sacred to a realm not his ally' }
  | { readonly refused: 'no realm holds the province' }
  | { readonly refused: 'a company of a realm not his ally stands there' }
  | { readonly refused: null };
/** The facts a rite at a woken ritual site reads, each asked only once the checks before it have passed. */
export interface TheFactsARiteAtAWokenRitualSiteReads {
  readonly theRite: ARiteAtAWokenRitualSite;
  /** Whether a woken site is sacred to his realm anywhere (theRitesAreOpenToARealm). */
  readonly theRitesAreOpen: boolean;
  readonly theSite: AFeatureAsTheRitualSitesRulesReadIt;
  readonly hisRealm: number;
  readonly isAnAlly: (other: number) => boolean;
  readonly isTheProvinceHeldByARealm: boolean;
  /** Whether a company of a realm neither his nor allied with his stands in the province, a garrison or a host (the Wild
   *  Hunt's check, R-378: an ally's companies don't stop it). */
  readonly doesACompanyOfARealmNotHisAllyStandThere: () => boolean;
}
/** Why a hero may not perform the Wild Hunt, the Rite of Blood or the Rite of the Ley at the ritual site of the province
 *  he stands in (for the Ley, the site he leaves), or (refused: null) that he may: his realm's rites are open (R-377);
 *  the site is usable, woken and sacred to his realm or an ally (R-376); a realm holds the province, and, for the Wild
 *  Hunt, no company of a realm neither his nor his ally stands there (R-378). */
export function whyAHeroMayNotPerformARiteAtARitualSite(
  facts: TheFactsARiteAtAWokenRitualSiteReads,
): WhyAHeroMayNotPerformARiteAtARitualSite {
  if (!facts.theRitesAreOpen) return { refused: 'the rites are not open to his realm' };
  const theirs = facts.theSite.sacredTo;
  if (theirs == null) return { refused: 'its ritual site is not woken' };
  if (theirs !== facts.hisRealm && !facts.isAnAlly(theirs))
    return { refused: 'its ritual site is sacred to a realm not his ally' };
  if (!facts.isTheProvinceHeldByARealm) return { refused: 'no realm holds the province' };
  if (facts.theRite === 'the Wild Hunt' && facts.doesACompanyOfARealmNotHisAllyStandThere())
    return { refused: 'a company of a realm not his ally stands there' };
  return { refused: null };
}

/** The province a Wild Hunt order names to bind from ("Wild Hunt:12": province 12), or none. */
export function theProvinceAWildHuntOrderNames(target: string | null | undefined): number | null {
  const m = /^\s*wild[^:]*:\s*(\d+)\s*$/i.exec(target ?? '');
  return m?.[1] === undefined ? null : Number(m[1]);
}

/** A province as the Wild Hunt's reach reads it: its id, the companies its folk raise, and whether it is blighted. */
export interface AProvinceAsTheWildHuntReadsIt {
  readonly id: number;
  readonly armyTypes?: readonly string[] | null | undefined;
  readonly blighted?: boolean | undefined;
}
/** The beast a wild province gives a Wild Hunt: the first Creature or Monster its folk raise; none where it isn't wild. */
function theBeastOfAWildProvince(p: AProvinceAsTheWildHuntReadsIt | null | undefined): string | undefined {
  const thePrimal: Readonly<Partial<Record<string, unknown>>> = PRIMAL_ARMY_DEFS_P; // read by any unit's type
  return (p?.armyTypes ?? []).find((t) => thePrimal[t]);
}
/** The wild provinces a Wild Hunt at a ritual site may bind from (R-379): the site's own province if it is wild, then
 *  each wild province next to it, each with the beast it gives. Blighted land gives none (R-550). */
export function theWildProvincesAWildHuntMayBindFrom(
  theSitesProvince: AProvinceAsTheWildHuntReadsIt,
  itsNeighbours: readonly (AProvinceAsTheWildHuntReadsIt | null | undefined)[],
): readonly { readonly id: number; readonly theBeast: string }[] {
  return [theSitesProvince, ...itsNeighbours].flatMap((p) => {
    const theBeast = theBeastOfAWildProvince(p);
    return p && !p.blighted && theBeast !== undefined ? [{ id: p.id, theBeast }] : [];
  });
}

/** The blighted wild province that keeps a Wild Hunt order from binding (R-550), when it may bind from none: the one it
 *  names, or, naming none, the first of those in reach; none where blight is not the reason. */
export function theBlightedLandAWildHuntOrderCannotBindFrom(
  theSitesProvince: AProvinceAsTheWildHuntReadsIt,
  itsNeighbours: readonly (AProvinceAsTheWildHuntReadsIt | null | undefined)[],
  target: string | null | undefined,
): number | undefined {
  const theBlightedWild = [theSitesProvince, ...itsNeighbours].flatMap((p) =>
    p?.blighted && theBeastOfAWildProvince(p) !== undefined ? [{ id: p.id }] : [],
  );
  return theWildHuntSourceAnOrderBindsFrom(theBlightedWild, target)?.id;
}

/** The wild province a Wild Hunt order binds from, among those it may (R-379): the one it names, or, naming none, the
 *  first (the site's own if wild); none when it names one it may not. The turn and the order form ask it alike. */
export function theWildHuntSourceAnOrderBindsFrom<TheSource extends { readonly id: number }>(
  theSources: readonly TheSource[] | null | undefined,
  target: string | null | undefined,
): TheSource | undefined {
  const theNamed = theProvinceAWildHuntOrderNames(target);
  return theNamed === null ? theSources?.[0] : theSources?.find((s) => s.id === theNamed);
}

/** Whether the rite an order names is the Rite of the Ley (its case and spaces ignored). */
export const doesTheOrderNameTheRiteOfTheLey = (target: string | null | undefined): boolean =>
  (target ?? '').trim().toLowerCase().startsWith('ley');

/** The province a Ley order names to step to ("Ley:12": province 12), or none. */
export function theProvinceALeyOrderNames(target: string | null | undefined): number | null {
  const m = /^\s*ley[^:]*:\s*(\d+)\s*$/i.exec(target ?? '');
  return m?.[1] === undefined ? null : Number(m[1]);
}

/** The provinces the Rite of the Ley reaches from the one a hero stands in (R-380): each other province (by its place
 *  in the list, its id) holding a woken ritual site sacred to his realm or to a realm `isAnAlliedPaganRealm` names,
 *  whoever holds it. */
export function theRitualSitesTheLeyReaches(
  provinces: TheProvincesTheRitualSitesRulesRead,
  realm: number | null | undefined,
  isAnAlliedPaganRealm: (other: number) => boolean,
  from: number | null | undefined,
): number[] {
  if (realm == null) return [];
  return (provinces ?? []).flatMap((p, id) =>
    id !== from &&
    theRitualSitesOf(p).some((f) => f.sacredTo != null && (f.sacredTo === realm || isAnAlliedPaganRealm(f.sacredTo)))
      ? [id]
      : [],
  );
}
