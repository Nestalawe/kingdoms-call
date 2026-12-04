// The specialists' helpers in specialists.ts ask which land a computer realm holds from its view of the world as the
// last turn ended (B-17bp, R-043): a scout prefers unmapped ground of its own (botScoutTarget), and a hero with the
// Illusory school casts Invisibility only on his way into land that isn't his realm's (botCloakPre), and a hero with
// no mentor near walks home to train only while home is the realm's own (botTrainOrders). Each case keeps
// the world as the turn does, then changes who holds the land in the world as it stands, and asks again: an answer
// that follows the change is a read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botCloakPre,
  botRoleWork,
  botScoutTarget,
  botSpecialistRoles,
  botTrainOrders,
} from '../../src/engine/bots/specialists.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

describe("the specialists' helpers read a computer realm's own land from the world as the last turn ended", () => {
  test('a scout picks the unmapped province beside him that its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    // the last of its neighbours by id: without its own ground's worth it would lose a tie to an earlier one
    const ours = b.must([...b.ring1].sort((p, q) => q.id - p.id)[0], 'a province beside the middle');
    const race = ours['race'];
    [...b.ring1, ...b.ring2].forEach((p) => {
      p['race'] = race; // the same race all round, so wild ground weighs alike
      p['exploredBy'] = {}; // and none of it mapped
    });
    b.X['exploredBy'] = { 0: 100 }; // where he stands is mapped
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { exploration: 2, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the scout',
    );
    const target = botScoutTarget(G, 0, hero, 3);
    expect(target?.X.id, 'the province its view shows as its own').toBe(ours.id);
  });

  test('a hero of the Illusory school walking into land its view shows as its own casts no Invisibility', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { illusory: 1, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const there = b.must(G.world.provinces[ours.id], 'the province beside');
    b.own(there, null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    expect(botCloakPre(G, 0, hero, [], there), 'no Invisibility on the way into its own land').toEqual([]);
  });

  test("a hero with no mentor near doesn't walk home to train while its view shows home as not its own", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const home = b.must(b.ring2[0], 'a province two away');
    b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = home.id;
    // no other land of its own: its home is then the only province botHomeId could name, and botHomeId asks the view
    // too (B-17bo), so this case now holds through both checks
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    const him = b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView); // home held by no realm as the last turn ended
    b.own(b.must(G.world.provinces[home.id], 'home'), 0); // taken back after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    const orders = botTrainOrders(G, 0, hero, [], 'melee', 'training');
    expect(
      orders.filter((o) => o?.action === 'move'),
      'no walk home',
    ).toEqual([]);
  });

  test('the court wants a scout while its view shows land of its own still unmapped', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.X['exploredBy'] = { 0: 100 }; // the middle mapped
    ours['exploredBy'] = {}; // the one beside it not
    b.own(b.X, 0);
    b.own(ours, 0);
    b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const court = botSpecialistRoles(G, 0);
    expect(court.want['scout'], 'a scout wanted for the unmapped province').toBeGreaterThan(0);
  });

  test('a master scout charts the unmapped province beside him that its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.ring1.forEach((p) => {
      b.own(p, 1); // the rest of the ring a rival's
    });
    b.X['exploredBy'] = { 0: 100 }; // the middle mapped
    ours['exploredBy'] = {};
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { explorer: 7, march: 1 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), 1); // taken by the rival after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the scout',
    );
    const orders = botRoleWork(G, 0, hero, [], 'scout', null) ?? [];
    expect(
      orders.some((o) => o?.action === 'chart_unknown' && o.target === String(ours.id)),
      'he charts the province its view shows as its own',
    ).toBe(true);
  });
});
