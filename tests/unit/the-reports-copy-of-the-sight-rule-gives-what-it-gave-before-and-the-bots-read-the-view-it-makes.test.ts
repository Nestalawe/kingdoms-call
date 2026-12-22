// The report's copy of the sight rule gives what it gave before, and the bots read the view it makes (B-06bw: the sets
// both read come from one rule in src/engine/sight/; since F-5 the bots' sets are those of the realm's view).
// One staged world, two realms with made-up names, every input written here; on it, each copy's province sets and
// heroes are asserted as each gave them on the base, in the order each set holds them:
// - the report's copy: playerView (src/engine/sight/what-each-realm-may-see-of-the-world.ts) for realm 0, its sets, each
//   province's flags, the heroes it lists and the dead it knows of;
// - the bots' copy: what a bot realm knows (botIntel, src/engine/bots/intel.ts), its sets, and the heroes it accounts
//   for (it reads them from its view, so it keeps no context for the hero rule). No turn kept this world, so the realm's input makes its view on the spot
//   (F-5, a maintainer's answer of 7 December): the bots' sets are those of that view, the report's own (its land as
//   its record lists it, its spies' province of the turn the world ended with, the heroes the report lists).
// A change to either copy, or to the rule both read, fails a case.
//
// Level 1 (unit): the two functions called directly on a world made here, on the engine's modules (the whole engine
// loaded first); no turn runs and no die is cast (no seed reaches them). Not lower: each set is worked out from the
// whole world.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { botIntel, botSeesChar } from '../../src/engine/bots/intel.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const TURN = 6;
const COLS = 6;
const ROWS = 4;

const hero = (id: number, player: number | null, location: number, extra: Record<string, unknown> = {}) => ({
  id,
  name: `Hero ${String(id)}`,
  isKing: false,
  player,
  race: 'Human',
  alignment: 'Neutral',
  temper: 'Brave',
  skills: { melee: 3, spy: 1 },
  armies: [] as unknown[],
  items: [],
  location,
  alive: true,
  pay: 2,
  ...extra,
});
const army = () => ({ type: 'Shieldwall Levies', quality: 'Average', race: 'Human', unitName: 'Old Guard' });

/** A 6 × 4 world (province id = row × 6 + col; the map wraps east to west). Realm 0 (Esterhold): its `provinces`
 *  list 7; the provinces' `owner` names it in 7 and 2; its king stands in 7, a hero of its own in 12 (on the west edge),
 *  another fell long ago in 22; `visitedBy` names it in 3; its `_provMemory` holds 10; its `_spiedProvincesThisTurn`
 *  holds 14 and its `_spiedProvincesLastTurn` 21; its `_clairCharThisTurn` names realm 1's hero in 19. Realm 1 (Varn)
 *  holds 3 and 21; its heroes stand in 19, 13, 15, 20 and 23; a wanderer stands in 17. The two realms are at war; five
 *  graves lie in 7, 12, 14, 21 and 0. With `aThirdHeroOfItsOwn`, a third hero of realm 0 stands in 8. With
 *  `watchFires` (B-09c1, R-274), the two realms stand at war (realm 0 is Good), its `_provMemory` holds 9 too (2 off its
 *  land), and a hero of realm 1 leading a company stands there, Melee 3 his best. */
function stagedWorld({ aThirdHeroOfItsOwn = false, watchFires = false } = {}): GameState {
  const provinces = Array.from({ length: COLS * ROWS }, (_, id) => ({
    id,
    row: Math.floor(id / COLS),
    col: id % COLS,
    name: `Province ${String(id)}`,
    terrain: 'plain',
    tax: 5,
    race: 'Human',
    population: 1000,
    owner: null as number | null,
    features: [] as unknown[],
    npcArmies: 0,
    neutralDefenders: [] as unknown[],
    explored: 0,
    characters: [] as number[],
    armyTypes: ['Shieldwall Levies'],
    garrisonArmies: [] as unknown[],
    visitedBy: [] as number[],
    exploredBy: {},
    _hadBattleThisTurn: false,
  }));
  const at = (id: number) => {
    const p = provinces[id];
    if (!p) throw new Error(`no province ${String(id)}`);
    return p;
  };
  const characters = [
    hero(0, 0, 7, { isKing: true, armies: [army()] }),
    hero(1, 0, 12),
    hero(2, 0, 22, { alive: false }),
    hero(3, 1, 19),
    hero(4, 1, 13, { armies: [army()] }),
    hero(5, 1, 15),
    hero(6, 1, 20),
    hero(7, 1, 23),
    hero(8, null, 17, { alignment: 'Good' }),
    ...(aThirdHeroOfItsOwn ? [hero(9, 0, 8)] : []),
    ...(watchFires ? [hero(10, 1, 9, { armies: [army()] })] : []),
  ];
  for (const c of characters) at(c.location).characters.push(c.id);
  Object.assign(at(7), { owner: 0, garrisonArmies: [army()] });
  Object.assign(at(2), { owner: 0 });
  Object.assign(at(3), { owner: 1, visitedBy: [0] });
  Object.assign(at(21), { owner: 1 });
  const memory = {
    turn: 2,
    phase: 3,
    name: 'Province 10',
    terrain: 'hills',
    race: 'Human',
    tax: 3,
    armyTypes: [],
    features: [],
    owner: null,
    ownerName: null,
    ownerColor: null,
    isHomeCapitalOfOwner: false,
  };
  const players = [
    {
      id: 0,
      name: 'Esterhold',
      color: '#a00',
      alignment: 'Good',
      provinces: [7],
      homeProvinceId: 7,
      consecratedProvIds: [],
      _spiedProvincesThisTurn: [14],
      _spiedProvincesLastTurn: [21],
      _provMemory: watchFires ? { '10': memory, '9': { ...memory, name: 'Province 9' } } : { '10': memory },
      _clairCharThisTurn: 3,
      discoveries: [],
      _encountered: [1],
    },
    {
      id: 1,
      name: 'Varn',
      color: '#00a',
      alignment: 'Neutral',
      provinces: [3, 21],
      homeProvinceId: 3,
      consecratedProvIds: [],
      discoveries: [],
      _encountered: [0],
    },
  ];
  const grave = (id: number, location: number) => ({
    id,
    name: `Grave ${String(id)}`,
    player: 1,
    race: 'Human',
    alignment: 'Neutral',
    temper: 'Brave',
    skills: { melee: 4 },
    isKing: false,
    killedOnTurn: 2,
    location,
    served: [1],
    _releasedBy: null,
  });
  const state = {
    turn: TURN,
    world: { cols: COLS, rows: ROWS, provinces },
    players,
    characters,
    relations: { '0-1': watchFires ? 'enemy' : 'neutral' },
    heroGraveyard: [grave(30, 7), grave(31, 12), grave(32, 14), grave(33, 21), grave(34, 0)],
    mercenaries: [],
  };
  // made by hand with the fields the two copies read, not a whole saved state
  return state as unknown as GameState;
}

/** The province ids whose flag is true, in the world's order. */
function whereTrue(
  view: ReturnType<typeof playerView>,
  flag: keyof ReturnType<typeof playerView>['provinces'][number]['seen'],
) {
  return view.provinces.filter((p) => p.seen[flag]).map((p) => p.id);
}

describe("the report's copy of the sight rule", () => {
  test("the report's copy gives the sets it gave before, in the same order", () => {
    const view = playerView(stagedWorld(), 0);
    expect(
      {
        owned: [...view.sight.owned],
        visited: [...view.sight.visited],
        heroThere: [...view.sight.heroThere],
        spied: [...view.sight.spied],
        nextToSpied: [...view.sight.nextToSpied],
      },
      "the report's sets",
    ).toEqual({
      owned: [7],
      visited: [3],
      heroThere: [7, 12],
      spied: [14],
      nextToSpied: [7, 8, 13, 15, 19, 20],
    });
  });

  test("the report's copy gives each province the flags it gave before", () => {
    const view = playerView(stagedWorld(), 0);
    const flags = [
      'owned',
      'visited',
      'nextToOwnedOrVisited',
      'heroThere',
      'spied',
      'nextToSpied',
      'nextToOwned',
      'watchedHeroThere',
    ] as const;
    expect(Object.fromEntries(flags.map((f) => [f, whereTrue(view, f)])), "the report's flags").toEqual({
      owned: [7],
      visited: [3],
      nextToOwnedOrVisited: [1, 2, 4, 6, 8, 9, 13, 14],
      heroThere: [7, 12],
      spied: [14],
      nextToSpied: [7, 8, 13, 15, 19, 20],
      nextToOwned: [1, 2, 6, 8, 13, 14],
      watchedHeroThere: [19],
    });
  });

  test("the report's copy gives the heroes and the dead it gave before", () => {
    const view = playerView(stagedWorld(), 0);
    expect(
      {
        heroesItSees: view.heroesItSees.map((h) => h.id),
        heroesBesideItsOwn: view.heroesBesideItsOwn.map((h) => h.id),
        theDeadItKnowsOf: view.theDeadItKnowsOf.map((g) => g.id),
      },
      "the report's heroes and dead",
    ).toEqual({ heroesItSees: [3, 4, 5, 6], heroesBesideItsOwn: [], theDeadItKnowsOf: [30, 31, 32] });
  });
});

describe("the bots' copy of the sight rule", () => {
  test("the bots' copy gives the sets its view gives, in the view's order", () => {
    const I = botIntel(theInputAComputerRealmPlansFrom(stagedWorld(), 0), 0);
    expect(
      {
        owned: [...I.owned],
        occupied: [...I.occupied],
        spied: [...I.spied],
        sight: [...I.sight],
        border: [...I.border],
        remembered: [...I.remembered],
        visited: [...I.visited],
        known: [...I.known],
      },
      "the bots' sets",
    ).toEqual({
      owned: [7],
      occupied: [7, 12],
      spied: [14],
      sight: [7, 12, 14],
      // R-237: the map's bordering provinces (next to its land, or next to a province it spied), in the map's order
      border: [1, 2, 6, 8, 13, 15, 19, 20],
      remembered: [10, 3],
      visited: [3],
      known: [7, 12, 14, 1, 2, 6, 8, 13, 15, 19, 20, 10, 3],
    });
  });

  test("the bots' copy accounts for the heroes its view shows", () => {
    const G = stagedWorld();
    expect(
      G.characters.filter((c) => botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, c)).map((c) => c.id),
      "the heroes the bots' copy accounts for",
    ).toEqual([0, 1, 3, 4, 5, 6]);
  });

  test("the bots' copy accounts for the hero its view's watch-fires show (B-09c1, R-274), as the report's copy lists him", () => {
    const G = stagedWorld({ watchFires: true });
    const view = playerView(G, 0);
    expect(
      {
        withinTheWatchFires: whereTrue(view, 'withinTheWatchFires'),
        heroesItSees: view.heroesItSees.map((h) => [h.id, h.topSkill ?? null]),
        theBots: G.characters.filter((c) => botSeesChar(theInputAComputerRealmPlansFrom(G, 0), 0, c)).map((c) => c.id),
      },
      "the report's copy and the bots', with the watch-fires",
    ).toEqual({
      withinTheWatchFires: [9],
      heroesItSees: [
        [3, null],
        [4, null],
        [5, null],
        [6, null],
        [10, { skill: 'melee', level: 3 }],
      ],
      theBots: [0, 1, 3, 4, 5, 6, 10],
    });
  });

  test("the bots' copy gives the sets its view gives, with a third hero of its own", () => {
    const I = botIntel(theInputAComputerRealmPlansFrom(stagedWorld({ aThirdHeroOfItsOwn: true }), 0), 0);
    expect(
      { occupied: [...I.occupied], sight: [...I.sight], border: [...I.border] },
      "the bots' sets, with a third hero",
    ).toEqual({
      occupied: [7, 12, 8],
      sight: [7, 12, 8, 14],
      border: [1, 2, 6, 13, 15, 19, 20],
    });
  });

  test('R-237: beside a hero of its own beyond its land is not bordering, unless it spied the province he stands in', () => {
    // its hero in 12 stands two provinces from its land (7); the provinces beside him alone (11, 17, 18 and 23) are
    // bordering only once it has spied 12 too
    const besideHimAlone = [11, 17, 18, 23];
    const bordering = (spied: number[]) => {
      const G = stagedWorld();
      const realm0 = G.players[0];
      if (realm0) realm0._spiedProvincesThisTurn = spied;
      const { border } = botIntel(theInputAComputerRealmPlansFrom(G, 0), 0);
      return besideHimAlone.filter((id) => border.has(id));
    };
    expect([bordering([14]), bordering([14, 12])]).toEqual([[], besideHimAlone]);
  });
});
