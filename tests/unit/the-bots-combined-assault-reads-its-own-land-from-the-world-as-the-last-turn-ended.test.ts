// The combined assault (botPlanAssaults) asks which land a computer realm holds from its view of the world as the last
// turn ended (B-17bo, R-043): a hero stays out of an assault to hold a valuable province of his own that a seen rival
// host could take, or to help a threatened valuable province of his own beside him; and it finds and ranks its targets by
// the holder and wealth its map shows, seen now or as last seen (B-17cb). Each case keeps the world as the
// turn does, then takes the land from the realm in the world as it stands, and asks again: an answer that follows the
// change is a read still on the saved game.
// Level 1 (unit): the assault planner called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botPlanAssaults } from '../../src/engine/bots/war.ts';
import { whetherTheProvinceIsItsOwnAsItsViewShows } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 staged Dwarven and Neutral, whatever the seed dealt it: a hero of one company of a Human realm takes the
 *  target alone (each Human company counts for more), so the planner would leave it to him and send no pair. */
function aRealmWhoseHeroesTakeNoProvinceAlone(b: ReturnType<typeof aBotBoard>) {
  const realm0 = b.must(b.G.players[0], 'realm 0');
  realm0['race'] = 'Dwarven';
  realm0['alignment'] = 'Neutral';
}

/** Realm 0 (a computer realm), at war with realm 1 and holding no land yet; two of its heroes of one company each stand
 *  in the middle province, beside a province of realm 1 held by a small seen host: together they could take it, alone
 *  neither. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
  // (realm 1 of no creed that strengthens its defence: a Good realm's host on its own province fights ×1.5 since
  // B-09b, Shield of the Realm, and the two would no longer be enough)
  b.must(b.G.players[1], 'realm 1')['alignment'] = 'Neutral';
  aRealmWhoseHeroesTakeNoProvinceAlone(b);
  const target = b.must(b.ring1[0], 'a province beside the middle');
  b.own(target, 1);
  b.hero({ player: 0, at: target }); // its own hero there: the host is in sight
  b.hero({ player: 1, at: target, troops: 2 });
  const pair = [b.hero({ player: 0, at: b.X, troops: 1 }), b.hero({ player: 0, at: b.X, troops: 1 })];
  return { b, pair };
}

/** Realm 0 (a computer realm), at war with realm 1, holding no land; two of its heroes of one company each stand in the
 *  middle province. Only they stand beside the provinces `remembered` names (a place in the middle ring, and its wealth
 *  as last seen), so its map shows each as its memory last saw it, held by realm 1; in the world, no realm holds them. */
function aRivalsLandRememberedBesideTwoHeroes(remembered: readonly (readonly [number, number])[]) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
  aRealmWhoseHeroesTakeNoProvinceAlone(b);
  b.must(b.G.players[0], 'realm 0')['_provMemory'] = Object.fromEntries(
    remembered.map(([at, tax]) => [
      String(b.must(b.ring1[at], 'a province beside the middle').id),
      { turn: 11, terrain: 'plain', owner: 1, tax, armyTypes: [] },
    ]),
  );
  const pair = [b.hero({ player: 0, at: b.X, troops: 1 }), b.hero({ player: 0, at: b.X, troops: 1 })];
  return { b, pair };
}

/** Keeps the world as the turn does, takes `lost` from realm 0 in the saved game, then plans the assaults: the heroes
 *  sent, and the province each was sent to. */
function theAssaultsPlannedAfterLosing(
  b: ReturnType<typeof aBotBoard>,
  pair: readonly { readonly id: number }[],
  lost: { readonly id: number },
) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  b.own(b.must(G.world.provinces[lost.id], 'the province lost'), null);
  G.turnOrders = {};
  const assigned = new Set<number>();
  botPlanAssaults(
    theInputAComputerRealmPlansFrom(G, 0),
    G.characters.filter((c) => pair.some((h) => h.id === c.id)),
    assigned,
  );
  return {
    sent: assigned.size,
    targets: pair.map((h) => /"target":"(\d+)"/.exec(JSON.stringify(G.turnOrders[h.id] ?? []))?.[1]),
  };
}

/** Keeps the world as the turn does, takes `lost` from realm 0 in the saved game, then plans the assaults. */
function theHeroesSentAfterLosing(
  b: ReturnType<typeof aBotBoard>,
  pair: readonly { readonly id: number }[],
  lost: { readonly id: number },
) {
  return theAssaultsPlannedAfterLosing(b, pair, lost).sent;
}

describe("the combined assault reads a computer realm's own land from the world as the last turn ended", () => {
  test('heroes stay to hold their home, which its view shows as its own, from a seen rival host beside it', () => {
    const { b, pair } = stage();
    b.own(b.X, 0);
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = b.X.id;
    const watch = b.must(b.ring1[1], 'another province beside the middle');
    b.own(watch, 1);
    b.hero({ player: 0, at: watch }); // its own hero there: the host is in sight
    b.hero({ player: 1, at: watch, troops: 8 });
    expect(theHeroesSentAfterLosing(b, pair, b.X), 'heroes sent to the assault').toBe(0);
  });

  test('heroes stay to help a threatened home beside them, which its view shows as its own', () => {
    const { b, pair } = stage();
    b.own(b.X, 0);
    b.X.tax = 0; // the middle province is not worth holding for itself
    const home = b.must(
      b.ring1.find((p) => p !== b.ring1[0]),
      'a province beside the middle',
    );
    b.own(home, 0);
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = home.id;
    const threat = b.must(
      b.nbrs(home).find((p) => p !== b.X && !b.ring1.includes(p)),
      'a province beside the home, outside the middle ring',
    );
    b.hero({ player: 0, at: threat }); // its own hero there: the host is in sight
    b.hero({ player: 1, at: threat, troops: 8 });
    expect(theHeroesSentAfterLosing(b, pair, home), 'heroes sent to the assault').toBe(0);
  });

  test('without land of its own to hold, the two heroes go to the assault together', () => {
    const { b, pair } = stage();
    expect(theHeroesSentAfterLosing(b, pair, b.X), 'heroes sent to the assault').toBe(2);
  });

  test("two heroes assault a province beside them that its map shows as a rival's, as last seen (B-17cb)", () => {
    const { b, pair } = aRivalsLandRememberedBesideTwoHeroes([[0, 4]]);
    expect(theHeroesSentAfterLosing(b, pair, b.must(b.ring2[0], 'a far province')), 'heroes sent').toBe(2);
  });

  test('two heroes rank the remembered targets beside them by their wealth as last seen (B-17cb)', () => {
    const { b, pair } = aRivalsLandRememberedBesideTwoHeroes([
      [0, 6],
      [1, 4],
    ]);
    const [richer, poorer] = [b.must(b.ring1[0], 'the first target'), b.must(b.ring1[1], 'the second target')];
    // in the world, the wealth runs the other way
    richer.tax = 1;
    poorer.tax = 6;
    expect(theAssaultsPlannedAfterLosing(b, pair, b.must(b.ring2[0], 'a far province')).targets, 'the targets').toEqual(
      [String(richer.id), String(richer.id)],
    );
  });
});

describe('the land a computer realm holds, as its view shows it, read through its input (B-17cg)', () => {
  test('with the world kept, its view decides, not the holder as he stands now; with none kept, the holder does', () => {
    const { b } = stage();
    const held = b.must(b.ring1[0], 'a province beside the middle');
    b.own(held, 0);
    const G = b.state();
    upgradeGameState(G);
    const unkept = theInputAComputerRealmPlansFrom(G, 0);
    const heldNow = b.must(G.world.provinces[held.id], 'the province held');
    expect(whetherTheProvinceIsItsOwnAsItsViewShows(unkept, heldNow), 'no world kept: the holder').toBe(true);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(heldNow, 1);
    const kept = theInputAComputerRealmPlansFrom(G, 0);
    expect(whetherTheProvinceIsItsOwnAsItsViewShows(kept, heldNow), 'lost this turn, still its own in its view').toBe(
      true,
    );
    expect(whetherTheProvinceIsItsOwnAsItsViewShows(kept, null)).toBe(false);
    expect(whetherTheProvinceIsItsOwnAsItsViewShows(theInputAComputerRealmPlansFrom(G, 1), heldNow), 'realm 1').toBe(
      false,
    );
  });
});
