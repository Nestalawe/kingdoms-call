// The stranding's shortfall mirrors the sea lift (KD-186): seaLiftShortfall is above 0 exactly when the column can't
// put to sea (getSeaCapability says 'land'), and while it is above 0 the column holds a land unit whose putting ashore
// lowers it. pickStrandedUnits rests on both: it stops only when the shortfall is 0, and each turn of its loop finds
// a unit to put ashore, so it needs no fallback pick, no stop for a column with no land unit left, and the shortfall
// needs no floor.
//
// Every column of up to five units is tried, of nine kinds of unit: light foot (half a berth, a flyer can lift it),
// a company no table holds (a whole berth, a flyer can lift it), cavalry and a walking monster (a whole berth, a hull
// or nothing), a winged rider (lifts one), a dragon (flies, lifts none), a galleon (one berth), the Great Turtles (two)
// and the Sea Giants (swim, carry nothing); each under no leader and under a leader of Naval 8 (his hulls carry
// double). 2,002 columns, twice.
//
// Level 1 (unit): the three functions called on hand-made columns; no turn is played and no die is drawn. Not lower:
// the shortfall is a computed value. The shortfall's own figures (a half-berth short as 1000, the units beyond the
// flyers) are worked out by hand in
// tests/unit/a-hosts-strength-the-best-commander-and-the-sea-lift-read-their-rows-where-no-game-reaches.test.ts.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { getSeaCapability } from '../../src/engine/units/movement-pools.ts';
import { pickStrandedUnits, seaLiftShortfall } from '../../src/engine/units/sea-lift-stranding-and-retreats.ts';
import {
  AERIAL_TYPES,
  SEA_TYPES,
} from '../../src/engine/rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';

interface Unit {
  readonly type: string;
  readonly quality: string;
  readonly race: string;
  readonly unitName: string;
}
const KINDS = [
  'Shieldwall Levies',
  'a company no table holds',
  'Free Lances',
  'Cave Trolls',
  'Eagle Riders',
  'Elder Dragons',
  'Galleon Fleet',
  'Great Turtles',
  'Sea Giants',
] as const;
const MOST_UNITS = 5;
const LEADERS = [null, { skills: { naval: 8 } }] as const;

/** Every column of up to `MOST_UNITS` units of `KINDS`, whatever their order (a column of none among them). */
function everyColumn(): Unit[][] {
  const columns: Unit[][] = [];
  const add = (from: number, column: readonly Unit[]): void => {
    columns.push([...column]);
    if (column.length === MOST_UNITS) return;
    KINDS.forEach((type, k) => {
      if (k >= from)
        add(k, [...column, { type, quality: 'Average', race: '', unitName: `${type} ${String(column.length + 1)}` }]);
    });
  };
  add(0, []);
  return columns;
}
const isALandUnit = (a: { readonly type: string }): boolean => !AERIAL_TYPES.has(a.type) && !SEA_TYPES.has(a.type);
const named = (column: readonly { readonly type: string }[]): string =>
  column.map((a) => a.type).join(', ') || 'no unit';

test('the nine kinds are the kinds the lift tells apart, and every column of up to five is tried', () => {
  expect(KINDS.filter((type) => isALandUnit({ type }))).toEqual([
    'Shieldwall Levies',
    'a company no table holds',
    'Free Lances',
    'Cave Trolls',
  ]);
  expect(everyColumn()).toHaveLength(2002);
});

test("the shortfall is above 0 exactly when the column can't put to sea", () => {
  const wrong: string[] = [];
  for (const leader of LEADERS)
    for (const column of everyColumn()) {
      const shortfall = seaLiftShortfall(column, leader);
      const cannotPutToSea = getSeaCapability(column, leader) === 'land';
      if (shortfall < 0 || shortfall > 0 !== cannotPutToSea)
        wrong.push(`${named(column)}${leader ? ' (Naval 8)' : ''}: ${String(shortfall)}`);
    }
  expect(wrong).toEqual([]);
});

test('a column that falls short holds a land unit, and one of them put ashore lowers the shortfall', () => {
  const wrong: string[] = [];
  let fallingShort = 0;
  for (const leader of LEADERS)
    for (const column of everyColumn()) {
      const shortfall = seaLiftShortfall(column, leader);
      if (shortfall === 0) continue;
      fallingShort++;
      const without = column.filter(isALandUnit).map((a) =>
        seaLiftShortfall(
          column.filter((x) => x !== a),
          leader,
        ),
      );
      if (!without.some((s) => s < shortfall))
        wrong.push(
          `${named(column)}${leader ? ' (Naval 8)' : ''}: ${String(shortfall)}, then ${without.join(', ') || 'no land unit'}`,
        );
    }
  expect(wrong).toEqual([]);
  expect(fallingShort).toBeGreaterThan(1000);
});

test('the units put ashore are land units, and what is left can put to sea', () => {
  const wrong: string[] = [];
  for (const leader of LEADERS)
    for (const column of everyColumn()) {
      const ashore = pickStrandedUnits(column, leader);
      const aboard = column.filter((a) => !ashore.some((b) => b === a));
      const fits = seaLiftShortfall(aboard, leader) === 0 && getSeaCapability(aboard, leader) !== 'land';
      const none = seaLiftShortfall(column, leader) === 0;
      if (!ashore.every(isALandUnit) || !fits || (none && ashore.length > 0) || (!none && ashore.length === 0))
        wrong.push(`${named(column)}${leader ? ' (Naval 8)' : ''}: ashore ${named(ashore)}`);
    }
  expect(wrong).toEqual([]);
});
