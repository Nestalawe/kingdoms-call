// Spread Dread is not once a turn (R-311): Captain Mord of Grimholt (Evil) spreads dread in Fernwick in
// the first season, marches to Brackmoor beside it in the second and spreads dread there in the third. Both provinces
// are Esterhold's (Neutral), at peace with Grimholt, and each ends the turn with one stack of Grimholt's Terror.
// Level 2 (scenario): three seasons of one hero's orders in one turn, played on the engine's modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts), on a world made from KC_SEED. Not lower: whether a second Spread
// Dread in the same turn is let through is the turn's (its phases and the checks before each order), not the
// resolver's. No dice decide it: no battle is fought (the two realms are at peace and neither province is guarded).
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules, order, plan, type Line } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  name: string;
  terrain: string;
  col: number;
  row: number;
  owner?: number | null;
  characters?: number[];
  _terrorStacks?: number;
  _terrorisedBy?: number;
  [key: string]: unknown;
}
interface Character {
  id: number;
  name: string;
  player: number | null;
  alive?: boolean;
  isKing?: boolean;
  location: number;
  locationName?: string;
  [key: string]: unknown;
}
interface World {
  players: { name?: string; alignment?: string }[];
  relations: Record<string, string>;
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}

test('a hero of Grimholt spreads dread in Fernwick, then in Brackmoor, in one turn', async () => {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const land = (p: Province | null | undefined): p is Province => !!p && p.terrain !== 'sea';
  const r = sc.turn<World, { mord: Character; fernwick: Province; brackmoor: Province }>({
    cols: 10,
    rows: 6,
    seaPct: 10,
    alignments: ['Evil', 'Neutral'],
    prepare(S) {
      const mord = S.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
      const neighbours = (p: Province) =>
        (getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
          (y): y is Province => land(y) && y.id !== p.id,
        );
      // Fernwick and Brackmoor: two land provinces side by side, neither of them realm 0's
      const fernwick = S.world.provinces.find(
        (q) => land(q) && q.owner !== 0 && neighbours(q).some((y) => y.owner !== 0),
      );
      const brackmoor = fernwick && neighbours(fernwick).find((y) => y.owner !== 0);
      if (!mord || !fernwick || !brackmoor) throw new Error('could not stage: no hero of realm 0, or no two provinces');
      const [grimholt, esterhold] = S.players;
      if (!grimholt || !esterhold) throw new Error('could not stage: the world has fewer than two realms');
      grimholt.name = 'Grimholt';
      esterhold.name = 'Esterhold';
      S.relations = { ...S.relations, '0-1': 'neutral' };
      // only Captain Mord on either province; neither holds a garrison or a guard, and both are Esterhold's
      S.characters = S.characters.filter(
        (c) => c === mord || (c.location !== fernwick.id && c.location !== brackmoor.id),
      );
      [fernwick, brackmoor].forEach((p) => {
        p.characters = [];
        Object.assign(p, { owner: 1, neutralDefenders: [], npcArmies: 0, garrisonArmies: [], features: [] });
        delete p._terrorStacks;
        delete p._terrorisedBy;
      });
      Object.assign(fernwick, { name: 'Fernwick' });
      Object.assign(brackmoor, { name: 'Brackmoor' });
      S.world.provinces.forEach((q) => {
        q.characters = (q.characters ?? []).filter((id) => id !== mord.id);
      });
      Object.assign(mord, {
        name: 'Captain Mord',
        items: [],
        armies: [],
        location: fernwick.id,
        locationName: fernwick.name,
      });
      fernwick.characters = [mord.id];
      return { mord, fernwick, brackmoor };
    },
    orders: (_S, c) => ({
      [c.mord.id]: plan(order('spread_dread'), order('move', c.brackmoor.id), order('spread_dread')),
    }),
  });
  const provinces = (r.S2['world'] as World['world']).provinces;
  const terrorOn = (p: Province) => {
    const after = provinces[p.id];
    return { owner: after?.owner, stacks: after?._terrorStacks, by: after?._terrorisedBy };
  };
  const L: Line[] = r.log;
  expect(
    L.filter((e) => (e.text ?? '').startsWith('💀 Spread Dread — Captain Mord')).map((e) => e.text),
    'Grimholt is told of each, in its season',
  ).toEqual([
    "💀 Spread Dread — Captain Mord spreads dread through Fernwick: a stack of Grimholt's Terror falls on it, and its defenders fight demoralised against Grimholt and its allies, for three turns or until the province changes hands.",
    "💀 Spread Dread — Captain Mord spreads dread through Brackmoor: a stack of Grimholt's Terror falls on it, and its defenders fight demoralised against Grimholt and its allies, for three turns or until the province changes hands.",
  ]);
  expect([terrorOn(r.extra.fernwick), terrorOn(r.extra.brackmoor)]).toEqual([
    { owner: 1, stacks: 1, by: 0 },
    { owner: 1, stacks: 1, by: 0 },
  ]);
});
