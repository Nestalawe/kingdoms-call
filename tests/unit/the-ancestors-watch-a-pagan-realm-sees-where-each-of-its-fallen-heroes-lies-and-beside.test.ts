// The ancestors' watch (B-09j item 11, R-384): a Pagan realm sees the province where each hero who served it when he
// died lies (his grave's place), and each province beside it, as if a hero of its own stood in each: the king too,
// however he died. The watch holds while his grave does: it ends when he is raised (his grave leaves the world) or the
// realm falls. Another creed's realm keeps no watch, and a grave of a hero who served another realm gives none.
// Level 1 (unit): what a realm may see (playerView) on a world the engine makes on its modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts). Not lower: what a realm sees is computed from the whole world.
// No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: { type: string; quality: string }[];
  _unspottedTurn?: number | null;
  [key: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
  [key: string]: unknown;
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces?: number[];
  [key: string]: unknown;
}
interface World {
  players: Realm[];
  characters: Character[];
  relations?: Record<string, string>;
  heroGraveyard?: Record<string, unknown>[];
  world: { cols: number; rows: number; provinces: Province[] };
}

/** Hollowmere (realm 0, Pagan unless another creed is given) holds its capital alone, every hero of its own there, at
 *  war with Brackmoor (realm 1); Sir Holt of Brackmoor leads 4 companies. Fernholm, a land province at least 3 from
 *  Hollowmere's capital; Cragmaw, land beside Fernholm, and Elder Howe, land 2 from Fernholm, each at least 2 from it. */
async function stage(creed = 'Pagan') {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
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
  const hollowmere = G.players[0];
  const brackmoor = G.players[1];
  const home0 = P[hollowmere?.homeProvinceId ?? -1];
  const holt = G.characters.find((c) => c.alive && c.player === 1 && !c.isKing);
  const odo = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!hollowmere || !brackmoor || !home0 || !holt || !odo)
    throw new Error('could not stage: two realms and a hero of each');
  P.forEach((p) => {
    if (p.owner === 0 && p.id !== home0.id) p.owner = null;
  });
  Object.assign(hollowmere, { name: 'Hollowmere', alignment: creed, provinces: [home0.id], _provMemory: {} });
  Object.assign(brackmoor, { name: 'Brackmoor', alignment: 'Good' });
  G.relations = { ...G.relations, '0-1': 'enemy' };
  /** The steps from province `from` to each province, over the map's neighbours. */
  const stepsFrom = (from: Province) => {
    const d = new Map<number, number>([[from.id, 0]]);
    let frontier = [from];
    while (frontier.length > 0) {
      const next: Province[] = [];
      for (const p of frontier)
        for (const n of near(p))
          if (!d.has(n.id)) {
            d.set(n.id, (d.get(p.id) ?? 0) + 1);
            next.push(n);
          }
      frontier = next;
    }
    return d;
  };
  const from0 = stepsFrom(home0);
  /** A land province at least `n` steps from Hollowmere's capital, beyond what its land and heroes show it. */
  const away = (q: Province | undefined, n: number): q is Province =>
    !!q && q.terrain !== 'sea' && (from0.get(q.id) ?? 0) >= n;
  const fernholm = P.find(
    (q) =>
      away(q, 3) && near(q).some((n) => away(n, 2)) && [...stepsFrom(q)].some(([id, n]) => n === 2 && away(P[id], 2)),
  );
  if (!fernholm) throw new Error('could not stage: Fernholm');
  const fromF = stepsFrom(fernholm);
  const cragmaw = near(fernholm).find((n) => away(n, 2));
  const elderHowe = P.find((q) => fromF.get(q.id) === 2 && away(q, 2));
  if (!cragmaw || !elderHowe) throw new Error('could not stage: Cragmaw and Elder Howe');
  Object.assign(fernholm, { name: 'Fernholm' });
  Object.assign(cragmaw, { name: 'Cragmaw' });
  Object.assign(elderHowe, { name: 'Elder Howe' });
  for (const c of G.characters.filter((x) => x.alive && x.player === 0)) moveTo(c, home0);
  Object.assign(holt, {
    name: 'Sir Holt',
    armies: Array.from({ length: 4 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' })),
    _unspottedTurn: null,
  });
  /** Huntsman Odo of the realm given (Hollowmere's, by default) falls in Fernholm: his grave, as the turn writes it. */
  const odoFallsInFernholm = (served = 0, isKing = false) => {
    odo.alive = false;
    const was = P[odo.location];
    if (was) was.characters = was.characters.filter((id) => id !== odo.id);
    (G.heroGraveyard ??= []).push({
      id: odo.id,
      name: 'Huntsman Odo',
      player: served,
      race: 'Human',
      alignment: 'Pagan',
      temper: 'Bold',
      skills: {},
      maxHp: 20,
      isKing,
      killedOnTurn: 1,
      location: fernholm.id,
      served: [served],
      _releasedBy: null,
    });
  };
  /** How Hollowmere's view shows Sir Holt, and whether its sight counts each province as one with a hero of its own. */
  const hollowmereSees = () => {
    const v = playerView(S as never, 0, null as never);
    return {
      holt: v.heroesItSees.find((h) => h.id === holt.id)?.armyBand ?? 'not seen',
      watched: [fernholm, cragmaw, elderHowe].map((p) => v.sight.heroThere.has(p.id)),
    };
  };
  return { G, hollowmere, holt, fernholm, cragmaw, elderHowe, moveTo, odoFallsInFernholm, hollowmereSees };
}

describe("the ancestors' watch: a Pagan realm sees where its fallen heroes lie, and beside (R-384)", () => {
  test('Huntsman Odo fell in Fernholm: Hollowmere sees Sir Holt’s host there, and holds Fernholm and Cragmaw in sight, not Elder Howe', async () => {
    const { holt, fernholm, moveTo, odoFallsInFernholm, hollowmereSees } = await stage();
    moveTo(holt, fernholm);
    const before = hollowmereSees();
    odoFallsInFernholm();
    expect([before, hollowmereSees()]).toEqual([
      { holt: 'not seen', watched: [false, false, false] },
      { holt: 'a modest band', watched: [true, true, false] },
    ]);
  });
  test('Sir Holt in Cragmaw, beside the grave: seen; in Elder Howe, two off: not seen', async () => {
    const { holt, cragmaw, elderHowe, moveTo, odoFallsInFernholm, hollowmereSees } = await stage();
    odoFallsInFernholm();
    moveTo(holt, cragmaw);
    const beside = hollowmereSees().holt;
    moveTo(holt, elderHowe);
    expect([beside, hollowmereSees().holt]).toEqual(['a modest band', 'not seen']);
  });
  test('the king’s grave keeps the watch too; it ends when he is raised (his grave leaves the world) or the realm falls', async () => {
    const { G, hollowmere, holt, fernholm, moveTo, odoFallsInFernholm, hollowmereSees } = await stage();
    moveTo(holt, fernholm);
    odoFallsInFernholm(0, true);
    const theKingsGrave = hollowmereSees().holt;
    hollowmere['_eliminated'] = true;
    const fallen = hollowmereSees().holt;
    Reflect.deleteProperty(hollowmere, '_eliminated');
    G.heroGraveyard = [];
    expect([theKingsGrave, fallen, hollowmereSees().holt]).toEqual(['a modest band', 'not seen', 'not seen']);
  });
  test('a realm of another creed (Good) keeps no watch; a grave of a hero who served Brackmoor gives Hollowmere none', async () => {
    const good = await stage('Good');
    good.moveTo(good.holt, good.fernholm);
    good.odoFallsInFernholm();
    const pagan = await stage();
    pagan.moveTo(pagan.holt, pagan.fernholm);
    pagan.odoFallsInFernholm(1);
    expect([good.hollowmereSees(), pagan.hollowmereSees()]).toEqual([
      { holt: 'not seen', watched: [false, false, false] },
      { holt: 'not seen', watched: [false, false, false] },
    ]);
  });
});
