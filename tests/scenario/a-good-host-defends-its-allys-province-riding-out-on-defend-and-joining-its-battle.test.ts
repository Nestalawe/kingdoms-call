// Good's Defend answers the ally's land (B-09c2 item 10, R-277, R-264 widened): a host of a Good realm on the Defend
// order rides out to a province of a realm allied with it that an enemy column marches into, and fights there; and a
// host of a Good realm or of its ally, standing in the other's province, joins its defence in the battle (as its
// defender where the owner has no host there, else in its line). Only against a realm the joining host's realm is at
// war with; a host of the Good realm's ally doesn't ride out to the Good realm's land; allies neither of which is Good
// stand aside. The ally reads the battle, and no line names a hero Invisibility hides.
//
// The scene, three provinces of open plain, each emptied of every other character, its lairs and its garrison: C, the
// general's start (realm 0's); P beside C (realm 2's, allied with realm 0), where the enemy column comes; E beside P and
// not C, the column's start (realm 1's, at war with both). The general leads six Elite Heavy Infantry; the column is one
// Green company of Shieldwall Levies.
//
// Level 2 (scenario): the ride-out is the Defend step's, before the marches, and the battle the march's, so only a whole
// phase played in order shows that he arrives first and fights, and who reads it; played on the engine's modules
// (tests/lib/a-staged-turn-on-the-engines-modules.ts) on a world made from KC_SEED. The scene is found by the map's
// shape alone and its ground made plain, so it is set on every world.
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
  turn: number;
  relations?: Record<string, string>;
  players: { provinces: number[]; alignment?: string; _encountered?: number[] }[];
  characters: Character[];
  world: { cols: number; rows: number; provinces: Province[] };
}
interface Scene {
  C: Province;
  P: Province;
  E: Province;
  D: Character;
  K: Character;
  O: Character;
  H: Character;
}

const army = (type: string, n: number, quality: string) =>
  Array.from({ length: n }, (_, i) => ({ type, quality, unitName: `${type} ${String(i + 1)}` }));

interface TheScene {
  /** Realm 0's creed (the general's) and realm 2's (the ally's). */
  creeds: [string, string];
  /** How realm 0 stands with realm 1, the column's. */
  realm0AndTheColumn?: string;
  /** The general stands in P (not on Defend), else at C on Defend. */
  inTheAllysProvince?: boolean;
  /** A hero of realm 2's, leading two companies, stands in P too. */
  theAllysHostThere?: boolean;
}

/** Plays one turn on the staged scene: realm 0's general on Defend at C (or standing in P), the column marching into P
 *  in Spring. A lone hero of realm 0's (H) stands in P, hidden by Invisibility. */
async function aTurnOnTheScene(s: TheScene) {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
  const { getNeighborsP } = await import('../../src/engine/world/map-helpers.ts');
  const r = sc.turn<World, Scene>({
    realms: 3,
    cols: 10,
    rows: 7,
    seaPct: 10,
    prepare(S) {
      S.relations = { '0-1': s.realm0AndTheColumn ?? 'enemy', '0-2': 'allied', '1-2': 'enemy' };
      S.players.forEach((pl, i) => {
        pl.alignment = i === 0 ? s.creeds[0] : i === 2 ? s.creeds[1] : 'Neutral';
        pl._encountered = [0, 1, 2].filter((j) => j !== i);
      });
      const nb = (p: Province) =>
        (getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
          (q): q is Province => q != null,
        );
      const touches = (p: Province, q: Province) => nb(p).some((x) => x.id === q.id);
      const free = (p: Province) => !S.characters.some((c) => c.alive && c.player != null && c.location === p.id);
      let pick: Pick<Scene, 'C' | 'P' | 'E'> | null = null;
      for (const C of S.world.provinces.filter(free)) {
        for (const P of nb(C).filter(free)) {
          const E = nb(P)
            .filter(free)
            .find((x) => x.id !== C.id && !touches(C, x));
          if (E) {
            pick = { C, P, E };
            break;
          }
        }
        if (pick) break;
      }
      if (!pick) throw new Error('could not stage: no three provinces of the shape');
      const { C, P, E } = pick;
      const ids = [C, P, E].map((p) => p.id);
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
      own(P, 2);
      own(E, 1);
      const place = (c: Character, p: Province) => {
        S.world.provinces.forEach((q) => {
          q.characters = (q.characters ?? []).filter((id) => id !== c.id);
        });
        p.characters = [...(p.characters ?? []), c.id];
        c.location = p.id;
        c.locationName = p.name;
      };
      const [D, H] = S.characters.filter((c) => c.alive && c.player === 0 && !c.isKing);
      const K = S.characters.find((c) => c.alive && c.player === 1 && c.isKing);
      const O = S.characters.find((c) => c.alive && c.player === 2 && !c.isKing);
      if (!D || !H || !K || !O) throw new Error('could not stage: two heroes of realm 0, a king of 1, a hero of 2');
      place(D, s.inTheAllysProvince ? P : C);
      D.armies = army('Heavy Infantry', 6, 'Elite');
      D['skills'] = { ...(D['skills'] as Record<string, number>), march: 2 };
      place(H, P);
      H.armies = [];
      H['_invisTurn'] = S.turn;
      place(K, E);
      K.armies = army('Shieldwall Levies', 1, 'Green');
      if (s.theAllysHostThere) {
        place(O, P);
        O.armies = army('Shieldwall Levies', 2, 'Average');
      }
      return { ...pick, D, K, O, H };
    },
    orders: (_S, c) => ({
      ...(s.inTheAllysProvince ? {} : { [c.D.id]: plan(order('defend'), order('rest'), order('rest'), order('rest')) }),
      [c.K.id]: plan(order('move', c.P.id)),
    }),
  });
  /** The lines of `id` (his own, or naming him among others) in Spring, in words. */
  const lines = (id: number) =>
    r.log
      .filter((e: Line) => e.phase === 0 && (e.charId === id || (e.charIds ?? []).includes(id)))
      .map((e) => e.text ?? '')
      .join('\n');
  /** Realm `pi`'s lines of the turn, as its report holds them, as one string. */
  const theLinesOf = (pi: number) => JSON.stringify(r.reports[pi]?.['lastTurnLog'] ?? []);
  return { ...r.extra, lines, theLinesOf };
}

test('a Good general on Defend rides out to his ally’s province an enemy column marches into, and fights there', async () => {
  const { D, P, H, lines, theLinesOf } = await aTurnOnTheScene({ creeds: ['Good', 'Neutral'] });
  const his = lines(D.id);
  expect(his, 'he rides out to his ally’s province').toContain(
    `🛡 ${D.name} is standing watch — word reaches them that`,
  );
  expect(his, 'the line says it is his ally’s').toContain(`a province of their ally`);
  expect(his, `he fights for ${P.name}`).toContain(`Battle for ${P.name}`);
  expect(theLinesOf(2), 'the ally reads the battle for its province').toContain(`Battle for ${P.name}`);
  expect(theLinesOf(2), 'and no line names the hero Invisibility hides').not.toContain(H.name);
});

test('a host of the Good realm’s ally doesn’t ride out to the Good realm’s land, nor of allies neither Good', async () => {
  const theAllyIsGood = await aTurnOnTheScene({ creeds: ['Neutral', 'Good'] });
  const neitherGood = await aTurnOnTheScene({ creeds: ['Neutral', 'Divine'] });
  [theAllyIsGood, neitherGood].forEach(({ D, P, lines }) => {
    expect(lines(D.id)).not.toMatch(/break camp|march to meet the threat/);
    expect(lines(D.id)).not.toContain(`Battle for ${P.name}`);
  });
});

test('a Good general whose realm isn’t at war with the column’s stays', async () => {
  const { D, P, lines } = await aTurnOnTheScene({ creeds: ['Good', 'Neutral'], realm0AndTheColumn: 'neutral' });
  expect(lines(D.id)).not.toMatch(/break camp/);
  expect(lines(D.id)).not.toContain(`Battle for ${P.name}`);
});

test('a Good host standing in its ally’s province, which has no host there, is its defender in the battle', async () => {
  const { D, P, H, lines, theLinesOf } = await aTurnOnTheScene({
    creeds: ['Good', 'Neutral'],
    inTheAllysProvince: true,
  });
  expect(lines(D.id), `he fights for ${P.name}`).toContain(`Battle for ${P.name}`);
  expect(theLinesOf(2), 'the ally reads the battle').toContain(`Battle for ${P.name}`);
  expect(theLinesOf(2), 'and no line names the hero Invisibility hides').not.toContain(H.name);
});

test('beside the ally’s own host there, the Good host stands in its battle line', async () => {
  const { D, O, P, lines } = await aTurnOnTheScene({
    creeds: ['Good', 'Neutral'],
    inTheAllysProvince: true,
    theAllysHostThere: true,
  });
  expect(lines(D.id)).toContain(`⚔ ${D.name} stands in the battle line beside ${O.name} in the defence of ${P.name}`);
});

test('the ally’s host in the Good realm’s province joins it too; allies neither Good stand aside', async () => {
  const theAllysHostInGoodLand = await aTurnOnTheScene({ creeds: ['Neutral', 'Good'], inTheAllysProvince: true });
  const neitherGood = await aTurnOnTheScene({ creeds: ['Neutral', 'Divine'], inTheAllysProvince: true });
  expect({
    joins: theAllysHostInGoodLand
      .lines(theAllysHostInGoodLand.D.id)
      .includes(`Battle for ${theAllysHostInGoodLand.P.name}`),
    standsAside: !neitherGood.lines(neitherGood.D.id).includes(`Battle for ${neitherGood.P.name}`),
  }).toEqual({ joins: true, standsAside: true });
});
