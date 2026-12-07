// R-245: the Recruit Armies order's list gives each unit's move in the realm: its base speed, plus what the realm's move
// discoveries add (Road Network, and Toll Roads for its Human units), with no hero's March; a flyer's marked as moving
// by air and a fleet's by sea. The figures come from buildTurnReport, the views' builder of a realm's turn data, in its
// order data for a province (`armyTypes`, each with `moveRate` and `moveKind`) and its mercenary bands (`mercIntel`): the
// player portal has no table of speeds, so it shows what the report hands it. A province of realm 0's, Human, raising
// Shieldwall Levies (speed 2), Free Lances (4), Noble Griffons (5, winged) and a Galleon Fleet (3, at sea); a band of
// Human Yeoman Longbows (speed 2) roams it. The order form's words are a case of
// tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts.
//
// Level 1 (unit): buildTurnReport called on what realm 0 may see (playerView) of a world made by the engine on the
// engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts) from KC_SEED, the province chosen by its place
// alone and made plain. Not lower: the figure is computed from the province, its race and the realm's discoveries.
import { beforeAll, expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  terrain: string;
  owner: number | null;
  [key: string]: unknown;
}
interface World {
  players: { provinces: number[]; discoveries: unknown[] }[];
  characters: { player: number | null; location: number }[];
  mercenaries: unknown[];
  world: { provinces: Province[] };
}
interface AMove {
  type: string;
  moveRate?: number;
  moveKind?: string;
}
interface TheOrderFormsData {
  provinceOrderData: Record<number, { armyTypes?: AMove[] } | undefined>;
  mercIntel: AMove[];
}
interface WhatTheFormIsHanded {
  moves: unknown[][];
  band: unknown[] | null;
}

const TYPES = ['Shieldwall Levies', 'Free Lances', 'Noble Griffons', 'Galleon Fleet'];

// The world is made once (the slow part); each case gives realm 0 its discoveries and builds the report again.
let theMovesTheFormIsHanded: (discoveryIds: readonly string[]) => WhatTheFormIsHanded = () => {
  throw new Error('the world was not staged');
};
beforeAll(async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { buildTurnReport } = await import('../../src/views/turn-report.ts');
  const { homeProvinceIdFor } = await import('../../src/engine/grand-design.ts');
  const { S } = sc.world({ cols: 10, rows: 6, seaPct: 10 });
  const G = S as unknown as World;
  const home = homeProvinceIdFor(S as never, 0);
  // a land province nobody holds, made realm 0's, its guard gone: Human, raising the four kinds
  const A = G.world.provinces.find((p) => p.terrain !== 'sea' && p.id !== home && p.owner == null);
  if (!A) throw new Error('could not stage: no free land province');
  G.characters = G.characters.filter((c) => c.player != null || c.location !== A.id);
  Object.assign(A, {
    owner: 0,
    race: 'Human',
    armyTypes: TYPES,
    neutralDefenders: [],
    npcArmies: 0,
    features: [],
    garrisonArmies: [],
  });
  const realm = G.players[0];
  if (!realm) throw new Error('could not stage: no realm 0');
  realm.provinces.push(A.id);
  G.mercenaries = [
    {
      id: 'merc-fen-bows',
      type: 'Yeoman Longbows',
      quality: 'Veteran',
      unitName: 'Fen Bows',
      race: 'Human',
      location: A.id,
      isSea: false,
    },
  ];
  theMovesTheFormIsHanded = (discoveryIds) => {
    realm.discoveries = discoveryIds.map((id) => {
      const d = SAGE_DISCOVERIES_P.find((x) => x.id === id);
      if (!d) throw new Error(`no discovery ${id}`);
      return { id: d.id, name: d.name, category: d.category, desc: d.desc, turnDiscovered: 1 };
    });
    const report = buildTurnReport(playerView(S as never, 0)) as TheOrderFormsData;
    const moves = (report.provinceOrderData[A.id]?.armyTypes ?? []).map((t) => [t.type, t.moveRate, t.moveKind]);
    const band = report.mercIntel.find((m) => m.type === 'Yeoman Longbows');
    return { moves, band: band ? [band.type, band.moveRate, band.moveKind] : null };
  };
});

test('with no move discovery each unit shows its base speed, a flyer by air and a fleet by sea', () => {
  const { moves, band } = theMovesTheFormIsHanded([]);
  expect(moves).toEqual([
    ['Shieldwall Levies', 2, 'land'],
    ['Free Lances', 4, 'land'],
    ['Noble Griffons', 5, 'air'],
    ['Galleon Fleet', 3, 'sea'],
  ]);
  expect(band, "the mercenary band's line").toEqual(['Yeoman Longbows', 2, 'land']);
});

test("Road Network and Toll Roads speed the realm's slow land units, not its horse, flyers or fleets", () => {
  const { moves, band } = theMovesTheFormIsHanded(['sd13', 'rh09']);
  expect(moves).toEqual([
    ['Shieldwall Levies', 4, 'land'],
    ['Free Lances', 4, 'land'],
    ['Noble Griffons', 5, 'air'],
    ['Galleon Fleet', 3, 'sea'],
  ]);
  expect(band, "the mercenary band's line counts them too").toEqual(['Yeoman Longbows', 4, 'land']);
});
