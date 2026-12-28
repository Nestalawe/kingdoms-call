// Illusory Terrain works on the caster's enemies, never on its allies (R-557): a host of the caster's realm or of a
// realm allied with it fights on the illusory ground undisoriented, in a battle against a province's garrison and
// between two hosts, on either side; every other realm's host, at war with the caster or not, is disoriented as ever.
// And a hero of a realm allied with the caster who enters does not end the spell; any other realm's hero does.
// Level 1 (unit): each battle, and the Move order's own function, called directly on a world the engine makes; no turn
// is played. Not lower: the realm is weighed inside each battle and inside the march.
import { describe, expect, test } from 'vitest';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  attackFrom,
  aWorld,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
} from '../lib/a-battle-called-directly.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
const theMoveOrder = await import('../../src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts');
const resolveMoveOrder = theMoveOrder.resolveMoveOrder as unknown as Fn;
const thePools = await import('../../src/engine/units/movement-pools.ts');
const setMovePool = thePools.setMovePool as unknown as Fn;

/** The caster of the illusion each test stages: realm 2, a third realm in the battles between realms 0 and 1. */
const THE_CASTER = 2;

/** How the realm that fights or marches (realm 0) stands to the caster, and whether the spell works on it. */
const EACH_STANDING = [
  ['allied', false],
  ['neutral', true],
  ['enemy', true],
] as const;

/** Realm 0's hero attacks a field of realm 1 under realm 2's illusion: which sides' companies carry the spell's
 *  multiplier in the battle's lines, and whether a side's forces are said to be confused. */
function aBattle(battle: 'between two hosts' | 'against the garrison', relations: Record<string, string>) {
  const G = aWorld(Number(process.env['KC_SEED']) >>> 0 || 1);
  G.relations = { '0-1': 'enemy', ...relations };
  const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
  own(G, field, 1);
  Object.assign(field, { _illusoryTerrain: { caster: THE_CASTER, fake: 'desert', appliedTurn: G.turn } });
  const theKing = (realm: number) =>
    must(
      G.characters.find((c) => c.alive && c.player === realm && c.isKing),
      `a king of realm ${String(realm)}`,
    );
  const attacker = theKing(0);
  const defender = theKing(1);
  for (const c of [attacker, defender]) Object.assign(c, { items: [], skills: {}, encounterPlan: MELEE_AND_NO_DUEL() });
  attacker.armies = companies('Shieldwall Levies', 4, 'Average');
  attackFrom(G, attacker, from, field);
  const theDefenders = companies('Shieldwall Levies', 4, 'Average');
  let narrative: readonly NarrativeLine[];
  if (battle === 'between two hosts') {
    defender.armies = theDefenders;
    place(G, defender, field);
    narrative = aBattleBetweenHeroes(theTurnsContext(G, 1), attacker, defender, field).narrative;
  } else {
    field.garrisonArmies = theDefenders;
    field.neutralDefenders = field.garrisonArmies;
    narrative = aBattleAgainstTheProvince(theTurnsContext(G, 1), attacker, field, null).narrative;
  }
  return narrative.filter((l) => JSON.stringify(l).includes("the illusory ground of the province confuses a side's"))
    .length;
}

describe('a host on illusory ground (R-557)', () => {
  test.each(EACH_STANDING)('against a garrison, an attacker %s to the caster: disoriented %s', (stands, works) => {
    expect(aBattle('against the garrison', { '0-2': stands })).toBe(works ? 1 : 0);
  });

  test.each([
    ['allied', 'allied', 0],
    ['allied', 'neutral', 1],
    ['neutral', 'allied', 1],
    ['neutral', 'enemy', 2],
  ] as const)(
    'between two hosts, the attacker %s and the defender %s to the caster: %i sides disoriented',
    (theAttacker, theDefender, sides) => {
      expect(aBattle('between two hosts', { '0-2': theAttacker, '1-2': theDefender })).toBe(sides);
    },
  );
});

describe('a hero who marches into illusory ground (R-557)', () => {
  test.each([...EACH_STANDING, ['of the same realm', false] as const])(
    'a hero %s to the caster: ends the spell %s',
    (stands, ends) => {
      const b = board(engine, world, 0);
      const caster = stands === 'of the same realm' ? 0 : THE_CASTER;
      if (stands !== 'of the same realm') b.G.relations['0-2'] = stands;
      const to = must(b.ring1[0], 'a neighbour of the middle');
      b.own(to, 0);
      Object.assign(to, { _illusoryTerrain: { caster, fake: 'desert', appliedTurn: b.G.turn } });
      const rider = hero(b, { player: 0, at: b.X, troops: 0 });
      setMovePool(b.tc, rider);
      b.tc._currentPhase = 0;
      resolveMoveOrder(b.tc, rider, 0, false, String(to.id), b.X, b.G.players[0]);
      expect(rider.location, 'he arrives').toBe(to.id);
      const theSpell = to['_illusoryTerrain'] as { _enteredByEnemy?: boolean } | undefined;
      expect(Boolean(theSpell?._enteredByEnemy)).toBe(ends);
    },
  );
});
