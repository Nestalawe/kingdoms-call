// The specialists' helpers in specialists.ts ask which land a computer realm holds from its view of the world as the
// last turn ended (B-17bp, R-043): a scout prefers unmapped ground of its own (botScoutTarget), and a hero with the
// Illusory school casts Invisibility only on his way into land that isn't his realm's (botCloakPre), and a hero with
// no mentor near walks home to train only while home is the realm's own (botTrainOrders). In a mage's work
// (botMageOrders, cases added by B-17bq): the cloak on the way to hex a rival general, the necromancer's battlefield
// dead, and the White mage's province to bless and the neighbours he weighs. Each case keeps
// the world as the turn does, then changes who holds the land in the world as it stands, and asks again: an answer
// that follows the change is a read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botCloakPre,
  botMageOrders,
  botRoleWork,
  botScoutTarget,
  botSpecialistRoles,
  botTrainOrders,
} from '../../src/engine/bots/specialists.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** The world as the engine takes it, kept as the last turn ended. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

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

  test('a White mage walks to bless a rich province its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces.forEach((p) => {
      p.tax = 0;
    });
    const rich = b.must(b.ring2[0], 'a province two away');
    rich.tax = 1000;
    b.X['_blessedTurn'] = 12; // where he stands already blessed this turn, so he has nothing to cast there
    b.own(b.X, 0);
    b.own(rich, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { white: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[rich.id], 'the rich province'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the White mage',
    );
    const orders = botMageOrders(G, 0, hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'To bless ' + rich.name),
      'he walks to bless the province its view shows as its own',
    ).toBe(true);
  });

  test("a White mage doesn't weigh a rich neighbour its view shows as not its own", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.world.provinces.forEach((p) => {
      p.tax = 0;
    });
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    // a province beside it, two away from the middle
    const rich = b.must(
      b.G.world.provinces.find((p) => b.nbrs(p).includes(ours) && !b.ring1.includes(p) && p !== b.X),
      'a province beside it, two away',
    );
    rich.tax = 1000;
    [b.X, ours].forEach((p) => {
      p['_blessedTurn'] = 12; // already blessed this turn, so he has nothing to cast where he stands
    });
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { white: 1, march: 1 } });
    const G = keptThen(b); // the rich province held by no realm as the last turn ended
    b.own(b.must(G.world.provinces[rich.id], 'the rich province'), 0); // taken after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the White mage',
    );
    const orders = botMageOrders(G, 0, hero, []) ?? [];
    expect(
      orders.filter((o) => o?.desc.startsWith('To bless')),
      'no walk to bless for the rich neighbour',
    ).toEqual([]);
  });

  test('a necromancer walks to the battlefield dead of a province its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const graves = b.must(b.ring1[0], 'a province beside the middle');
    b.must(b.G.players[0], 'realm 0')['_graveIntel'] = {
      [String(graves.id)]: { turn: 11, detail: null, detailTurn: null, detailPartial: false },
    };
    b.own(b.X, 0);
    b.own(graves, 0);
    const him = b.hero({ player: 0, at: b.X, skills: { necromancy: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[graves.id], 'the graves'), 1); // taken by a rival after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the necromancer',
    );
    const orders = botMageOrders(G, 0, hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'To the battlefield dead of ' + graves.name),
      'he walks to the dead of the province its view shows as its own',
    ).toBe(true);
  });

  test('a mage closing on a rival general in a province its view shows as not its own casts Invisibility', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const there = b.must(b.ring1[0], 'a province beside the middle');
    b.own(b.X, 0);
    b.own(there, 1); // the rival's as the last turn ended
    const general = b.hero({ player: 1, at: there, troops: 4 });
    b.hero({ player: 0, at: there }); // a hero of its own there, so the realm sees the general
    b.must(b.G.players[0], 'realm 0')['_botIntel'] = {
      generals: { [String(general.id)]: { turn: 11, player: 1, provId: there.id, units: 4, isKing: false } },
      heroes: {},
    };
    const him = b.hero({ player: 0, at: b.X, skills: { psychic: 2, illusory: 1, march: 1 } });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[there.id], 'the province beside'), 0); // taken by the realm after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the mage',
    );
    const orders = botMageOrders(G, 0, hero, []) ?? [];
    expect(
      orders.some((o) => o?.desc === 'Close on ' + general.name),
      'he closes on the general',
    ).toBe(true);
    expect(
      orders.some((o) => o?.action === 'cast_spell' && o.target === 'Invisibility'),
      'Invisibility on the way into land its view shows as not its own',
    ).toBe(true);
  });
});
