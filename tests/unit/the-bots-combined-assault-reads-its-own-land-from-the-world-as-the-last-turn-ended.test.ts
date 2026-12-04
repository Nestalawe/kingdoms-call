// The combined assault (botPlanAssaults) asks which land a computer realm holds from its view of the world as the last
// turn ended (B-17bo, R-043): a hero stays out of an assault to hold a valuable province of his own that a seen rival
// host could take, or to help a threatened valuable province of his own beside him. Each case keeps the world as the
// turn does, then takes the land from the realm in the world as it stands, and asks again: an answer that follows the
// change is a read still on the saved game.
// Level 1 (unit): the assault planner called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botPlanAssaults } from '../../src/engine/bots/war.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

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
  const target = b.must(b.ring1[0], 'a province beside the middle');
  b.own(target, 1);
  b.hero({ player: 0, at: target }); // its own hero there: the host is in sight
  b.hero({ player: 1, at: target, troops: 2 });
  const pair = [b.hero({ player: 0, at: b.X, troops: 1 }), b.hero({ player: 0, at: b.X, troops: 1 })];
  return { b, pair };
}

/** Keeps the world as the turn does, takes `lost` from realm 0 in the saved game, then plans the assaults. */
function theHeroesSentAfterLosing(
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
    G,
    0,
    G.characters.filter((c) => pair.some((h) => h.id === c.id)),
    assigned,
  );
  return assigned.size;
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
});
