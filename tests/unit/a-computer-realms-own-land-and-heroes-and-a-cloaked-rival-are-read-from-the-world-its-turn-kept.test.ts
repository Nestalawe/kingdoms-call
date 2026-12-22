// A computer realm's own land and the places its heroes stand are read from the world its turn kept as it loaded the
// save (B-17bh, R-043), not from the world as it stands when the bots plan; and in that kept world a rival hero who cast
// Invisibility in the turn just played is hidden, as the report step hides him in the realm's report. The provinces its
// spies saw are last turn's, which its report lists, whether the bots ask before the turn's start moves them aside (as
// the bots' diplomacy does) or after (B-17cm).
// One staged world, two realms with made-up names, every input written here: the world as turn 6 loads it, kept;
// then the live world changed (realm 0's home taken, its hero moved, as no turn's start does, so the two worlds part).
//
// Level 1 (unit): keepTheWorldTheComputerRealmsPlanFrom, theViewAComputerRealmPlansFrom and botIntel called directly,
// the whole engine loaded first; no turn runs and no die is cast (no seed reaches them). Not lower: the sets are worked
// out from the whole world, through the realm's view.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { botIntel } from '../../src/engine/bots/intel.ts';
import {
  keepTheWorldTheComputerRealmsPlanFrom,
  theViewAComputerRealmPlansFrom,
} from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const COLS = 6;
const ROWS = 5;
/** Realm 0's home, where its king stands and the cloaked rival waits. */
const ITS_HOME = 0;
/** Where realm 0's second hero stands as the turn loads. */
const ITS_HEROS_PROVINCE = 7;
/** Where that hero stands in the live world. */
const ELSEWHERE = 14;
/** Realm 1's hero who cast Invisibility in the turn just played (turn 5), standing in realm 0's home. */
const THE_CLOAKED_RIVAL = 4;
/** The province realm 0's spies saw two turns ago (turn 4), in its saved record of them as the turn loads. */
const SPIED_TWO_TURNS_AGO = 10;
/** The province its spies saw last turn (turn 5), which its report lists. */
const SPIED_LAST_TURN = 18;

const hero = (id: number, player: number, location: number, isKing = false) => ({
  id,
  name: `Hero ${String(id)}`,
  isKing,
  player,
  race: 'Human',
  alignment: 'Neutral',
  temper: 'Brave',
  skills: { melee: 3 },
  armies: [] as unknown[],
  items: [],
  location,
  alive: true,
  pay: 2,
});

/** A 6 × 5 world (province id = row × 6 + col) as turn 6 loads it. Realm 0 (Esterhold) holds 0, its king there and
 *  its hero 2 in 7; realm 1 (Varn) holds 29, its king there, and its hero 4 stands in 0, under an Invisibility he cast
 *  in turn 5. The two realms have met. */
function theWorldAsTheTurnLoadsIt(): GameState {
  const provinces = Array.from({ length: COLS * ROWS }, (_, id) => ({
    id,
    row: Math.floor(id / COLS),
    col: id % COLS,
    name: `Province ${String(id)}`,
    terrain: 'plain',
    tax: 5,
    race: 'Human',
    population: 1000,
    owner: id === ITS_HOME ? 0 : id === 29 ? 1 : null,
    features: [] as unknown[],
    npcArmies: 0,
    neutralDefenders: [] as unknown[],
    explored: 0,
    characters: [] as number[],
    armyTypes: ['Shieldwall Levies'],
    garrisonArmies: [] as unknown[],
    visitedBy: [] as number[],
    exploredBy: {},
  }));
  const characters = [
    hero(0, 0, ITS_HOME, true),
    hero(2, 0, ITS_HEROS_PROVINCE),
    hero(1, 1, 29, true),
    { ...hero(THE_CLOAKED_RIVAL, 1, ITS_HOME), _invisTurn: 5 },
  ];
  for (const c of characters) provinces[c.location]?.characters.push(c.id);
  const realm = (id: number, name: string, home: number) => ({
    id,
    name,
    color: id === 0 ? '#a00' : '#00a',
    alignment: 'Neutral',
    provinces: [home],
    homeProvinceId: home,
    consecratedProvIds: [],
    discoveries: [],
    _encountered: [1 - id],
  });
  // realm 0's spies: last turn's set, and the record from two turns ago that the turn's start overwrites
  const esterhold = {
    ...realm(0, 'Esterhold', ITS_HOME),
    _spiedProvincesThisTurn: [SPIED_LAST_TURN],
    _spiedProvincesLastTurn: [SPIED_TWO_TURNS_AGO],
  };
  const state = {
    turn: 6,
    world: { cols: COLS, rows: ROWS, provinces },
    players: [esterhold, realm(1, 'Varn', 29)],
    characters,
    relations: { '0-1': 'neutral' },
    turnOrders: {},
    heroGraveyard: [],
    mercenaries: [],
  };
  // made by hand with the fields the view and the bots' sets read, not a whole saved state
  return state as unknown as GameState;
}

/** The world kept as the turn loads it, then the live world changed: realm 0's home now realm 1's, its hero moved. */
function theLiveWorldPartedFromTheKeptOne(): GameState {
  const G = theWorldAsTheTurnLoadsIt();
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const home = G.world.provinces[ITS_HOME];
  const me = G.players[0];
  const second = G.characters.find((c) => c.id === 2);
  if (!home || !me || !second) throw new Error('the staged world lacks its home, its realm or its hero');
  // (plain numbers, as a save holds them)
  Object.assign(home, { owner: 1 });
  Object.assign(me, { provinces: [] });
  Object.assign(second, { location: ELSEWHERE });
  return G;
}

describe('a computer realm plans from the world its turn kept as it loaded the save', () => {
  test('the land it holds and where its heroes stand are the kept world’s, in the map’s and its heroes’ order', () => {
    const I = botIntel(theInputAComputerRealmPlansFrom(theLiveWorldPartedFromTheKeptOne(), 0), 0);
    expect([...I.owned], 'the land it holds').toEqual([ITS_HOME]);
    expect([...I.occupied], 'where its heroes stand').toEqual([ITS_HOME, ITS_HEROS_PROVINCE]);
  });

  test('a rival who cast Invisibility in the turn just played is hidden in its view, as in its report', () => {
    const view = theViewAComputerRealmPlansFrom(theLiveWorldPartedFromTheKeptOne(), 0);
    expect(
      view?.heroesItSees.map((h) => h.id),
      'the heroes it sees: the rival king beyond its sight is not among them, nor the cloaked one',
    ).toEqual([]);
  });

  test('the provinces its spies saw are last turn’s, asked before the turn’s start moves them aside or after', () => {
    /** The turn's start: last turn's set moved into the record, this turn's emptied. */
    const theTurnsStartMovesThemAside = (G: GameState) => {
      for (const p of G.players)
        Object.assign(p, { _spiedProvincesLastTurn: p._spiedProvincesThisTurn ?? [], _spiedProvincesThisTurn: [] });
    };
    const askedFirst = theWorldAsTheTurnLoadsIt();
    keepTheWorldTheComputerRealmsPlanFrom(askedFirst, playerView);
    const before = botIntel(theInputAComputerRealmPlansFrom(askedFirst, 0), 0);
    expect([...before.spied], 'asked before the turn’s start (the diplomacy’s moment)').toEqual([SPIED_LAST_TURN]);
    expect(before.sight.has(SPIED_TWO_TURNS_AGO), 'the province spied two turns ago, in sight').toBe(false);
    theTurnsStartMovesThemAside(askedFirst);
    expect(
      [...botIntel(theInputAComputerRealmPlansFrom(askedFirst, 0), 0).spied],
      'the answer kept for the plan',
    ).toEqual([SPIED_LAST_TURN]);
    const askedAfter = theWorldAsTheTurnLoadsIt();
    keepTheWorldTheComputerRealmsPlanFrom(askedAfter, playerView);
    theTurnsStartMovesThemAside(askedAfter);
    expect(
      [...botIntel(theInputAComputerRealmPlansFrom(askedAfter, 0), 0).spied],
      'asked only after the turn’s start',
    ).toEqual([SPIED_LAST_TURN]);
  });

  test('a second copy for one turn’s world is refused', () => {
    const G = theWorldAsTheTurnLoadsIt();
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    expect(() => {
      keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    }).toThrow(/already kept/);
  });
});
