// What a realm's report says of a province held by defenders with no commander (a sea's, the wild's, a fallen
// guard's: R-521). The rule of sight stays as built (R-477): a realm sees heroes leading hosts across its border,
// never the units garrisoned in a province. So:
// - next to its land, never visited: the report's map gives nothing of the defenders, no hero and no fact;
// - once the realm has visited the province (its report already counts the defenders there): the map province
//   carries `defendersWithNoCommander`, which the order form's march forecast reads to go round them, as the turn's
//   route does (tests/unit/routes-and-distances.test.ts, tests/unit/the-order-forms-forecasts-on-the-orders-handed-them.test.ts);
// - with the last defender gone the fact goes; a people's province with its chieftain never carries it.
//
// Level 1 (unit): playerView and buildTurnReport called on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED. Not lower: what a realm sees is computed from the
// whole world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Character {
  id: number;
  player: number | null;
  alive: boolean;
  location: number;
  _isNeutralGuard?: boolean;
}
interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  race: string | null;
  characters: number[];
  visitedBy: number[];
  neutralDefenders: unknown[];
  _leaderlessDefenders?: boolean;
}
interface World {
  players: { homeProvinceId: number }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface OnTheMap {
  id: number;
  tier?: string;
  defendersWithNoCommander?: boolean;
  characters?: unknown[];
}
interface Report {
  worldMeta?: { provinces?: (OnTheMap | null)[] };
}

test('a province held by defenders with no commander: nothing of them from the border, the fact once visited', async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const onTheMap = (id: number) =>
    (buildTurnReport(playerView(S as never, 0, null as never)) as unknown as Report).worldMeta?.provinces?.find(
      (r) => r?.id === id,
    );
  const home0 = P[G.players[0]?.homeProvinceId ?? -1];
  if (!home0) throw new Error("could not stage: realm 0's capital");
  const beside = (getNeighborsP(home0 as never, G.world.cols, G.world.rows, P as never) as unknown as Province[]).find(
    (p) => p.terrain !== 'sea' && p.owner === null,
  );
  if (!beside) throw new Error("could not stage: unclaimed land next to realm 0's capital");
  // the province is held by its defenders with no commander: its chieftain, if it was made with one, is gone
  const itsChieftain = G.characters.find((c) => c.player === null && c._isNeutralGuard && c.location === beside.id);
  if (itsChieftain) {
    itsChieftain.alive = false;
    itsChieftain._isNeutralGuard = false;
    beside.characters = beside.characters.filter((id) => id !== itsChieftain.id);
  }
  beside.neutralDefenders = [
    { type: 'Shieldwall Levies', quality: 'Average' },
    { type: 'Shieldwall Levies', quality: 'Average' },
  ];
  beside._leaderlessDefenders = true;
  beside.visitedBy = beside.visitedBy.filter((realm) => realm !== 0);

  const fromTheBorder = onTheMap(beside.id);
  expect(
    {
      tier: fromTheBorder?.tier,
      fact: fromTheBorder?.defendersWithNoCommander,
      heroes: fromTheBorder?.characters ?? [],
    },
    'next to its land and never visited: no hero, and no fact of the defenders',
  ).toEqual({ tier: 'border', fact: undefined, heroes: [] });

  beside.visitedBy.push(0);
  expect(onTheMap(beside.id)?.defendersWithNoCommander, 'once visited, the map province carries the fact').toBe(true);

  beside.neutralDefenders = [];
  expect(onTheMap(beside.id)?.defendersWithNoCommander, 'with no defender left, the fact is gone').toBeUndefined();

  // a people's province its chieftain leads, visited: the chieftain is what the realm knows, not this fact
  const led = P.find(
    (p) =>
      p.owner === null &&
      p.neutralDefenders.length > 0 &&
      G.characters.some((c) => c.alive && c.player === null && c._isNeutralGuard && c.location === p.id),
  );
  if (!led) throw new Error("could not stage: a people's province with its chieftain");
  if (!led.visitedBy.includes(0)) led.visitedBy.push(0);
  expect(led._leaderlessDefenders, 'a province with its chieftain is not marked').not.toBe(true);
  expect(onTheMap(led.id)?.defendersWithNoCommander, "a chieftain's province never carries it").toBeUndefined();
});
