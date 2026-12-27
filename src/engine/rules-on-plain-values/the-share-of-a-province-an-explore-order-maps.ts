// ── The share of a province an Explore order maps ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them. The turn's Explore order (resolveExploreOrder, src/engine/orders/explore-and-search-orders-maps-
// lairs-rites-and-rumours.ts) asks it with the hero's Explorer as effStat counts it, his Trailblazer title and his
// realm's discoveries' factor on the ground; the order form's forecast (exploreGainFor, src/ui/player/order-targets.ts)
// asks it through src/shared/ with the same three as the report gives them (R-125: the Loremaster adds nothing). The
// Trailblazer's ×1.05 is his title's row's (content's MINOR_TITLES): the turn asks the minor titles'
// registry for the factor his titles multiply the share by (theShareOfAProvinceAnExploreOrderMapsByHisTitlesFactor),
// and the order form says whether he holds the Trailblazer (theShareOfAProvinceAnExploreOrderMaps).
import { KC_BASIC_EXPLORE } from '../../content/kingdoms-call-data.ts';
import {
  MINOR_TITLES,
  type AMinorTitleAsItsRowWritesIt,
  type AMinorTitlesSlug,
} from '../../content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';

/** A province mapped in full, in percent: the most any realm's map of a province holds. The orders that map a province
 *  stop at it, and the turn asks whether a realm has it. */
export const A_PROVINCES_FULL_MAP = 100;

/** The factor a minor title's row multiplies the share of a province its holder maps by (1 where its row names none). */
export function theFactorAMinorTitlesRowMultipliesTheShareItsHolderMapsBy(theTitle: AMinorTitlesSlug): number {
  const theRow: AMinorTitleAsItsRowWritesIt | undefined = MINOR_TITLES.find((row) => row.key === theTitle);
  return theRow?.theShareOfAProvinceItsHolderMapsIsMultipliedBy ?? 1;
}

/** AK 3.2: the ground's Basic Exploration Number × (Explorer + 1), in percent of the province, capped at 100. The
 *  terrain table: Plain 35, Desert 25, Forest 20, Mountain 20, Jungle 15, Sea 25 (cut 15 points from the original
 *  {plain:50,desert:40,forest:35,mountain:35,jungle:30,sea:40} to slow the early land-grab), and 15 for a ground it
 *  doesn't name (or none). His Explorer counts to 5. His minor titles multiply it by their factor (the Trailblazer's
 *  row: ×1.05; the Loremaster adds nothing: R-125). His realm's `explore` discoveries multiply it by their
 *  factor on this ground (Scouts & Rangers and The Compass among them). Rounded down, multiplied in this order. */
export function theShareOfAProvinceAnExploreOrderMapsByHisTitlesFactor(
  theGround: string | null | undefined,
  theExplorersLevel: number,
  theFactorHisMinorTitlesMultiplyItBy: number,
  theFactorHisRealmsDiscoveriesMultiplyItBy: number,
): number {
  const BASIC_EXPLORE: Readonly<Partial<Record<string, number>>> = { ...KC_BASIC_EXPLORE }; // read by any ground
  const basicRate = (theGround == null ? 0 : (BASIC_EXPLORE[theGround] ?? 0)) || 15;
  const explorerSkill = Math.min(5, theExplorersLevel);
  const loreMult = theFactorHisMinorTitlesMultiplyItBy;
  return Math.min(
    A_PROVINCES_FULL_MAP,
    Math.floor(basicRate * (explorerSkill + 1) * loreMult * theFactorHisRealmsDiscoveriesMultiplyItBy),
  );
}

/** The share of a province a realm must have explored for a feature there to show on its map, in percent: the features
 *  show spread evenly as the share climbs, the one at place n of N (the first at place 0) at ceil(100 × (n + 1) / N),
 *  so the last always at 100 (three lairs: 34, 67, 100). 100 for a province with no features. The view (playerView) and
 *  the Hunting Rumours order (which lairs a realm knows of) both ask it. */
export function theShareOfAProvinceExploredAtWhichAFeatureShows(itsPlace: number, theFeaturesThere: number): number {
  return theFeaturesThere > 0
    ? Math.ceil((A_PROVINCES_FULL_MAP * (itsPlace + 1)) / theFeaturesThere)
    : A_PROVINCES_FULL_MAP;
}

/** The share as the order form asks it, saying whether he holds the Trailblazer: the factor is then the Trailblazer's
 *  row's (the one title whose row names a factor for the share mapped: a unit case), else 1. */
export function theShareOfAProvinceAnExploreOrderMaps(
  theGround: string | null | undefined,
  theExplorersLevel: number,
  heHoldsTheTrailblazer: boolean,
  theFactorHisRealmsDiscoveriesMultiplyItBy: number,
): number {
  return theShareOfAProvinceAnExploreOrderMapsByHisTitlesFactor(
    theGround,
    theExplorersLevel,
    heHoldsTheTrailblazer
      ? MINOR_TITLES.reduce(
          (theFactor, row) => theFactor * theFactorAMinorTitlesRowMultipliesTheShareItsHolderMapsBy(row.key),
          1,
        )
      : 1,
    theFactorHisRealmsDiscoveriesMultiplyItBy,
  );
}
