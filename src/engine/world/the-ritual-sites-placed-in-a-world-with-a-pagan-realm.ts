// ── THE RITUAL SITES, PLACED IN A WORLD WITH A PAGAN REALM (batch E item 18, R-500, R-501, R-503) ────
// A ritual site is a site of the old gods with no guardian, found by exploring; only a Pagan realm can use it. Sites are
// placed only when a Pagan realm plays, once the world's wild country is final (the first step of S17, before the
// naming and the lairs' grading). The Pagan home's neighbour site (S9, R-227) is already placed and counts first. Then,
// until a fifth of the land provinces hold one (the row's share, rounded), each new site goes on the land province
// farthest in steps from every site placed so far (the picking farthest first, as the wild country is spread: R-253),
// never in a capital (R-500) and never beside another site; of the equally far a wild (Creature or Monster) province
// wins, where both rites work, and else the dice. When no province may take one, placing stops short ("where the map
// allows"). A wild province may stand without a site: the Wild Hunt still binds its beasts from a site beside it
// (R-379). Sites and barrows are spread separately, so the two may share a province or stand side by side (R-503).
import { THE_RITUAL_SITES } from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { RITUAL_SITE_NAMES } from '../items/tiers-and-hoards.ts';
import { doTheRitualStonesStandWithARealmOf } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { getNeighborsP } from './map-helpers.ts';
import {
  theCellsDealtByTheDice,
  theCellsPickedFarthestFirst,
} from './the-cells-picked-farthest-first-none-beside-another-of-its-kind.ts';
import { theOneMadeSure } from './the-worlds-making/what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts';

/** A site as the placing reads and writes it. */
export interface ASiteAsTheRitualSitesAreLaid {
  readonly name: string;
  readonly ritualSite?: boolean | undefined;
  readonly monster: unknown;
  readonly discovered: boolean;
  readonly cleared: boolean;
  readonly treasure: number;
}

/** A province as the placing reads it. */
export interface AProvinceAsTheRitualSitesAreLaidIn {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly terrain: string;
  readonly race?: string | null | undefined;
  readonly features: ASiteAsTheRitualSitesAreLaid[];
}

/** A world as the placing reads it: its map and its provinces. */
export interface AWorldAsTheRitualSitesAreLaidIn {
  readonly cols: number;
  readonly rows: number;
  readonly provinces: readonly (AProvinceAsTheRitualSitesAreLaidIn | null | undefined)[];
}

/** A realm as the placing reads it: its creed and its capital. */
export interface ARealmAsTheRitualSitesRead {
  readonly alignment: string;
  readonly homeProvinceId: number;
}

const holdsASite = (p: AProvinceAsTheRitualSitesAreLaidIn | null | undefined): boolean =>
  !!p?.features.some((f) => f.ritualSite);

/** Places the world's ritual sites, in place, drawing from `dice`; returns how many it placed (the sites placed before
 *  it, the Pagan home's neighbour's, aside). A world with no Pagan realm draws no die. */
export function theRitualSitesPlaced(
  world: AWorldAsTheRitualSitesAreLaidIn,
  realms: readonly (ARealmAsTheRitualSitesRead | null | undefined)[],
  dice: () => number,
): number {
  if (!realms.some((r) => !!r && doTheRitualStonesStandWithARealmOf(r.alignment))) return 0;
  const { cols, rows, provinces } = world;
  const theLand = provinces.filter((p): p is AProvinceAsTheRitualSitesAreLaidIn => !!p && p.terrain !== 'sea');
  const theCapitals = new Set(realms.map((r) => r?.homeProvinceId));
  const neighboursOf = (id: number): number[] => {
    const p = provinces[id];
    return p ? getNeighborsP(p, cols, rows, provinces).map((q) => q.id) : [];
  };
  const placedBefore = theLand.filter(holdsASite).map((p) => p.id);
  const theCount = Math.round(theLand.length * THE_RITUAL_SITES.theShareOfTheLandProvinces);
  const candidates = theCellsDealtByTheDice(
    theLand.filter((p) => !theCapitals.has(p.id) && !holdsASite(p)).map((p) => p.id),
    dice,
  );
  return theCellsPickedFarthestFirst({
    cellCount: provinces.length,
    neighboursOf,
    candidates,
    alreadyPlaced: placedBefore,
    wanted: theCount - placedBefore.length,
    mayTake: (id) => !holdsASite(provinces[id]) && !neighboursOf(id).some((n) => holdsASite(provinces[n])),
    isPreferred: (id) => isTheRaceTheWildsOrOneOfItsSubRaces(provinces[id]?.race),
    onPick: (id) => {
      provinces[id]?.features.push({
        name: theOneMadeSure(RITUAL_SITE_NAMES[Math.floor(dice() * RITUAL_SITE_NAMES.length)]),
        ritualSite: true,
        monster: null,
        discovered: false,
        cleared: false,
        treasure: 0,
      });
    },
  }).length;
}
