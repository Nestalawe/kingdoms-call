// A realm that concedes leaves the world in the turn it concedes, before any hero moves (R-576, R-579): its heroes'
// orders come to nothing, its empty province is taken the same turn by a neighbour who walks in, and the turn after
// changes nothing more of it. A realm that conceded in a game begun before this rule, and one the GM removed, leave at
// the next turn's start, both in one turn with it. When one realm alone is left, the game ends by concession, not by
// elimination, though the realms that conceded hold nothing (R-061).
// Level 2 (scenario): whole turns on the engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts). Not
// lower: where the step stands among the turn's stages (after every realm's orders are in, before Spring) is a turn's.
// What it does with each hero, unit and province is
// unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts.
import { describe, expect, test } from 'vitest';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import {
  aStagedTurnOnTheEnginesModules,
  order,
  plan,
  type World,
} from '../lib/a-staged-turn-on-the-engines-modules.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

interface Hero {
  id: number;
  name: string;
  player: number | null;
  isKing?: boolean;
  alive: boolean;
  location: number;
  locationName: string;
  armies: unknown[];
  _charmTempControl?: boolean;
  _charmOriginalPlayer?: number;
}
interface Province {
  id: number;
  col: number;
  row: number;
  name: string;
  terrain: string;
  owner: number | null;
  garrisonArmies: unknown[];
  neutralDefenders: unknown[];
  npcArmies?: number;
}
interface Realm {
  provinces: number[];
  heroes: number[];
  gold: number;
  conceded?: boolean;
  concededTurn?: number;
  leftTheWorldOnTurn?: number;
  _gmRemoved?: boolean;
}
interface TheWorld {
  turn: number;
  players: Realm[];
  characters: Hero[];
  world: { cols: number; rows: number; provinces: Province[] };
  _gmRemovedRealms?: number[];
  gameOver?: { winner: number | null; byConcession?: boolean; byElimination?: boolean };
}

/** The slot rows of the realms, each with its heroes' orders; the realms in `concede` concede with theirs. */
function theRows(
  G: TheWorld,
  orders: Record<number, ReturnType<typeof plan>>,
  concede: number[],
  noSeat: number[] = [],
) {
  return G.players
    .map((_, pi) => ({
      id: 'gp' + String(pi),
      user_id: 'u' + String(pi),
      player_index: pi,
      display_name: 'Realm ' + String(pi),
      orders: JSON.stringify({
        orders: Object.fromEntries(
          G.characters.filter((c) => c.alive && c.player === pi).map((c) => [c.id, orders[c.id] ?? plan()]),
        ),
        encounterPlans: {},
        diplomacy: {},
        concede: concede.includes(pi),
        messages: [],
        forTurn: G.turn,
      }),
      orders_submitted: true,
      turn_report: '{}',
    }))
    .filter((row) => !noSeat.includes(row.player_index));
}

describe('a realm that concedes leaves the world before any hero moves', () => {
  test('with its orders, turns ago, or removed by the GM: all in one turn, and once', async () => {
    const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
    const G = sc.world({ realms: 5, cols: 12, rows: 8 }).S as unknown as TheWorld;
    G.turn = 6;
    const king = (pi: number) => {
      const found = G.characters.find((c) => c.player === pi && c.isKing);
      if (!found) throw new Error('no king');
      return found;
    };
    // a land of realm 0's with no units, beside a land where realm 3's king leads his own
    const lands = G.world.provinces.filter((p) => p.terrain !== 'sea' && p.terrain !== 'mountain');
    const beside = (p: Province) =>
      getNeighborsP<Province>(p, G.world.cols, G.world.rows, G.world.provinces).filter((n) => lands.includes(n));
    // free, and no realm's hero there: the wild's own captains, who stand on most free land, are taken off below
    const isFree = (p: Province) =>
      p.owner === null && !G.characters.some((c) => c.alive && c.player !== null && c.location === p.id);
    const empty = lands.find((p) => isFree(p) && beside(p).some(isFree));
    const near = empty && beside(empty).find(isFree);
    if (!empty || !near) throw new Error('could not stage: two free lands side by side');
    G.characters = G.characters.filter((c) => c.location !== empty.id && c.location !== near.id);
    for (const [p, owner] of [
      [empty, 0],
      [near, 3],
    ] as const) {
      Object.assign(p, { owner, characters: [], garrisonArmies: [], neutralDefenders: [], npcArmies: 0 });
      G.players[owner]?.provinces.push(p.id);
    }
    const taker = king(3);
    Object.assign(taker, { location: near.id, locationName: near.name });
    expect(taker.armies.length).toBeGreaterThan(0);
    // realm 0 concedes now, while its king is told to march; realm 1 conceded on turn 3; the GM removed realm 2
    Object.assign(G.players[1] ?? {}, { conceded: true, concededTurn: 3 });
    Object.assign(G.players[2] ?? {}, { conceded: true, concededTurn: 6, _gmRemoved: true });
    G._gmRemovedRealms = [2];
    const itsKing = king(0);
    const from = G.world.provinces[itsKing.location];
    const away = from && beside(from)[0];
    if (!away) throw new Error('could not stage: a land beside the king');
    const orders = { [itsKing.id]: plan(order('move', away.id)), [taker.id]: plan(order('move', empty.id)) };

    const r = sc.play(G as unknown as World, theRows(G, orders, [0], [2]));
    const after = r.S2 as unknown as TheWorld;
    for (const pi of [0, 1, 2]) {
      expect(after.players[pi], `realm ${String(pi)}`).toMatchObject({ provinces: [], gold: 0, leftTheWorldOnTurn: 6 });
      expect(after.characters.filter((c) => c.alive && c.player === pi)).toEqual([]);
      expect(after.world.provinces.filter((p) => p.owner === pi)).toEqual([]);
    }
    expect(after.characters.find((c) => c.id === itsKing.id)?.location).toBe(itsKing.location); // he never marched
    expect(after.world.provinces[empty.id]?.owner).toBe(3); // walked into, the same turn
    expect(r.log.filter((l) => l.text?.includes('has left the world.')).length).toBeGreaterThanOrEqual(3);
    expect(after.gameOver).toBeFalsy();

    // the turn after: nothing more of it
    const next = sc.play(r.S2, theRows(after, {}, [], [2]));
    const later = next.S2 as unknown as TheWorld;
    expect(next.text()).not.toContain('has left the world');
    for (const pi of [0, 1, 2]) expect(later.players[pi]).toMatchObject({ provinces: [], leftTheWorldOnTurn: 6 });
  });

  test('its hero an enemy’s Charm holds wanders once the charm ends, at Early Winter', async () => {
    const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
    const G = sc.world({ realms: 3 }).S as unknown as TheWorld;
    const charmed = G.characters.find((c) => c.player === 0 && !c.isKing && c.alive);
    if (!charmed) throw new Error('could not stage: a hero who is no king');
    Object.assign(charmed, { player: 1, _charmTempControl: true, _charmOriginalPlayer: 0, armies: [] });
    const r = sc.play(G as unknown as World, theRows(G, {}, [0]));
    const after = (r.S2 as unknown as TheWorld).characters.find((c) => c.id === charmed.id);
    expect(after).toMatchObject({ alive: true, player: null });
    expect(after?._charmTempControl).toBeUndefined();
    expect(r.text()).not.toContain('returns to his own lord');
  });

  test('the last rival’s concession ends the game by concession', async () => {
    const sc = await aStagedTurnOnTheEnginesModules({ seed: SEED });
    const G = sc.world({ realms: 2 }).S as unknown as TheWorld;
    const r = sc.play(G as unknown as World, theRows(G, {}, [0]));
    const over = (r.S2 as unknown as TheWorld).gameOver;
    expect(over).toMatchObject({ winner: 1, byConcession: true });
    expect(over?.byElimination).toBeUndefined();
    expect(r.text()).toMatch(/THE GAME IS DECIDED/);
  });
});
