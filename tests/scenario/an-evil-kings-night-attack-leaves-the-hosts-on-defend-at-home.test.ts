// An Evil king's Night Attack leaves the hosts on Defend at home (B-09f item 6, R-314): the king's host marches into
// one neighbouring province as a Move would, but no host on the Defend order rides out to it. A Good realm's general on
// Defend two provinces away, who rides out under the Shield of the Realm (R-264) to meet the same king's Move, stays
// where he is when the king strikes by night, and the king takes the province unopposed.
//
// The scene, four provinces of open plain, each emptied of every other character, its lairs and its garrison: C, the
// general's start (realm 0's, Good); M beside C; P beside M and not C (realm 0's), where the king strikes; E beside P
// and neither M nor C, the king's start (realm 1's, Evil, at war with realm 0). The general leads six Elite Heavy
// Infantry and has two points of movement; the king leads one Green company of Shieldwall Levies.
//
// Level 2 (scenario): the ride-out is the Defend step's, before the marches, and reads every hero's order for the
// phase, so only a whole phase played in order shows it; played on the engine's modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) on a world made from KC_SEED. The unit test
// an-evil-kings-night-attack-silences-the-defenders-volley-and-halves-their-commanders-tactical checks the battle itself. The scene
// is found by the map's shape alone and its ground made plain, so it is set on every world.
import { expect, test } from 'vitest';
import { aStagedTurnOnTheEnginesModules, order, plan, type Line } from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters?: number[];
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
  armies?: { type: string; quality: string; unitName: string }[];
  [key: string]: unknown;
}
interface World {
  relations?: Record<string, string>;
  players: { provinces: number[]; alignment?: string }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface Scene {
  C: Province;
  M: Province;
  P: Province;
  E: Province;
  D: Character;
  K: Character;
}

const army = (type: string, n: number, quality: string) =>
  Array.from({ length: n }, (_, i) => ({ type, quality, unitName: `${type} ${String(i + 1)}` }));

/** Plays one turn on the staged scene: realm 0's general on Defend at C, realm 1's king marching into P in Spring by
 *  the order given. */
async function aTurnOnTheScene(theKingsOrder: 'move' | 'night_attack') {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const r = sc.turn<World, Scene>({
    cols: 10,
    rows: 7,
    seaPct: 10,
    prepare(S) {
      S.relations = { ...(S.relations ?? {}), '0-1': 'enemy' };
      S.players.forEach((pl, i) => {
        pl.alignment = i === 0 ? 'Good' : i === 1 ? 'Evil' : 'Neutral';
      });
      const nb = (p: Province) =>
        (getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
          (q): q is Province => q != null,
        );
      const touches = (p: Province, q: Province) => nb(p).some((x) => x.id === q.id);
      const free = (p: Province) => !S.characters.some((c) => c.alive && c.player != null && c.location === p.id);
      let pick: Omit<Scene, 'D' | 'K'> | null = null;
      for (const C of S.world.provinces.filter(free)) {
        for (const M of nb(C).filter(free)) {
          const P = nb(M)
            .filter(free)
            .find((x) => x.id !== C.id && !touches(C, x));
          if (!P) continue;
          const E = nb(P)
            .filter(free)
            .find((x) => x.id !== M.id && !touches(M, x) && !touches(C, x));
          if (E) {
            pick = { C, M, P, E };
            break;
          }
        }
        if (pick) break;
      }
      if (!pick) throw new Error('could not stage: no four provinces of the shape');
      const { C, M, P, E } = pick;
      const ids = [C, M, P, E].map((p) => p.id);
      S.characters = S.characters.filter((c) => c.player != null || !ids.includes(c.location));
      const own = (p: Province, pi: number | null) => {
        S.players.forEach((pl) => {
          pl.provinces = pl.provinces.filter((id) => id !== p.id);
        });
        p.owner = pi;
        if (pi != null) S.players[pi]?.provinces.push(p.id);
        p.characters = (p.characters ?? []).filter((id) => S.characters.some((c) => c.id === id));
        Object.assign(p, { terrain: 'plain', neutralDefenders: [], npcArmies: 0, features: [], garrisonArmies: [] });
      };
      own(C, 0);
      own(M, null);
      own(P, 0);
      own(E, 1);
      const place = (c: Character, p: Province) => {
        S.world.provinces.forEach((q) => {
          q.characters = (q.characters ?? []).filter((id) => id !== c.id);
        });
        p.characters = [...(p.characters ?? []), c.id];
        c.location = p.id;
        c.locationName = p.name;
      };
      const D = S.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
      const K = S.characters.find((c) => c.alive && c.player === 1 && c.isKing);
      if (!D || !K) throw new Error('could not stage: no hero of realm 0, or no king of realm 1');
      place(D, C);
      D.armies = army('Heavy Infantry', 6, 'Elite');
      D['skills'] = { ...(D['skills'] as Record<string, number>), march: 2 };
      place(K, E);
      K.armies = army('Shieldwall Levies', 1, 'Green');
      return { ...pick, D, K };
    },
    orders: (_S, c) => ({
      [c.D.id]: plan(order('defend'), order('rest'), order('rest'), order('rest'), order('rest')),
      [c.K.id]: plan(order(theKingsOrder, c.P.id)),
    }),
  });
  /** The lines of `id` (his own, or naming him among others) in Spring, in words. */
  const lines = (id: number) =>
    r.log
      .filter((e: Line) => e.phase === 0 && (e.charId === id || (e.charIds ?? []).includes(id)))
      .map((e) => e.text ?? '')
      .join('\n');
  const theKingAfter = (r.S2 as unknown as World).characters.find((c) => c.id === r.extra.K.id);
  return { ...r.extra, lines, theKingIsIn: theKingAfter?.location };
}

test('against a Move, the Good general rides out to meet the king; against a Night Attack he stays home', async () => {
  const byDay = await aTurnOnTheScene('move');
  expect(byDay.lines(byDay.D.id), 'against a Move he rides out').toContain(
    `🛡 Shield of the Realm — ${byDay.D.name} is standing watch`,
  );
  const byNight = await aTurnOnTheScene('night_attack');
  expect(byNight.theKingIsIn, 'the king strikes into the province').toBe(byNight.P.id);
  const his = byNight.lines(byNight.D.id);
  expect(his).not.toMatch(/Shield of the Realm|break camp|march to meet the threat/);
  expect(his).not.toContain(`Battle for ${byNight.P.name}`);
});
