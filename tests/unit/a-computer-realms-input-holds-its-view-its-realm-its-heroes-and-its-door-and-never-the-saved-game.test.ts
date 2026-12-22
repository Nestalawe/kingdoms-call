// A computer realm's input (B-17cf, R-043): what one realm may read and write as it plans. It gives its seat, the
// turn, the game's difficulty and Safe Start settings, the map's size, its own record and its own living heroes as
// they stand when asked, its door (its own living heroes' orders, by hero, every other hero refused, the turn's orders
// read when asked), its view of the world its turn kept (made on the spot where no turn kept one), and never the saved
// game itself (B-17ck). The inputs the plan hands its passes (B-17cg): one for each computer realm, by seat, in
// the order of the seats it is given; and a pass's loop over them
// hands each realm its own input, in that order. A view asked through the input (intel.ts): its own realm's for its
// seat, none for another realm. The key the bots keep their memory of the turn by: one
// for every realm's input of a game, another for another game's state, with nothing in it to read; the turn's cache
// written through one realm's input is read through another's. Its own fallen heroes, and no other realm's.
// One staged world, two realms, every input written here; the view stood in by a function that names its realm.
//
// Level 1 (unit): theInputAComputerRealmPlansFrom and theInputsOfTheComputerRealms called directly; no turn runs and no die is cast. Not lower: the
// input is the lowest thing that holds these.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  theInputAComputerRealmPlansFrom,
  theInputsOfTheComputerRealms,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { botTurnCache, theViewARealmShowsTheComputerRealm } from '../../src/engine/bots/intel.ts';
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
  test('gives its seat, the turn, its own record and its living heroes, and no saved game', () => {
    const G = aStagedWorld();
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(input.seat).toBe(0);
    expect(input.turn).toBe(7);
    expect(input.realm()).toBe(G.players[0]);
    expect(input.heroes().map((c) => c.name)).toEqual(['Aldric']);
    expect(Object.values(input).includes(G), 'the saved game is none of its fields (B-17ck)').toBe(false);
  });
  test("gives the game's two settings the bots read: the computer realms' difficulty and the Safe Start", () => {
    const G = aStagedWorld();
    G.botDifficulty = 'easy';
    G.safeStart = true;
    const input = theInputAComputerRealmPlansFrom(G, 1);
    expect([input.theBotsDifficulty, input.theSafeStart]).toEqual(['easy', true]);
    G.safeStart = false;
    expect(theInputAComputerRealmPlansFrom(G, 1).theSafeStart).toBe(false);
  });
  test("gives the map's size, its columns and rows, and nothing else of the world", () => {
    const G = aStagedWorld();
    const theWorld: unknown = { cols: 12, rows: 9, provinces: [] };
    // a staged world holds only the fields this case reads
    G.world = theWorld as GameState['world'];
    expect(theInputAComputerRealmPlansFrom(G, 0).theMapsSize()).toEqual({ cols: 12, rows: 9 });
  });
  test("its door: its own living hero's orders, read and written; a rival's hero and a fallen one refused", () => {
    const G = aStagedWorld();
    const input = theInputAComputerRealmPlansFrom(G, 0);
    const aRivalsPlan: unknown = [{ action: 'move' }];
    // a staged plan holds only the field this case reads
    G.turnOrders = { '3': aRivalsPlan as null[] };
    expect(input.door.theOrdersOf(3), "a rival's hero: his orders refused").toBeUndefined();
    expect(input.door.writeTheOrdersOf(3, [null]), "a rival's hero: no order written").toBe(false);
    expect(G.turnOrders['3'], "the rival's orders as they were").toBe(aRivalsPlan);
    expect(input.door.writeTheOrdersOf(2, [null]), 'a fallen hero of its own: refused').toBe(false);
    // the passes replace the turn's orders: the door reads them when asked
    G.turnOrders = {};
    expect(input.door.writeTheOrdersOf(1, [null, null]), 'its own living hero: written').toBe(true);
    expect(G.turnOrders['1']).toEqual([null, null]);
    expect(input.door.theOrdersOf(1)).toEqual([null, null]);
  });
  test('reads its heroes when asked, so a hero who joins later is among them', () => {
    const G = aStagedWorld();
    const input = theInputAComputerRealmPlansFrom(G, 1);
    const joined: unknown = { id: 4, name: 'Dagny', player: 1, alive: true };
    // the staged hero holds only the fields the input reads
    G.characters.push(joined as GameState['characters'][number]);
    expect(input.heroes().map((c) => c.name)).toEqual(['Corwen', 'Dagny']);
  });
  test("makes its own realm's view on the spot where no turn kept the world (F-5), and gives the kept one where one did", () => {
    const G = aStagedWorld();
    const unkept = theInputAComputerRealmPlansFrom(G, 0);
    const madeOnTheSpot = unkept.view();
    expect(
      [madeOnTheSpot.realm, madeOnTheSpot.me.name, madeOnTheSpot.ownHeroes.map((c) => c.name)],
      'its own realm, its own heroes',
    ).toEqual([0, 'Northmarch', ['Aldric']]);
    expect(unkept.view(), 'the same view at a later ask').toBe(madeOnTheSpot);
    const theViewOf = (_world: GameState, realm: number): PlayerView => {
      const view: unknown = { theRealm: realm };
      // the stood-in view holds only the field this case reads
      return view as PlayerView;
    };
    keepTheWorldTheComputerRealmsPlanFrom(G, theViewOf);
    expect(theInputAComputerRealmPlansFrom(G, 1).view()).toEqual({ theRealm: 1 });
  });
  test("a view asked through the input: its own realm's for its seat, none for another realm", () => {
    const G = aStagedWorld();
    const theViewOf = (_world: GameState, realm: number): PlayerView => {
      const view: unknown = { theRealm: realm };
      // the stood-in view holds only the field this case reads
      return view as PlayerView;
    };
    keepTheWorldTheComputerRealmsPlanFrom(G, theViewOf);
    const input = theInputAComputerRealmPlansFrom(G, 0);
    expect(theViewARealmShowsTheComputerRealm(input, 0), 'its own seat').toEqual({ theRealm: 0 });
    expect(theViewARealmShowsTheComputerRealm(input, 1), "another realm's: none it can see").toBeNull();
  });

  test("the plan's inputs: one for each computer realm, by seat, in the order given; none for no seats", () => {
    const G = aStagedWorld();
    const theInputs = theInputsOfTheComputerRealms(G, new Set([1, 0]));
    expect([...theInputs.keys()], 'the seats, in the order given').toEqual([1, 0]);
    expect(
      [...theInputs].map(([seat, input]) => [input.seat === seat, input.realm() === G.players[seat]]),
      "each seat's own input",
    ).toEqual([
      [true, true],
      [true, true],
    ]);
    expect(theInputsOfTheComputerRealms(G, null).size, 'no seats: no inputs').toBe(0);
  });
  test("a pass's loop over the inputs: each realm handed its own input and seat, in the inputs' order", () => {
    const G = aStagedWorld();
    const planned: [number, number][] = [];
    eachComputerRealmPlansFromItsInputInItsSeat(theInputsOfTheComputerRealms(G, [1, 0]), (input, pi) => {
      planned.push([input.seat, pi]);
    });
    expect(planned).toEqual([
      [1, 1],
      [0, 0],
    ]);
  });
  test("carries the key the bots keep their memory of the turn by: one for a game's inputs, another for another game", () => {
    const G = aStagedWorld();
    const realm0 = theInputAComputerRealmPlansFrom(G, 0);
    const realm1 = theInputAComputerRealmPlansFrom(G, 1);
    expect(realm1.theGamesKeyForTheBotsMemory, 'one game: one key').toBe(realm0.theGamesKeyForTheBotsMemory);
    expect(
      theInputAComputerRealmPlansFrom(aStagedWorld(), 0).theGamesKeyForTheBotsMemory,
      "another game's state: another key",
    ).not.toBe(realm0.theGamesKeyForTheBotsMemory);
    expect(Object.keys(realm0.theGamesKeyForTheBotsMemory), 'nothing in it to read').toEqual([]);
    botTurnCache(realm0).met = { 1: true };
    expect(botTurnCache(realm1).met, "the turn's cache, written through one realm's input").toEqual({ 1: true });
  });
  test("gives its own fallen heroes, and no other realm's", () => {
    const G = aStagedWorld();
    expect(
      theInputAComputerRealmPlansFrom(G, 0)
        .theFallenHeroes()
        .map((c) => c.name),
    ).toEqual(['Berrin']);
    expect(theInputAComputerRealmPlansFrom(G, 1).theFallenHeroes()).toEqual([]);
  });
});
