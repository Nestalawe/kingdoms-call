// The map a realm remembers keeps the land of a province as an Illusory Terrain made it look to that realm (R-141): a
// realm the spell fools remembers the false land it saw. Remembered as it is: by the caster's realm and its allies
// (R-555), by a realm that holds the province (R-450), and by a realm whose hero marched in under the spell, from that
// phase on, though he has left and the spell stands until the turn's end; another realm it fools still remembers the
// false land then.
//
// Level 1 (unit): the phase's bookkeeping (updateProvinceMemory), called as the turn calls it at a phase's end, on the
// middle of a world the engine makes, the province under the spell beside the realm's hero; the hero who enters does it
// by the Move order's own function. Not lower: what a realm observes is worked out from the whole world. The land each
// realm remembers is no dice's.
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Province,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const theMoveOrder = await import('../../src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts');
const resolveMoveOrder = theMoveOrder.resolveMoveOrder as unknown as Fn;
const thePools = await import('../../src/engine/units/movement-pools.ts');
const setMovePool = thePools.setMovePool as unknown as Fn;
const theBookkeeping = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
const updateProvinceMemory = theBookkeeping.updateProvinceMemory as unknown as Fn;

/** Wendmeadow, a plain beside realm 0's scout and realm 1's, looks like a desert by realm 2's spell (or the caster's
 *  given); no two realms are allied or at war but as a case says. */
function stage(caster = 2) {
  const b = board(engine, world, 0);
  b.G.relations = {};
  const wendmeadow = must(b.ring1[0], 'a neighbour of the middle');
  Object.assign(wendmeadow, {
    terrain: 'plain',
    _illusoryTerrain: { caster, fake: 'desert', appliedTurn: b.G.turn },
  });
  const scout = hero(b, { player: 0, at: b.X, troops: 0 });
  hero(b, { player: 1, at: b.X, troops: 0 });
  return { b, wendmeadow, scout };
}
/** The land realm `pi` remembers in `p` once phase `ph` has ended. */
function theLandRemembered(b: Board, pi: number, p: Province, ph = 0) {
  updateProvinceMemory(b.tc, ph);
  const memory = b.G.players[pi]?.['_provMemory'] as Record<string, { terrain: string }> | undefined;
  return memory?.[p.id]?.terrain;
}

describe('the land a realm remembers under an Illusory Terrain (R-141)', () => {
  test.each([
    ['a realm at peace with the caster remembers the false land', 2, {}, false, 'desert'],
    ['a realm at war with the caster remembers the false land', 2, { '0-2': 'enemy' }, false, 'desert'],
    ['an ally of the caster remembers the true land (R-555)', 2, { '0-2': 'allied' }, false, 'plain'],
    ["the caster's realm remembers the true land", 0, {}, false, 'plain'],
    ['a realm that holds the province remembers the true land (R-450)', 2, {}, true, 'plain'],
  ] as const)('%s', (_, caster, relations, holds, land) => {
    const { b, wendmeadow } = stage(caster);
    b.G.relations = { ...relations };
    if (holds) b.own(wendmeadow, 0);
    expect(theLandRemembered(b, 0, wendmeadow)).toBe(land);
  });

  test('a realm whose hero marched in remembers the true land, though he has left; the realm beside it, the false', () => {
    const { b, wendmeadow, scout } = stage();
    setMovePool(b.tc, scout);
    b.tc._currentPhase = 0;
    resolveMoveOrder(b.tc, scout, 0, false, String(wendmeadow.id), b.X, b.G.players[0]);
    expect(scout.location, 'he marches in').toBe(wendmeadow.id);
    const asHeStandsThere = [0, 1].map((pi) => theLandRemembered(b, pi, wendmeadow));
    scout.location = b.X.id;
    const onceHeHasLeft = [0, 1].map((pi) => theLandRemembered(b, pi, wendmeadow, 1));
    expect([asHeStandsThere, onceHeHasLeft]).toEqual([
      ['plain', 'desert'],
      ['plain', 'desert'],
    ]);
  });
});
