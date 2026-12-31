// The route and role helpers ask which land a computer realm holds from its view of the world as the last turn ended
// (R-043): its home (botHomeId), how wide its realm is
// (botEmpireDiameter), whether a rival host stands on or beside its land (botUnderAttack), the garrison its home wants
// (botGarrisonTarget), its ports for ships and flyers (botCoastalPorts, botFlyerPorts) and whether the sea beside a port
// is worth taking (botSeaWorthTaking). Whether land is free to march through (botPassable) and whether a province
// borders open country (botIsEdge) take the realm's own land from its view's list of its own provinces, never from its
// map's memory, which can still name it holder of a province it lost. Each case keeps the world
// as the turn does, then takes the land from the realm in the world as it stands, and asks again: an answer that
// follows the change is a read still on the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  BOT_FLYING_TYPES,
  botCoastalPorts,
  botEmpireDiameter,
  botFlyerPorts,
  botGarrisonTarget,
  botHomeId,
  botIsEdge,
  botPassable,
  botRoles,
  botSeaWorthTaking,
  botUnderAttack,
} from '../../src/engine/bots/strategy.ts';
import { BOT_CARRIER_TYPES } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (a computer realm) holds only the middle province, its home, and one beside it; at war with realm 1, met. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  const beside = b.must(b.ring1[0], 'a province beside the middle');
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    }); // only the land below is its own
  b.own(b.X, 0);
  b.own(beside, 0);
  const realm = b.must(b.G.players[0], 'realm 0');
  realm['_encountered'] = [1];
  realm['homeProvinceId'] = b.X.id;
  return { b, beside };
}

/** The world as the turn keeps it, then the saved game itself. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

/** After the last turn ended: every province realm 0 held, lost. */
function allItsLandLost(b: ReturnType<typeof aBotBoard>, G: GameState) {
  G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
}

const theFirst = (types: ReadonlySet<string>) => [...types][0] ?? '';

describe("the route and role helpers read a computer realm's own land from the world as the last turn ended", () => {
  test('its home is the province its view shows as its own home', () => {
    const { b } = stage();
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), null); // its home lost
    expect(botHomeId(theInputAComputerRealmPlansFrom(G, 0)), 'its home').toBe(b.X.id);
  });

  test('with no home of its own, its richest province is the one its view shows as its own', () => {
    const { b, beside } = stage();
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = -1;
    beside.tax = 3;
    b.X.tax = 1;
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[beside.id], 'the province beside'), null); // the richer one lost
    expect(botHomeId(theInputAComputerRealmPlansFrom(G, 0)), 'its richest').toBe(beside.id);
  });

  test('its realm is as wide as the land its view shows as its own', () => {
    const { b } = stage();
    const G = keptThen(b);
    allItsLandLost(b, G);
    expect(botEmpireDiameter(theInputAComputerRealmPlansFrom(G, 0)), 'how wide').toBe(1);
  });

  test('a rival host at war on land its view shows as its own is an attack, and its home wants a garrison', () => {
    const { b, beside } = stage();
    b.own(beside, null); // its home its only land: no land of its own beside the host
    b.hero({ player: 0, at: b.X }); // its own hero there: the rival host is in sight
    b.hero({ player: 1, at: b.X, troops: 3 });
    const G = keptThen(b);
    allItsLandLost(b, G);
    expect(botUnderAttack(theInputAComputerRealmPlansFrom(G, 0)), 'under attack').toBe(true);
    expect(
      botGarrisonTarget(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[b.X.id]),
      'its home garrison',
    ).toBeGreaterThan(0);
  });

  test('a rival host at war beside land its view shows as its own is an attack', () => {
    const { b, beside } = stage();
    const outside = b.must(
      b.ring2.find((p) => b.nbrs(beside).includes(p)),
      'a province beside its land, outside the middle ring',
    );
    b.hero({ player: 0, at: outside }); // its own hero there: the rival host is in sight
    b.hero({ player: 1, at: outside, troops: 3 });
    const G = keptThen(b);
    allItsLandLost(b, G);
    expect(botUnderAttack(theInputAComputerRealmPlansFrom(G, 0)), 'under attack').toBe(true);
  });

  test('its ports for ships and for flyers are the land its view shows as its own', () => {
    const { b } = stage();
    b.X['armyTypes'] = [theFirst(BOT_CARRIER_TYPES), theFirst(BOT_FLYING_TYPES)];
    const G = keptThen(b);
    allItsLandLost(b, G);
    expect(
      botCoastalPorts(theInputAComputerRealmPlansFrom(G, 0)).map((p) => p.id),
      'its ports for ships',
    ).toContain(b.X.id);
    expect(
      botFlyerPorts(theInputAComputerRealmPlansFrom(G, 0)).map((p) => p.id),
      'its ports for flyers',
    ).toContain(b.X.id);
  });

  test('the sea beside its only port is not worth taking where its view shows that sea as its own', () => {
    const { b } = stage();
    b.X['armyTypes'] = [theFirst(BOT_CARRIER_TYPES)];
    const sea = b.must(b.ring1[1], 'a province beside the middle');
    sea.terrain = 'sea';
    b.own(sea, 0);
    b.ring1
      .filter((p) => p !== sea)
      .forEach((p) => {
        p.terrain = 'plain';
      });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[sea.id], 'the sea'), null); // after the last turn ended: the sea lost
    expect(botSeaWorthTaking(theInputAComputerRealmPlansFrom(G, 0)), 'worth taking').toBe(false);
  });

  test('a small court wants no admiral while its view shows land of its own on an open border', () => {
    const { b, beside } = stage();
    b.X['armyTypes'] = [theFirst(BOT_CARRIER_TYPES)];
    b.must(
      b.ring1.find((p) => p !== beside),
      'a province beside the middle',
    ).terrain = 'sea';
    b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, naval: 0, spy: 0 } });
    b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 0, march: 0, naval: 3, spy: 0 } });
    const G = keptThen(b);
    allItsLandLost(b, G);
    botRoles(theInputAComputerRealmPlansFrom(G, 0));
    expect(
      G.characters.filter((c) => c._botRole === 'admiral').map((c) => c.id),
      'no admiral',
    ).toEqual([]);
  });

  // Why three: in six seeded games of computer realms the seas stood unclaimed to turn 10, because a realm named its
  // admiral only once four heroes served it; in the games people played, a third of a person's captures were seas.
  test('a court of three heroes names its best sailor admiral once there is sea worth taking', () => {
    const { b, beside } = stage();
    b.X['armyTypes'] = [theFirst(BOT_CARRIER_TYPES)];
    b.must(
      b.ring1.find((p) => p !== beside),
      'a province beside the middle',
    ).terrain = 'sea';
    b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, naval: 0, spy: 0 } });
    const theSailor = b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 0, march: 0, naval: 3, spy: 0 } });
    b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 0, march: 0, naval: 2, spy: 0 } });
    const G = keptThen(b);
    botRoles(theInputAComputerRealmPlansFrom(G, 0));
    expect(
      G.characters.filter((c) => c._botRole === 'admiral').map((c) => c.id),
      'its admiral',
    ).toEqual([theSailor.id]);
  });
});

describe("marching and the border read a computer realm's own land from its view's list, not its map's memory (B-17co)", () => {
  /** A province out of realm 0's sight whose every neighbour is out of its sight too; it and its neighbours remembered
   *  as realm 0's own on turn 8, though realm 1 holds them all. */
  function stageTheLandItLost() {
    const { b } = stage();
    const nearX = new Set([b.X, ...b.ring1].map((p) => p.id));
    const lost = b.must(
      b.G.world.provinces.find(
        (p) => p.terrain !== 'sea' && !nearX.has(p.id) && !b.nbrs(p).some((q) => nearX.has(q.id)),
      ),
      'a land province whose neighbours are all out of sight',
    );
    const memory: Record<string, unknown> = {};
    [lost, ...b.nbrs(lost)].forEach((p) => {
      b.own(p, 1);
      memory[String(p.id)] = { turn: 8, terrain: 'plain', owner: 0, tax: 2, armyTypes: [] };
    });
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = memory;
    return { b, lost };
  }

  test('a province its map remembers as its own but its view no longer lists is not free to march through', () => {
    const { b, lost } = stageTheLandItLost();
    const G = keptThen(b);
    expect(
      botPassable(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[lost.id]),
      'the lost province, not passable',
    ).toBe(false);
    expect(
      botPassable(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[b.X.id]),
      'its own province, as its view lists it',
    ).toBe(true);
  });

  test('a province it lost and has visited is held by whom its view names: an ally now holds it, so it is free to march through', () => {
    const { b, lost } = stageTheLandItLost();
    b.own(lost, 2);
    b.G.relations['0-2'] = THE_STATES_TWO_REALMS_STAND_IN.allied; // realm 2, realm 0's ally, met
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
    lost['visitedBy'] = [0];
    const G = keptThen(b);
    expect(
      botPassable(theInputAComputerRealmPlansFrom(G, 0), 0, G.world.provinces[lost.id]),
      "the lost province, its ally's now: passable",
    ).toBe(true);
  });

  test('a province among land it lost borders open country', () => {
    const { b, lost } = stageTheLandItLost();
    const G = keptThen(b);
    const at = b.must(G.world.provinces[lost.id], 'the lost province');
    expect(botIsEdge(theInputAComputerRealmPlansFrom(G, 0), at), 'its lost neighbours are open country').toBe(true);
  });

  test('where no turn kept the world, the view its input makes on the spot no longer lists the lost land, as a kept one (F-5)', () => {
    const { b, lost } = stageTheLandItLost();
    const G = b.state();
    upgradeGameState(G);
    const at = b.must(G.world.provinces[lost.id], 'the lost province');
    expect(botPassable(theInputAComputerRealmPlansFrom(G, 0), 0, at), 'the lost province, not passable').toBe(false);
    expect(botIsEdge(theInputAComputerRealmPlansFrom(G, 0), at), 'its lost neighbours are open country').toBe(true);
  });
});
