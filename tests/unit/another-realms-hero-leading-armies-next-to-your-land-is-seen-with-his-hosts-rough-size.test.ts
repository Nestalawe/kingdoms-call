// B-09a, item 1 (the sheet of the new alignment abilities, "Other changes"): every realm sees another realm's hero who
// leads armies in a province next to one it holds, with the rough size of his host (a small escort, a modest band, a
// sizeable host, a large host or a vast host: R-110's bands). A hero travelling alone isn't seen this way, nor is one
// leading armies two provinces off, and Invisibility doesn't hide a hero who leads armies (R-158).
// What a realm's turn data says (buildTurnReport, src/views/turn-report.ts, on what the realm may see: playerView): the
// map's characters in the province next to its land (worldMeta's "border" tier), the hero sightings, and the heroes
// Encounter orders can name (encounterTargets); the bots read the same view (heroesItSees, R-043).
//
// Level 1 (unit): buildTurnReport called on what realm 0 may see of a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, the hero staged by the test next to realm 0's
// capital, every hero of realm 0 at home. Not lower: what a realm sees is computed from the whole world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Unit {
  type: string;
  quality: string;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  alive: boolean;
  location: number;
  armies: Unit[];
  _unspottedTurn?: number | null;
  _invisTurn?: number;
  [key: string]: unknown;
}
interface Province {
  id: number;
  row: number;
  col: number;
  terrain: string;
  owner: number | null;
  characters: number[];
  [key: string]: unknown;
}
interface World {
  turn: number;
  players: { name: string; homeProvinceId: number; provinces: number[] }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface OnTheMap {
  id: number;
  ownerName?: string;
  armyBand?: string;
  armyCount?: number;
}
interface Report {
  worldMeta?: { provinces?: ({ id: number; tier?: string; characters?: OnTheMap[] } | null)[] };
  heroSightings?: { name: string; armyBand?: string }[];
  encounterTargets?: { id: number; leadsArmy?: boolean }[];
}

const army = (n: number): Unit[] =>
  Array.from({ length: n }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));

/** Realm 0 holds only its capital, with every hero of its own there; realm 1's hero stands in a land province next to
 *  it (`beside`), which realm 0 neither holds nor spied; `farther` is a land province two off realm 0's land. Both are
 *  picked by where they lie alone, and made open plain that nobody holds, so every world has them. */
async function stage() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const near = (p: Province) =>
    (getNeighborsP(p as never, G.world.cols, G.world.rows, P as never) as unknown as Province[]).filter(Boolean);
  const moveTo = (c: Character, p: Province) => {
    const old = P[c.location];
    if (old) old.characters = old.characters.filter((id) => id !== c.id);
    if (!p.characters.includes(c.id)) p.characters.push(c.id);
    c.location = p.id;
  };
  const home0 = P[G.players[0]?.homeProvinceId ?? -1];
  const theirs = G.characters.find((c) => c.alive && c.player === 1);
  if (!home0 || !theirs) throw new Error("could not stage: realm 0's capital and a hero of realm 1's");
  const nobodys = (p: Province) => {
    G.players.forEach((pl) => {
      pl.provinces = pl.provinces.filter((id) => id !== p.id);
    });
    p.owner = null;
  };
  P.filter((p) => p.owner === 0 && p !== home0).forEach(nobodys);
  const nextToHome = near(home0);
  const twoOff = (p: Province) => near(p).find((q) => q !== home0 && !nextToHome.includes(q));
  const beside = nextToHome.find((p) => twoOff(p));
  const farther = beside && twoOff(beside);
  if (!beside || !farther) throw new Error("could not stage: a province next to realm 0's capital, and one two off it");
  for (const p of [beside, farther]) {
    nobodys(p);
    p.terrain = 'plain';
  }
  G.characters
    .filter((c) => c.alive && c.player === 0)
    .forEach((c) => {
      moveTo(c, home0);
    });
  moveTo(theirs, beside);
  theirs._unspottedTurn = null;
  const report = (): Report => buildTurnReport(playerView(S as never, 0, null as never)) as unknown as Report;
  const onTheMapAt = (rep: Report, id: number) =>
    (rep.worldMeta?.provinces?.find((r) => r?.id === id)?.characters ?? []).find((c) => c.id === theirs.id);
  const sighted = (rep: Report) => (rep.heroSightings ?? []).find((s) => s.name === theirs.name);
  return { G, theirs, beside, farther, moveTo, report, onTheMapAt, sighted };
}

test("another realm's hero leading armies next to your land is on your map, with his realm and his host's rough size only", async () => {
  const { G, theirs, beside, report, onTheMapAt, sighted } = await stage();
  theirs.armies = army(6);
  const rep = report();
  const seen = onTheMapAt(rep, beside.id);
  expect(
    { name: seen?.ownerName, band: seen?.armyBand, exact: seen && 'armyCount' in seen },
    'on the map, beside your land: his realm and a sizeable host (6 to 9 companies), never the count',
  ).toEqual({ name: G.players[1]?.name, band: 'a sizeable host', exact: false });
  expect(sighted(rep)?.armyBand, '…and in the hero sightings').toBe('leads a sizeable host');
  expect(
    (rep.encounterTargets ?? []).find((x) => x.id === theirs.id)?.leadsArmy,
    '…and among the heroes an Encounter order can name',
  ).toBe(true);
});

test('each of the five bands, as the sheet gives them: 1-2, 3-5, 6-9, 10-15 and 16 or more companies', async () => {
  const { theirs, beside, report, onTheMapAt } = await stage();
  const bandOf = (n: number) => {
    theirs.armies = army(n);
    return onTheMapAt(report(), beside.id)?.armyBand;
  };
  expect([1, 2, 3, 5, 6, 9, 10, 15, 16, 30].map(bandOf)).toEqual([
    'a small escort (a few units)',
    'a small escort (a few units)',
    'a modest band',
    'a modest band',
    'a sizeable host',
    'a sizeable host',
    'a large host',
    'a large host',
    'a vast host',
    'a vast host',
  ]);
});

test('a hero travelling alone next to your land is not seen this way', async () => {
  const { theirs, beside, report, onTheMapAt, sighted } = await stage();
  theirs.armies = [];
  const rep = report();
  expect({ onTheMap: !!onTheMapAt(rep, beside.id), sighted: !!sighted(rep) }).toEqual({
    onTheMap: false,
    sighted: false,
  });
});

test('Invisibility does not hide a hero leading armies next to your land (R-158)', async () => {
  const { G, theirs, beside, report, onTheMapAt } = await stage();
  theirs.armies = army(3);
  theirs._invisTurn = G.turn;
  expect(onTheMapAt(report(), beside.id)?.armyBand).toBe('a modest band');
});

test("each hero the Encounter list names carries his realm, a neutral realm's and an ally's alike", async () => {
  // The order form names each hero's realm from it ("⚔ (Highmere)"); without it, it falls back to "(enemy)".
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World & { relations: Record<string, string> };
  const P = G.world.provinces;
  const home0 = P[G.players[0]?.homeProvinceId ?? -1];
  const neutral = G.characters.find((c) => c.alive && c.player === 1);
  const ally = G.characters.find((c) => c.alive && c.player === 2);
  if (!home0 || !neutral || !ally) throw new Error("could not stage: realm 0's capital, a hero of realms 1 and 2");
  G.relations['0-1'] = 'neutral';
  G.relations['0-2'] = 'allied';
  for (const c of [neutral, ally]) {
    const old = P[c.location];
    if (old) old.characters = old.characters.filter((id) => id !== c.id);
    home0.characters.push(c.id);
    c.location = home0.id;
    c._unspottedTurn = null;
  }
  const rep = buildTurnReport(playerView(S as never, 0, null as never)) as unknown as {
    encounterTargets?: { id: number; player?: unknown }[];
  };
  const realmOf = (id: number) => (rep.encounterTargets ?? []).find((x) => x.id === id)?.player;
  expect({ neutral: realmOf(neutral.id), ally: realmOf(ally.id) }).toEqual({ neutral: 1, ally: 2 });
});

test('a hero leading armies two provinces off your land is not seen', async () => {
  const { theirs, farther, moveTo, report, onTheMapAt, sighted } = await stage();
  theirs.armies = army(12);
  moveTo(theirs, farther);
  const rep = report();
  expect({ onTheMap: !!onTheMapAt(rep, farther.id), sighted: !!sighted(rep) }).toEqual({
    onTheMap: false,
    sighted: false,
  });
});
