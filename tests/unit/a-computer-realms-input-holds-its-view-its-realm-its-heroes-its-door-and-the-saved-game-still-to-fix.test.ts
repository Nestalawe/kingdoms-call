// A computer realm's input (B-17cf, R-043): what one realm may read and write as it plans. It gives its seat, the
// turn, its own record, its own living heroes as they stand when asked, the turn's orders as its door, its view of the
// world its turn kept (none where no turn kept one), and the saved game, kept only for the reads still to fix.
// One staged world, two realms, every input written here; the view stood in by a function that names its realm.
//
// Level 1 (unit): theInputAComputerRealmPlansFrom called directly; no turn runs and no die is cast. Not lower: the
// input is the lowest thing that holds these.
import { describe, expect, test } from 'vitest';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import type { PlayerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

/** A staged world: two realms, three heroes (realm 0 has one living and one fallen, realm 1 one living). */
function aStagedWorld(): GameState {
  const world: unknown = {
    turn: 7,
    players: [{ name: 'Northmarch' }, { name: 'Saltreach' }],
    characters: [
      { id: 1, name: 'Aldric', player: 0, alive: true },
      { id: 2, name: 'Berrin', player: 0, alive: false },
      { id: 3, name: 'Corwen', player: 1, alive: true },
    ],
    turnOrders: {},
    world: [],
  };
  // a staged world holds only the fields the input reads
  return world as GameState;
}

describe("a computer realm's input", () => {
  test('gives its seat, the turn, its own record, its living heroes, its door and the saved game', () => {
    const G = aStagedWorld();
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(input.seat).toBe(0);
    expect(input.turn).toBe(7);
    expect(input.realm).toBe(G.players[0]);
    expect(input.heroes().map((c) => c.name)).toEqual(['Aldric']);
    expect(input.door).toBe(G.turnOrders);
    expect(input.theSavedGameForTheReadsStillToFix).toBe(G);
  });
  test('reads its heroes when asked, so a hero who joins later is among them', () => {
    const G = aStagedWorld();
    const input = theInputAComputerRealmPlansFrom(G, 1);
    const joined: unknown = { id: 4, name: 'Dagny', player: 1, alive: true };
    // the staged hero holds only the fields the input reads
    G.characters.push(joined as GameState['characters'][number]);
    expect(input.heroes().map((c) => c.name)).toEqual(['Corwen', 'Dagny']);
  });
  test("has no view where no turn kept the world, and its own realm's view where one did", () => {
    const G = aStagedWorld();
    expect(theInputAComputerRealmPlansFrom(G, 0).view()).toBeNull();
    const theViewOf = (_world: GameState, realm: number): PlayerView => {
      const view: unknown = { theRealm: realm };
      // the stood-in view holds only the field this case reads
      return view as PlayerView;
    };
    keepTheWorldTheComputerRealmsPlanFrom(G, theViewOf);
    expect(theInputAComputerRealmPlansFrom(G, 1).view()).toEqual({ theRealm: 1 });
  });
});
