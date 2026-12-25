// The ancestors' watch meets the realms it shows (R-510): a Pagan realm meets the realm that holds a province
// its watch shows (where a hero who served it lies, and each province beside: R-384), and the realm of each hero the
// watch shows there, as a hero of its own standing there would. So its map never names a realm it hasn't met (R-046),
// and it may treat with a realm whose land it sees. Not met: a realm whose land lies two provinces from the grave, the
// realm of a hero Invisibility hides there, and any realm when the watcher is of another creed (it keeps no watch).
//
// Level 1 (unit): the phase's bookkeeping (updateProvinceMemory), called as the turn calls it at a phase's end, on a
// world the engine makes on its modules (tests/lib/a-staged-turn-on-the-engines-modules.ts), and the realm's view
// (playerView) read after it. Not lower: the realms met are worked out from the whole world. No dice. The stage sets
// up all it reads, so it holds on any seed: Hollowmere (realm 0) holds its capital alone with every hero of its own
// there, no other province has a holder but the one a case gives Varn (realm 1), and every hero of Varn's and of
// Brackmoor's (realm 2) waits in Elder Howe, out of Hollowmere's sight, but Sir Holt where a case moves him. Each case
// reads the realms Hollowmere has met before Huntsman Odo's grave lies in Fernholm (none) and after.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Character {
  id: number;
  name: string;
  player: number | null;
  isKing: boolean;
  alive: boolean;
  location: number;
  armies: { type: string; quality: string }[];
  _invisTurn?: number | null;
  _unspottedTurn?: number | null;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters: number[];
}
interface Realm {
  name: string;
  alignment: string;
  homeProvinceId: number;
  provinces: number[];
  _provMemory?: Record<string, unknown>;
  seenCharIntel?: Record<string, unknown>;
  _encountered: number[];
}
interface World {
  turn: number;
  players: Realm[];
  characters: Character[];
  relations?: Record<string, string>;
  heroGraveyard?: Record<string, unknown>[];
  world: { cols: number; rows: number; provinces: Province[] };
}

/** Hollowmere (realm 0, of the creed given), Varn (realm 1) and Brackmoor (realm 2), no two at war. Fernholm is land at
 *  least 3 provinces from Hollowmere's capital; Cragmaw, land beside Fernholm, and Elder Howe, land 2 from Fernholm,
 *  are each at least 2 from the capital. */
async function stage(creed: string) {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { KC_SEASONS } = await import('../../src/content/kingdoms-call-data.ts');
  const { isBotRow } = await import('../../src/engine/bots/setup.ts');
  const { createTurnContext } = await import('../../src/engine/turn/context.ts');
  const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const { updateProvinceMemory } = await import('../../src/engine/world/province-bookkeeping-and-rallied-garrisons.ts');
  const { S } = sc.world({ realms: 3 });
  const G = S as unknown as World;
  const P = G.world.provinces;
  const near = (p: Province) => getNeighborsP<Province>(p as never, G.world.cols, G.world.rows, P).filter(Boolean);
  const moveTo = (c: Character, p: Province) => {
    for (const q of P) q.characters = q.characters.filter((id) => id !== c.id);
    p.characters.push(c.id);
    c.location = p.id;
  };
  const [hollowmere, varn, brackmoor] = G.players;
  const home0 = P[hollowmere?.homeProvinceId ?? -1];
  const holt = G.characters.find((c) => c.alive && c.player === 2 && !c.isKing);
  const odo = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
  if (!hollowmere || !varn || !brackmoor || !home0 || !holt || !odo)
    throw new Error('could not stage: three realms, a hero of Hollowmere and one of Brackmoor');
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
  /** A land province at least `n` steps from Hollowmere's capital. */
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
  // no province has a holder but Hollowmere's capital, and Hollowmere has met no one and remembers nothing
  for (const p of P) p.owner = p.id === home0.id ? 0 : null;
  Object.assign(hollowmere, {
    name: 'Hollowmere',
    alignment: creed,
    provinces: [home0.id],
    _provMemory: {},
    seenCharIntel: {},
    _encountered: [],
  });
  Object.assign(varn, { name: 'Varn', alignment: 'Good', provinces: [] });
  Object.assign(brackmoor, { name: 'Brackmoor', alignment: 'Good', provinces: [] });
  G.relations = {};
  G.heroGraveyard = [];
  for (const c of G.characters.filter((x) => x.alive)) moveTo(c, c.player === 0 ? home0 : elderHowe);
  Object.assign(holt, { name: 'Sir Holt', armies: [], _invisTurn: null, _unspottedTurn: null });
  const places = { Fernholm: fernholm, Cragmaw: cragmaw, 'Elder Howe': elderHowe };
  /** Varn holds the province named, and nothing else. */
  const varnHolds = (where: keyof typeof places) => {
    places[where].owner = 1;
    varn.provinces = [places[where].id];
  };
  /** Sir Holt of Brackmoor stands in Cragmaw: leading 4 companies, or alone under this turn's Invisibility. */
  const holtInCragmaw = (how: 'leading a host' | 'alone and Invisible') => {
    moveTo(holt, cragmaw);
    if (how === 'leading a host')
      holt.armies = Array.from({ length: 4 }, () => ({ type: 'Shieldwall Levies', quality: 'Average' }));
    else holt._invisTurn = G.turn;
  };
  /** Huntsman Odo of Hollowmere falls in Fernholm: his grave, as the turn writes it. */
  const odoFallsInFernholm = () => {
    odo.alive = false;
    for (const q of P) q.characters = q.characters.filter((id) => id !== odo.id);
    (G.heroGraveyard ??= []).push({
      id: odo.id,
      name: 'Huntsman Odo',
      player: 0,
      race: 'Human',
      alignment: 'Pagan',
      temper: 'Bold',
      skills: {},
      maxHp: 20,
      isKing: false,
      killedOnTurn: 1,
      location: fernholm.id,
      served: [0],
      _releasedBy: null,
    });
  };
  /** The realms Hollowmere has met, by name, once a phase's bookkeeping has run as the turn runs it. */
  const theRealmsHollowmereHasMetAfterAPhase = () => {
    const tc = addTheFieldsResolveTurnAdds(createTurnContext(G as never, [], 3), { KC_SEASONS, isBotRow });
    updateProvinceMemory(tc as never, 0);
    return hollowmere._encountered.map((i) => G.players[i]?.name);
  };
  /** Cragmaw's holder as Hollowmere's map names it, and Varn as Hollowmere's list of realms names it. */
  const hollowmeresView = () => {
    const v = playerView(S as never, 0, null as never);
    return {
      cragmawsHolderOnItsMap: v.provinces.find((p) => p.id === cragmaw.id)?.ownerRealmName ?? null,
      varnInItsListOfRealms: v.realms[1]?.name ?? null,
    };
  };
  return { varnHolds, holtInCragmaw, odoFallsInFernholm, theRealmsHollowmereHasMetAfterAPhase, hollowmeresView };
}

test.for([
  ['Varn holds Cragmaw, beside the grave: Hollowmere meets Varn', 'Pagan', 'Cragmaw', null, ['Varn']],
  ['Varn holds Fernholm, where he lies: Hollowmere meets Varn', 'Pagan', 'Fernholm', null, ['Varn']],
  ['Varn holds Elder Howe, two provinces from the grave: not met', 'Pagan', 'Elder Howe', null, []],
  [
    'Sir Holt of Brackmoor leads a host in Cragmaw, which no realm holds: Hollowmere meets Brackmoor',
    'Pagan',
    null,
    'leading a host',
    ['Brackmoor'],
  ],
  [
    'Sir Holt stands alone in Cragmaw under Invisibility: the watch does not show him, and Brackmoor is not met',
    'Pagan',
    null,
    'alone and Invisible',
    [],
  ],
  [
    'a Good realm keeps no watch: Varn in Cragmaw and Sir Holt’s host there are not met',
    'Good',
    'Cragmaw',
    'leading a host',
    [],
  ],
] as const)('R-510: %s', async ([, creed, varnsLand, holt, met]) => {
  const s = await stage(creed);
  if (varnsLand) s.varnHolds(varnsLand);
  if (holt) s.holtInCragmaw(holt);
  const beforeTheGrave = s.theRealmsHollowmereHasMetAfterAPhase();
  s.odoFallsInFernholm();
  expect([beforeTheGrave, s.theRealmsHollowmereHasMetAfterAPhase()]).toEqual([[], met]);
});

test('R-510, R-046: the map that names Varn on Cragmaw, beside the grave, names Varn among the realms Hollowmere has met', async () => {
  const s = await stage('Pagan');
  s.varnHolds('Cragmaw');
  s.odoFallsInFernholm();
  s.theRealmsHollowmereHasMetAfterAPhase();
  expect(s.hollowmeresView()).toEqual({ cragmawsHolderOnItsMap: 'Varn', varnInItsListOfRealms: 'Varn' });
});
