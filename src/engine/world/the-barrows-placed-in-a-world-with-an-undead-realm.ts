// ── THE BARROWS, PLACED IN A WORLD WITH AN UNDEAD REALM (R-331 to R-334, R-502) ────
// A barrow is a site with no guardian (as a Pagan ritual site): hidden until a realm finds it by exploring (holding
// its province shows nothing: R-532), never cleared, never searched. Placed only when an Undead realm plays (R-332):
// first, for each Undead realm, one a land province one or two hexes from its capital, never a capital, one no realm
// holds if there is one (R-334); then, until a fifth of the land provinces hold one (the row's share, rounded), each
// new barrow on the land farthest in steps from every barrow so far (the picking farthest first, as the wild country is
// spread: R-253), never in any capital (R-500) and never beside another barrow; when no province may take one, placing
// stops short. Ritual sites are spread on their own, so a barrow may share a province with one or stand beside it
// (R-503). The world's making places them once it is named (S17, on the turn's dice). A running world is given them
// once by its save's upgrade to version 4, on a stream seeded by the world itself (theSeedOfAWorldsBarrows), so two
// copies of one save gain the same barrows (R-331); that upgrade keeps the rule of the day it went live
// (theBarrowsPlacedAsVersion4PlacedThem, by lot, R-502). A world that holds a barrow already is given none, and one with
// no Undead realm draws no die.
import { THE_BARROWS } from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { doTheBarrowsLieWithARealmOf } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { getNeighborsP } from './map-helpers.ts';
import {
  theCellsDealtByTheDice,
  theCellsPickedFarthestFirst,
} from './the-cells-picked-farthest-first-none-beside-another-of-its-kind.ts';

/** A site as the placing reads and writes it. */
export interface ASiteAsTheBarrowsAreLaid {
  readonly name: string;
  readonly barrow?: boolean | undefined;
  readonly monster: unknown;
  readonly discovered: boolean;
  readonly cleared: boolean;
  readonly treasure: number;
  readonly discoveredBy?: number[] | undefined;
}

/** A province as the placing reads it. */
export interface AProvinceAsTheBarrowsAreLaidIn {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly terrain: string;
  readonly name?: string | null | undefined;
  readonly owner: number | null;
  readonly features: ASiteAsTheBarrowsAreLaid[];
}

/** A world as the placing reads it: its map and its provinces. */
export interface AWorldAsTheBarrowsAreLaidIn {
  readonly cols: number;
  readonly rows: number;
  readonly provinces: readonly (AProvinceAsTheBarrowsAreLaidIn | null | undefined)[];
}

/** A realm as the placing reads it: its creed and its capital. */
export interface ARealmAsTheBarrowsRead {
  readonly alignment: string;
  readonly homeProvinceId: number;
}

const isABarrow = (f: ASiteAsTheBarrowsAreLaid | null | undefined): boolean => !!f?.barrow;

/** The land provinces `theNearest` to `theFarthest` hexes from `home`, in the order they are reached. */
function theLandNear(
  world: AWorldAsTheBarrowsAreLaidIn,
  home: AProvinceAsTheBarrowsAreLaidIn,
): AProvinceAsTheBarrowsAreLaidIn[] {
  const { theNearest, theFarthest } = THE_BARROWS.theHexesFromTheUndeadCapital;
  const reached = new Map<number, number>([[home.id, 0]]);
  const theOrder: AProvinceAsTheBarrowsAreLaidIn[] = [];
  let ring: AProvinceAsTheBarrowsAreLaidIn[] = [home];
  for (let hexes = 1; hexes <= theFarthest; hexes++) {
    const next: AProvinceAsTheBarrowsAreLaidIn[] = [];
    for (const p of ring)
      for (const q of getNeighborsP(p, world.cols, world.rows, world.provinces)) {
        if (reached.has(q.id)) continue;
        reached.set(q.id, hexes);
        next.push(q);
        if (hexes >= theNearest && q.terrain !== 'sea') theOrder.push(q);
      }
    ring = next;
  }
  return theOrder;
}

/** Places a new world's barrows, in place, drawing from `dice`; returns how many it placed. */
export function theBarrowsPlaced(
  world: AWorldAsTheBarrowsAreLaidIn,
  realms: readonly (ARealmAsTheBarrowsRead | null | undefined)[],
  dice: () => number,
): number {
  const theUndead = realms.filter((r): r is ARealmAsTheBarrowsRead => !!r && doTheBarrowsLieWithARealmOf(r.alignment));
  if (theUndead.length === 0) return 0;
  const { cols, rows, provinces } = world;
  const theLand = provinces.filter((p): p is AProvinceAsTheBarrowsAreLaidIn => !!p && p.terrain !== 'sea');
  if (theLand.some((p) => p.features.some(isABarrow))) return 0;
  const theCapitals = new Set(realms.map((r) => r?.homeProvinceId));
  const theNames = THE_BARROWS.theirNames;
  const pick = <T>(list: readonly T[]): T | undefined => list[Math.floor(dice() * list.length)];
  const holdsABarrow = (p: AProvinceAsTheBarrowsAreLaidIn | null | undefined): boolean => !!p?.features.some(isABarrow);
  const neighboursOf = (id: number): number[] => {
    const p = provinces[id];
    return p ? getNeighborsP(p, cols, rows, provinces).map((q) => q.id) : [];
  };
  const besideABarrow = (id: number): boolean => neighboursOf(id).some((n) => holdsABarrow(provinces[n]));
  const placed: number[] = [];
  // the barrow near an Undead capital is known to its realm from the start (R-532): `knownTo`, its seat
  const lay = (p: AProvinceAsTheBarrowsAreLaidIn, knownTo: number | null = null): void => {
    p.features.push({
      name: pick(theNames) ?? theNames[0],
      barrow: true,
      monster: null,
      discovered: knownTo != null,
      cleared: false,
      treasure: 0,
      discoveredBy: knownTo != null ? [knownTo] : [],
    });
    placed.push(p.id);
  };
  const isFree = (p: AProvinceAsTheBarrowsAreLaidIn): boolean => !theCapitals.has(p.id) && !holdsABarrow(p);
  // the barrow near each Undead capital first (R-334): one no realm holds, if there is one
  for (const realm of theUndead) {
    const home = provinces[realm.homeProvinceId];
    if (!home) continue;
    const near = theLandNear(world, home).filter(isFree);
    const unheld = near.filter((p) => p.owner == null);
    const p = pick(unheld.length > 0 ? unheld : near);
    if (p) lay(p, realms.indexOf(realm));
  }
  // the rest, each the land farthest from every barrow so far, never beside one, until the share of the land holds one
  // or none may take one (R-502)
  const theCount = Math.round(theLand.length * THE_BARROWS.theShareOfTheLandProvinces);
  theCellsPickedFarthestFirst({
    cellCount: provinces.length,
    neighboursOf,
    candidates: theCellsDealtByTheDice(
      theLand.filter(isFree).map((p) => p.id),
      dice,
    ),
    alreadyPlaced: [...placed],
    wanted: theCount - placed.length,
    mayTake: (id) => !holdsABarrow(provinces[id]) && !besideABarrow(id),
    onPick: (id) => {
      const p = provinces[id];
      if (p) lay(p);
    },
  });
  return placed.length;
}

/** The barrows as the save's upgrade to version 4 placed them in a running world (R-331), kept as they were the day
 *  it went live, so an older save still gains exactly the barrows it gained then (R-502): the one near each Undead
 *  capital, then the rest by lot among the land that is no capital, until the share holds one. In place, drawing from
 *  `dice`; returns how many it placed. A new world's are placed by theBarrowsPlaced.
 *  It still reads THE_BARROWS (the share, the hexes, the names): a change to that row changes what an old save gains,
 *  which the version-4 test of the barrows (its pinned list) catches. */
export function theBarrowsPlacedAsVersion4PlacedThem(
  world: AWorldAsTheBarrowsAreLaidIn,
  realms: readonly (ARealmAsTheBarrowsRead | null | undefined)[],
  dice: () => number,
): number {
  const theUndead = realms.filter((r): r is ARealmAsTheBarrowsRead => !!r && doTheBarrowsLieWithARealmOf(r.alignment));
  if (theUndead.length === 0) return 0;
  const theLand = world.provinces.filter((p): p is AProvinceAsTheBarrowsAreLaidIn => !!p && p.terrain !== 'sea');
  if (theLand.some((p) => p.features.some(isABarrow))) return 0;
  const theCapitals = new Set(realms.map((r) => r?.homeProvinceId));
  const theNames = THE_BARROWS.theirNames;
  const pick = <T>(list: readonly T[]): T | undefined => list[Math.floor(dice() * list.length)];
  let placed = 0;
  const lay = (p: AProvinceAsTheBarrowsAreLaidIn): void => {
    p.features.push({
      name: pick(theNames) ?? theNames[0],
      barrow: true,
      monster: null,
      discovered: false,
      cleared: false,
      treasure: 0,
      discoveredBy: [],
    });
    placed++;
  };
  const isFree = (p: AProvinceAsTheBarrowsAreLaidIn): boolean => !theCapitals.has(p.id) && !p.features.some(isABarrow);
  // the barrow near each Undead capital: one no realm holds, if there is one
  for (const realm of theUndead) {
    const home = world.provinces[realm.homeProvinceId];
    if (!home) continue;
    const near = theLandNear(world, home).filter(isFree);
    const unheld = near.filter((p) => p.owner == null);
    const p = pick(unheld.length > 0 ? unheld : near);
    if (p) lay(p);
  }
  // the rest, by lot, until the share of the land holds one
  const theRest = theLand.filter(isFree);
  const theCount = Math.round(theLand.length * THE_BARROWS.theShareOfTheLandProvinces);
  while (placed < theCount && theRest.length > 0) {
    const [p] = theRest.splice(Math.floor(dice() * theRest.length), 1);
    if (p) lay(p);
  }
  return placed;
}

/** The seed a running world's barrows are drawn from: its map's size and its provinces' names, in the world's order,
 *  so a save's every copy draws the same (FNV-1a, 32 bits). */
export function theSeedOfAWorldsBarrows(world: AWorldAsTheBarrowsAreLaidIn): number {
  let h = 0x811c9dc5;
  const take = (s: string): void => {
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  };
  take(`${String(world.cols)}x${String(world.rows)}`);
  for (const p of world.provinces) take(`|${p?.name ?? ''}`);
  return h >>> 0;
}
