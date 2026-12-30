// R-102, R-551: an Evil realm sees how much Terror grips a province, on its map and under each province of its turn
// report: its own Terror wherever it lies, another Evil realm's only on a province it sees now. What its turn data says (buildTurnReport, src/views/turn-report.ts, on what
// the realm may see: playerView): every such province of the map carries {pct, stacks, byYou} and the colour of a met realm; its own
// provinces in the report's list carry it too; a province it has visited but does not hold gets an intel line; a
// province with no Terror carries none; and another crown's report carries no Terror beyond its own provinces (R-531). The figure is the stacks
// (at most three) times the stack's share: −10% a stack, or more where Reign of Terror set it. The portal's note is
// unit/the-player-portals-terror-note-reads-the-terror-and-its-stacks.test.ts, and where the portal writes it
// static/the-player-portals-map-popup-and-provinces-list-write-the-terror-note.test.ts.
//
// Level 1 (unit): buildTurnReport called on what each realm may see of a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, an Evil realm and a Good one, the Terror stamped on
// three provinces by the test. Not lower: the readings are computed from the world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  owner: number | null;
  visitedBy?: number[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  players: { homeProvinceId: number; color: string; _encountered?: number[] }[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface Terror {
  pct: number;
  stacks: number;
  byYou: boolean;
  itsRealmsColour: string | null;
  theTurnsAtWhoseStartItsStacksFade?: number[];
}
interface Report {
  worldMeta?: { provinces?: ({ id: number; terror?: Terror } | null)[] };
  ownedProvinces?: { id: number; terror?: Terror }[];
  intel?: unknown[];
}

test("an Evil realm's map, its provinces and its intel read the Terror; a Good realm's reads none beyond its own land", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2, alignments: ['Evil', 'Good'] });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const mine = P[G.players[0]?.homeProvinceId ?? -1];
  if (!mine) throw new Error('could not stage: no capital');
  const nbrs = getNeighborsP(mine, G.world.cols, G.world.rows, P).filter((p) => p.terrain !== 'sea' && p.owner == null);
  const [near, quiet] = nbrs;
  const far =
    P.find((p) => p.terrain !== 'sea' && p.owner != null && p.owner !== 0) ??
    P.find((p) => p.id !== mine.id && p.id !== near?.id && p.terrain !== 'sea');
  if (!near || !quiet || !far) throw new Error('could not stage: two free land neighbours and a province far away');
  // Two stacks of the Evil realm's own Terror next door (a province it has visited), five of it on its own home (a
  // save may hold more than three), and one stack at Reign of Terror's −25% far away.
  const stamp = (p: Province, n: number, by: number, pct?: number) => {
    p['_terrorStacks'] = n;
    p['_terrorTurn'] = G.turn;
    p['_terrorisedBy'] = by;
    if (pct != null) p['_terrorPct'] = pct;
  };
  stamp(near, 2, 0);
  stamp(mine, 5, 0);
  stamp(far, 1, 0, 0.25);
  near.visitedBy = [...(near.visitedBy ?? []), 0];
  const rep = buildTurnReport(playerView(S as never, 0)) as Report;
  const good = buildTurnReport(playerView(S as never, 1)) as Report;
  const wm = (id: number) => rep.worldMeta?.provinces?.find((r) => r?.id === id);
  expect(wm(near.id)?.terror, `the map's record of ${near.name} carries Terror 20%, 2 stacks`).toMatchObject({
    pct: 20,
    stacks: 2,
  });
  expect(wm(mine.id)?.terror, 'a save holding five stacks reads as three, 30%').toMatchObject({ pct: 30, stacks: 3 });
  expect(wm(far.id)?.terror?.pct, "one stack at Reign of Terror's share reads 25%").toBe(25);
  expect(wm(near.id)?.terror?.byYou, "…and says it is the realm's own Terror").toBe(true);
  expect(wm(quiet.id), 'a province with no Terror is on the map').toBeDefined();
  expect(wm(quiet.id)?.terror, '…and carries none').toBeUndefined();
  const own = (rep.ownedProvinces ?? []).find((p) => p.id === mine.id);
  expect(own?.terror?.pct, "the realm's own province in the report's list carries its Terror").toBe(30);
  expect(
    (rep.intel ?? []).some((l) => typeof l === 'string' && l.includes(near.name) && l.includes('Terror 20%')),
    `a visited province it does not hold gets an intel line (${(rep.intel ?? []).filter((l) => typeof l === 'string' && l.includes('Terror')).join(' | ')})`,
  ).toBe(true);
  // the Good realm reads the Terror on the provinces it holds, and no other's (R-531): no intel line either
  const theProvincesTheGoodRealmHolds = P.filter((p) => p.owner === 1).map((p) => p.id);
  const whereTheGoodRealmReadsTerror = [
    ...(good.worldMeta?.provinces ?? []).filter((r) => r?.terror).map((r) => r?.id),
    ...(good.ownedProvinces ?? []).filter((p) => p.terror).map((p) => p.id),
  ];
  expect(
    whereTheGoodRealmReadsTerror.filter((id) => id === undefined || !theProvincesTheGoodRealmHolds.includes(id)),
    "a Good realm's report reads no Terror on a province it does not hold",
  ).toEqual([]);
  expect(
    (good.intel ?? []).some((l) => typeof l === 'string' && /Terror \d+%/.test(l)),
    "a Good realm's intel carries no Terror line",
  ).toBe(false);
});

test("another Evil realm's Terror: read where the realm sees the province, in that realm's colour once met; not on the far coast (R-551)", async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2, alignments: ['Evil', 'Evil'] });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const [grimholt, vesk] = G.players;
  const mine = P[grimholt?.homeProvinceId ?? -1];
  const beside = mine && getNeighborsP(mine, G.world.cols, G.world.rows, P).find((p) => p.owner == null);
  const farCoast = P[vesk?.homeProvinceId ?? -1];
  if (!grimholt || !vesk || !mine || !beside || !farCoast)
    throw new Error('could not stage: two capitals and free land');
  const theView = () => playerView(S as never, 0);
  const isInSight = (p: Province, provinces: ReturnType<typeof theView>['provinces']) =>
    Object.values(provinces[p.id]?.seen ?? {}).filter((x) => x === true).length > 1;
  // the land once visited: free land out of the realm's sight, wherever the seed's world puts it
  const before = theView().provinces;
  const visited = P.find((p) => p.terrain !== 'sea' && p.owner == null && p !== beside && !isInSight(p, before));
  if (!visited) throw new Error('could not stage: free land out of sight, to have visited');
  for (const p of [mine, beside, farCoast, visited])
    Object.assign(p, { _terrorStacks: 2, _terrorTurn: G.turn, _terrorisedBy: 1 });
  visited.visitedBy = [0];
  const seen = theView().provinces;
  expect(
    [farCoast, visited].map((p) => isInSight(p, seen)),
    'staged: the far coast and the land once visited are out of sight now',
  ).toEqual([false, false]);
  const theStacksAndColour = () => {
    const rep = buildTurnReport(theView()) as Report;
    return [mine, beside, farCoast, visited].map((p) => {
      const t = rep.worldMeta?.provinces?.find((r) => r?.id === p.id)?.terror;
      return t ? [t.stacks, t.byYou, t.itsRealmsColour] : null;
    });
  };
  // neither its report nor the view it plans from says when Vesk's stacks fade (R-573)
  expect(
    (buildTurnReport(theView()) as Report).worldMeta?.provinces?.find((r) => r?.id === beside.id)?.terror,
  ).not.toHaveProperty('theTurnsAtWhoseStartItsStacksFade');
  expect(Object.keys(seen[beside.id]?.terror ?? {}), 'the part is in its view').toContain('_terrorisedBy');
  expect(Object.keys(seen[beside.id]?.terror ?? {}).filter((k) => k.includes('Turn'))).toEqual([]);
  beside.visitedBy = [0];
  const theIntelLine = ((buildTurnReport(theView()) as Report).intel ?? []).find(
    (l) => typeof l === 'string' && /Terror \d+%/.test(l),
  );
  expect(theIntelLine, 'the intel line of the land beside it, once visited').toMatch(
    /against its realm and its allies; all of it goes if the province changes hands\.$/,
  );
  delete beside.visitedBy;
  grimholt._encountered = [];
  expect(theStacksAndColour(), 'not met: no colour').toEqual([[2, false, null], [2, false, null], null, null]);
  grimholt._encountered = [1];
  expect(theStacksAndColour(), 'met').toEqual([[2, false, vesk.color], [2, false, vesk.color], null, null]);
  expect(
    ((buildTurnReport(theView()) as Report).intel ?? []).some((l) => typeof l === 'string' && /Terror \d+%/.test(l)),
    'no intel line for the land once visited',
  ).toBe(false);
  expect(playerView(S as never, 1).provinces[visited.id]?.terror, 'Vesk sees its own there').toBeDefined();
});
