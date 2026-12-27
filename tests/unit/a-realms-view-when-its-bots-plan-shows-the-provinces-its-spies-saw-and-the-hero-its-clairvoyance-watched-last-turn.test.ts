// A realm's view when its bots plan shows what its report showed (R-043): the provinces its spies saw last turn, their
// neighbours, and the hero its Clairvoyance watched, though the turn's start has moved the spied provinces to last
// turn's list and cleared the Clairvoyance by then; a province it never saw stays out of view. R-043's whole-game test
// (tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts)
// reads every view through the same helper, its one route to the world a view is read from, so the reading before each
// turn and the rebuild after its start are pinned here, on a world staged by hand, not by the luck of its games.
// One staged world, two realms with made-up names, every input written here: the world turn 6 starts from, read by the
// helper; then the turn's start (movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan) on it; then
// realm 0's view of the helper's world.
//
// Level 1 (unit): the helper (tests/lib/the-world-as-a-realms-report-was-built-from-its-spies-and-clairvoyance.ts), the
// turn's start and playerView called directly, the whole engine loaded first; no die is cast (no seed reaches them).
// Not lower: what the view shows is worked out from the whole world, after the turn's start has changed it.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan } from '../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theWorldsAsEachRealmsReportWasBuilt } from '../lib/the-world-as-a-realms-report-was-built-from-its-spies-and-clairvoyance.ts';

const COLS = 6;
const ROWS = 5;
/** Realm 0's own province (its king stands there). */
const ITS_HOME = 0;
/** The province realm 0's spies saw last turn (turn 5). */
const SPIED_LAST_TURN = 15;
/** The six provinces next to it: two in row 1, two beside it in row 2, two in row 3. */
const THE_PROVINCES_NEXT_TO_IT = [8, 9, 14, 16, 20, 21];
/** Where realm 1's hero stands whom realm 0's Clairvoyance watched last turn. */
const WATCHED_HEROS_PROVINCE = 27;
const WATCHED_HERO = 3;
/** A province realm 0 never saw, nor any province next to one it saw. */
const NEVER_SEEN = 3;

const hero = (id: number, player: number, location: number, isKing = false) => ({
  id,
  name: `Hero ${String(id)}`,
  isKing,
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
});

/** A 6 × 5 world (province id = row × 6 + col) at the end of turn 5, the world turn 6 starts from (the turn counter
 *  already reads 6). Realm 0 (Esterhold) holds 0, its king there; this turn its spies saw 15 and its Clairvoyance
 *  watched realm 1's hero 3 in 27, as its report shows. Realm 1 (Varn) holds 29. */
function theWorldTheTurnStartsFrom(): GameState {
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
    _hadBattleThisTurn: false,
  }));
  const characters = [hero(0, 0, ITS_HOME, true), hero(1, 1, 29, true), hero(WATCHED_HERO, 1, WATCHED_HEROS_PROVINCE)];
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
  const state = {
    turn: 6,
    world: { cols: COLS, rows: ROWS, provinces },
    players: [
      {
        ...realm(0, 'Esterhold', ITS_HOME),
        _spiedProvincesThisTurn: [SPIED_LAST_TURN],
        _spiedProvincesLastTurn: [],
        _clairCharThisTurn: WATCHED_HERO,
      },
      realm(1, 'Varn', 29),
    ],
    characters,
    relations: { '0-1': 'neutral' },
    turnOrders: {},
    heroGraveyard: [],
    mercenaries: [],
  };
  // made by hand with the fields the view and the turn's start read, not a whole saved state
  return state as unknown as GameState;
}

/** Turn 6 started on the world turn 5 left, read by the helper first: the helper and the world as its bots plan. */
function theTurnStarted() {
  const world = theWorldTheTurnStartsFrom();
  const asEachReportWasBuilt = theWorldsAsEachRealmsReportWasBuilt();
  asEachReportWasBuilt.beforeTheTurnPlays(world);
  const G = structuredClone(world);
  // the turn's context this stage reads, made by hand
  const turnContext = {
    G,
    movePoints: {},
    seaMovePoints: {},
    seaMoveActive: {},
    seaCap: {},
    moveMax: {},
    seaMoveMax: {},
    _distCache: new Map(),
    whatTheSavesUpgradeFound: { lairsRenamed: 0, guardiansCut: 0 },
  } as unknown as TurnContext;
  movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan(turnContext);
  return { asEachReportWasBuilt, G };
}

describe("a realm's view when its bots plan shows what its report showed of its spies' work last turn", () => {
  test("the turn's start moves the spied province aside and clears the Clairvoyance (the world the bots plan on)", () => {
    const { G } = theTurnStarted();
    const view = playerView(G, 0);
    expect(view.provinces.find((p) => p.id === SPIED_LAST_TURN)?.seen.spied, 'the spied province').toBe(false);
    expect(view.watchedByClairvoyance, 'the watched hero').toBeNull();
  });

  test('the province its spies saw last turn, and those next to it, are in view; one never seen is not', () => {
    const { asEachReportWasBuilt, G } = theTurnStarted();
    const view = playerView(asEachReportWasBuilt.theWorldAsItsReportShowed(G, 0), 0);
    const at = (id: number) => view.provinces.find((p) => p.id === id);
    expect(at(SPIED_LAST_TURN)?.seen.spied, 'the province its spies saw last turn').toBe(true);
    expect(
      view.provinces.filter((p) => p.seen.nextToSpied).map((p) => p.id),
      'the provinces next to it (row 2 of the map, column 3), as the report showed them',
    ).toEqual(THE_PROVINCES_NEXT_TO_IT);
    expect(
      Object.values(at(NEVER_SEEN)?.seen ?? { missing: true }).some(Boolean),
      'a province it never saw stays out of view',
    ).toBe(false);
  });

  test('the hero its Clairvoyance watched last turn is in view, where he stands', () => {
    const { asEachReportWasBuilt, G } = theTurnStarted();
    const view = playerView(asEachReportWasBuilt.theWorldAsItsReportShowed(G, 0), 0);
    expect(view.watchedByClairvoyance?.hero.id, 'the hero its Clairvoyance watched').toBe(WATCHED_HERO);
    expect(
      view.provinces.find((p) => p.id === WATCHED_HEROS_PROVINCE)?.seen.watchedHeroThere,
      'the province he stands in',
    ).toBe(true);
  });

  test("another realm's view is left as it stands", () => {
    const { asEachReportWasBuilt, G } = theTurnStarted();
    expect(playerView(asEachReportWasBuilt.theWorldAsItsReportShowed(G, 0), 1), "realm 1's view").toEqual(
      playerView(G, 1),
    );
  });

  test('the helper refuses a turn whose world it never read', () => {
    const { asEachReportWasBuilt, G } = theTurnStarted();
    expect(() => asEachReportWasBuilt.theWorldAsItsReportShowed({ ...G, turn: G.turn + 1 }, 0)).toThrow(
      /no reading of turn 7/,
    );
  });
});
