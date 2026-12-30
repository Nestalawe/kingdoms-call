// R-531: a realm sees the Terror on the provinces it holds: how many stacks, the share its defenders lose, and whose
// Terror it is, by name and colour, once it has met that realm. Only the realm whose Terror it is sees the turn at whose
// start each stack fades (R-572): no other realm's view or report holds it. A realm sees none on a
// province it does not hold (an Evil realm sees more: R-551), and no other realm sees the
// Terror on its provinces. What may be seen (playerView), and the report's reading of it (buildTurnReport): its map's
// records and its own provinces' list.
//
// Level 1 (unit): playerView and buildTurnReport called on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, the Terror stamped by the test. Not lower: who may
// see a province's Terror is worked out from the world, its holders and who has met whom.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  [key: string]: unknown;
}
interface World {
  turn: number;
  players: { name: string; color: string; homeProvinceId: number; _encountered?: number[] }[];
  world: { provinces: Province[] };
}
interface Reading {
  pct: number;
  stacks: number;
  byYou: boolean;
  itsRealmsName: string | null;
  itsRealmsColour: string | null;
  theTurnsAtWhoseStartItsStacksFade?: number[];
}
interface Report {
  worldMeta?: { provinces?: ({ id: number; terror?: Reading } | null)[] };
  ownedProvinces?: { id: number; terror?: Reading }[];
}

async function theStagedWorld() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { S } = sc.world({ realms: 3, alignments: ['Evil', 'Good', 'Neutral'] });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const theGoodRealmsHome = P[G.players[1]?.homeProvinceId ?? -1];
  const theNeutralRealmsHome = P[G.players[2]?.homeProvinceId ?? -1];
  if (!theGoodRealmsHome || !theNeutralRealmsHome) throw new Error('could not stage: no capitals');
  // Two stacks of the Evil realm's Terror on the Good realm's home, the older laid a turn before the newer; one on the
  // Neutral realm's home. No realm has met another.
  for (const pl of G.players) pl._encountered = [];
  Object.assign(theGoodRealmsHome, {
    _terrorStacks: 2,
    _terrorTurn: G.turn,
    _terrorisedBy: 0,
    _terrorPct: 0.1,
    _terrorLaidOnTurns: [G.turn - 1, G.turn],
  });
  Object.assign(theNeutralRealmsHome, { _terrorStacks: 1, _terrorTurn: G.turn, _terrorisedBy: 0, _terrorPct: 0.1 });
  const viewOf = (realm: number) => playerView(S as never, realm);
  const reportOf = (realm: number) => buildTurnReport(viewOf(realm)) as Report;
  return { G, theGoodRealmsHome, theNeutralRealmsHome, viewOf, reportOf };
}

test('the holder may see its province’s Terror, without the seat of a realm it has not met; no other realm but an Evil one may (R-531)', async () => {
  const { G, theGoodRealmsHome, theNeutralRealmsHome, viewOf } = await theStagedWorld();
  const theTerror = (realm: number, id: number) => viewOf(realm).provinces[id]?.terror;
  expect(theTerror(1, theGoodRealmsHome.id), 'the Good realm, of its own home').toEqual({
    _terrorStacks: 2,
    _terrorPct: 0.1,
    itsRealmsName: null,
    itsRealmsColour: null,
  });
  expect(theTerror(1, theNeutralRealmsHome.id), 'the Good realm, of a province it does not hold').toBeUndefined();
  expect(theTerror(2, theGoodRealmsHome.id), 'the Neutral realm, of the Good realm’s home').toBeUndefined();
  expect(theTerror(0, theGoodRealmsHome.id), 'the Evil realm, of its own Terror, however far').toMatchObject({
    _terrorStacks: 2,
    _terrorisedBy: 0,
    _terrorLaidOnTurns: [G.turn - 1, G.turn],
  });
  const theEvilRealmsHome = G.world.provinces[G.players[0]?.homeProvinceId ?? -1];
  expect('terror' in (viewOf(1).provinces[theGoodRealmsHome.id] ?? {}), 'the part is in the holder’s view').toBe(true);
  expect(theEvilRealmsHome && 'terror' in (viewOf(1).provinces[theEvilRealmsHome.id] ?? {})).toBe(false);
  // once it has met the Terror's realm, the holder is given its name and colour
  const theGoodRealm = G.players[1];
  if (theGoodRealm) theGoodRealm._encountered = [0];
  expect(theTerror(1, theGoodRealmsHome.id)).toMatchObject({
    itsRealmsName: G.players[0]?.name,
    itsRealmsColour: G.players[0]?.color,
  });
  expect(theTerror(1, theGoodRealmsHome.id)).not.toHaveProperty('_terrorisedBy');
});

test('the holder’s report reads it on its map and in its provinces’ list, without the turn each stack fades, which its own realm alone reads (R-531, R-572)', async () => {
  const { G, theGoodRealmsHome, theNeutralRealmsHome, reportOf } = await theStagedWorld();
  const theReading: Reading = {
    pct: 20,
    stacks: 2,
    byYou: false,
    itsRealmsName: null,
    itsRealmsColour: null,
  };
  const good = reportOf(1);
  expect(good.ownedProvinces?.find((p) => p.id === theGoodRealmsHome.id)?.terror).toEqual(theReading);
  expect(good.worldMeta?.provinces?.find((r) => r?.id === theGoodRealmsHome.id)?.terror).toEqual(theReading);
  expect(
    good.worldMeta?.provinces?.find((r) => r?.id === theNeutralRealmsHome.id)?.terror,
    'none on a province it does not hold',
  ).toBeUndefined();
  expect(
    reportOf(2).ownedProvinces?.find((p) => p.id === theNeutralRealmsHome.id)?.terror,
    'the Neutral realm, of its own home',
  ).toEqual({
    pct: 10,
    stacks: 1,
    byYou: false,
    itsRealmsName: null,
    itsRealmsColour: null,
  });
  expect(
    (reportOf(2).worldMeta?.provinces ?? []).filter((r) => r?.terror).map((r) => r?.id),
    'the Neutral realm’s map reads the Terror on its own home alone',
  ).toEqual([theNeutralRealmsHome.id]);
  const theGoodRealm = G.players[1];
  if (theGoodRealm) theGoodRealm._encountered = [0];
  expect(reportOf(1).ownedProvinces?.find((p) => p.id === theGoodRealmsHome.id)?.terror).toEqual({
    ...theReading,
    itsRealmsName: G.players[0]?.name,
    itsRealmsColour: G.players[0]?.color,
  });
  // the Evil realm's reading of its own Terror carries the turns, and its own name
  expect(reportOf(0).worldMeta?.provinces?.find((r) => r?.id === theGoodRealmsHome.id)?.terror).toEqual({
    ...theReading,
    byYou: true,
    itsRealmsName: G.players[0]?.name,
    itsRealmsColour: G.players[0]?.color,
    theTurnsAtWhoseStartItsStacksFade: [G.turn + 2, G.turn + 3],
  });
  // a save from before each stack kept its turn: every stack fades together
  expect(
    reportOf(0).worldMeta?.provinces?.find((r) => r?.id === theNeutralRealmsHome.id)?.terror
      ?.theTurnsAtWhoseStartItsStacksFade,
  ).toEqual([G.turn + 3]);
});
