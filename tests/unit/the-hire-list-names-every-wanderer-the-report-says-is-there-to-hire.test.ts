// A wandering hero the report says is "Available to hire" in a province is on that province's hire list, the one the
// order form's Hire Hero field reads for a hero of the realm who will stand there (provinceOrderData's
// availableHeroes). The report's sightings follow the map's sight rule, which also shows a province next to one the
// realm spied this turn, and one a Pagan realm's ancestors watch (R-384); the hire list followed a narrower rule (the
// realm's land, where its heroes stand, the provinces it spied), so the report told of a wanderer there, a hero of the
// realm ordered to march there and hire him was shown "No wandering heroes in …", though the turn would let him hire.
//
// Level 1 (unit): buildTurnReport (src/views/turn-report.ts) called on what realm 0 may see (playerView) of a world the
// engine makes on its modules (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, with a wanderer staged
// by the test next to the realm's capital. Not lower: the two lists are parts of the one report, built from the view.
import { beforeAll, expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface AProvince {
  id: number;
  name: string;
  col: number;
  row: number;
  terrain: string;
  owner: number | null;
  characters?: number[];
}
interface World {
  players: { alignment: string; _spiedProvincesThisTurn?: number[] }[];
  characters: {
    id: number;
    player: number | null;
    alive: boolean;
    isKing?: boolean;
    location: number;
    [key: string]: unknown;
  }[];
  heroGraveyard?: { id: number; name: string; player: number | null; location: number; [key: string]: unknown }[];
  world: { cols: number; rows: number; provinces: AProvince[] };
}
interface Report {
  heroSightings?: { name: string; pay?: number | null; locationId?: number; text?: string }[];
  provinceOrderData?: Record<string, { availableHeroes?: { id: number; hireWage?: number | null }[] }>;
}

// the engine's modules are loaded once, before the first test's own time is counted
beforeAll(async () => {
  await aStagedTurnOnTheEnginesModules({ seed: SEED });
  await import('../../src/views/turn-report.ts');
});

/** A world of two realms, with a wanderer of realm 0's alignment in a land province next to its capital that no realm
 *  holds and no hero of a realm stands in, and a second such province beside that one (not the capital). */
async function aWandererNextToTheCapital() {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { S } = sc.world({ realms: 2 });
  const G = S as unknown as World;
  const king = G.characters.find((c) => c.alive && c.player === 0 && c.isKing);
  const home = king && G.world.provinces[king.location];
  if (!king || !home) throw new Error('could not stage: a king in a province');
  const W = G.world;
  const empty = (p: AProvince) =>
    p.terrain !== 'sea' &&
    p.owner == null &&
    !G.characters.some((c) => c.alive && c.player != null && c.location === p.id);
  const pairs = getNeighborsP(home, W.cols, W.rows, W.provinces)
    .filter(empty)
    .flatMap((his) =>
      getNeighborsP(his, W.cols, W.rows, W.provinces)
        .filter((beside) => beside.id !== home.id && empty(beside))
        .map((beside) => ({ his, beside })),
    );
  const pair = pairs[0];
  if (!pair) throw new Error('could not stage: two unheld provinces in a row beside the capital');
  const id = Math.max(...G.characters.map((c) => c.id)) + 1;
  G.characters.push({
    id,
    name: 'Wenna the Seasoned (wandering)',
    player: null,
    alive: true,
    race: 'Human',
    alignment: G.players[0]?.alignment,
    temper: 'Brave',
    hp: 20,
    maxHp: 20,
    skills: { melee: 3 },
    items: [],
    armies: [],
    location: pair.his.id,
    locationName: pair.his.name,
    pay: 1,
  });
  pair.his.characters = [...(pair.his.characters ?? []), id];
  return { S, G, id, his: pair.his, beside: pair.beside };
}

async function theReportOfRealmNought(S: unknown) {
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  return buildTurnReport(playerView(S as never, 0)) as Report;
}

function theSightingAndTheHireListsEntry(rep: Report, id: number, his: AProvince) {
  return {
    seen: (rep.heroSightings ?? []).find((s) => s.name.includes('Wenna')),
    listed: (rep.provinceOrderData?.[String(his.id)]?.availableHeroes ?? []).find((h) => h.id === id),
  };
}

test('a wanderer nobody of the realm sees is in neither the report nor the hire list', async () => {
  const { S, id, his } = await aWandererNextToTheCapital();
  const { seen, listed } = theSightingAndTheHireListsEntry(await theReportOfRealmNought(S), id, his);
  expect(seen, 'the report tells of no wanderer').toBeUndefined();
  expect(listed, '…and the hire list names none').toBeUndefined();
});

test('a wanderer the report says is available to hire next to a province the realm spied is on the hire list there', async () => {
  const { S, G, id, his, beside } = await aWandererNextToTheCapital();
  const realm = G.players[0];
  if (!realm) throw new Error('could not stage: realm 0');
  realm._spiedProvincesThisTurn = [beside.id];
  const { seen, listed } = theSightingAndTheHireListsEntry(await theReportOfRealmNought(S), id, his);
  expect(seen?.text, 'the report says he is available to hire').toContain('Available to hire');
  expect(seen?.locationId, '…in his province').toBe(his.id);
  expect(listed, "…and his province's hire list names him").toBeDefined();
  expect(listed?.hireWage, '…at the price the report quotes').toBe(seen?.pay);
});

test("a wanderer the report says is available to hire where a Pagan realm's ancestors watch is on the hire list there", async () => {
  const { S, G, id, his, beside } = await aWandererNextToTheCapital();
  const { ALIGNMENT_ABILITIES } =
    await import('../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts');
  const realm = G.players[0];
  if (!realm) throw new Error('could not stage: realm 0');
  realm.alignment = ALIGNMENT_ABILITIES['the-ancestors-watch'].alignment;
  // a hero who served the realm lies beside the wanderer's province: its ancestors watch there, and beside (R-384)
  G.heroGraveyard = [
    ...(G.heroGraveyard ?? []),
    { id: id + 1, name: 'Old Hob', player: 0, location: beside.id, killedOnTurn: 1, skills: {} },
  ];
  const { seen, listed } = theSightingAndTheHireListsEntry(await theReportOfRealmNought(S), id, his);
  expect(seen?.text, 'the report says he is available to hire').toContain('Available to hire');
  expect(listed, "…and his province's hire list names him").toBeDefined();
  expect(listed?.hireWage, '…at the price the report quotes').toBe(seen?.pay);
});
