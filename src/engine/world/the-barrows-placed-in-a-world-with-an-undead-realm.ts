// ── THE BARROWS, PLACED IN A WORLD WITH AN UNDEAD REALM (B-09h item 1, R-331 to R-334) ────
// A barrow is a site with no guardian (as a Pagan ritual site): hidden until a realm finds it by exploring (its
// province's holder always knows it), never cleared, never searched. Placed only when an Undead realm plays (R-332):
// first, for each Undead realm, one a land province one or two hexes from its capital, never a capital, one no realm
// holds if there is one (R-334); then others by lot among the rest of the land, never in any capital (R-500), until a
// fifth of the land provinces hold one (the row's share, rounded). The world's making places them once it is named
// (S17, on the turn's dice); a running world is given them once by its save's upgrade to version 4, on a stream seeded
// by the world itself (theSeedOfAWorldsBarrows), so two copies of one save gain the same barrows (R-331). A world that
// holds a barrow already is given none, and one with no Undead realm draws no die.
import { THE_BARROWS } from '../../content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { doTheBarrowsLieWithARealmOf } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { getNeighborsP } from './map-helpers.ts';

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

/** Places the world's barrows, in place, drawing from `dice`; returns how many it placed. */
export function theBarrowsPlaced(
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
