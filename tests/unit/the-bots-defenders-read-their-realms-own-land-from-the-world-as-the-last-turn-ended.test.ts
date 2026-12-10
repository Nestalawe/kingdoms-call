// A computer realm's defenders in specialists.ts ask which land the realm holds from its view of the world as the last
// turn ended (B-17bq, R-043): the posts a defender may take and the land each post's zone covers (botDefenderPost),
// the neighbour whose garrison he gathers, and the post he recruits at (botDefenderOrders). Each case keeps the world
// as the turn does, then changes who holds a province in the world as it stands, and asks again: an answer that
// follows the change is a read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
// And (R-277) a Good realm's post counts its ally's land in its zone, which its watch answers; a Neutral realm's not.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botDefenderOrders, botDefenderPost } from '../../src/engine/bots/specialists.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** A board on turn 12 where realm 0 holds nothing, so each case gives it only the land it names. */
function aBoardWithNoLandOfItsOwn(): BotBoard {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  return b;
}
/** The world as the engine takes it, kept as the last turn ended. */
function keptThen(b: BotBoard): GameState {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}
const men = (n: number) =>
  Array.from({ length: n }, (_, k) => ({
    type: 'Men-at-Arms',
    quality: 'Regular',
    race: 'Human',
    unitName: `Men-at-Arms of the watch ${String(k)}`,
  }));

describe("a computer realm's defenders read its own land from the world as the last turn ended", () => {
  test('a defender may take post in a province its view shows as its own', () => {
    const b = aBoardWithNoLandOfItsOwn();
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.own(ours, 0); // the realm's only land as the last turn ended
    const him = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the defender',
    );
    expect(
      botDefenderPost(theInputAComputerRealmPlansFrom(G, 0), hero, new Set())?.X.id,
      'the post its view shows as its own',
    ).toBe(ours.id);
  });

  test("a defender's post counts the land its view shows as its own in the post's zone", () => {
    const b = aBoardWithNoLandOfItsOwn();
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    b.X.tax = 1;
    ours.tax = 10000; // its worth outweighs everything else a post is scored by
    b.own(b.X, 0);
    b.own(ours, 0);
    const him = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the defender',
    );
    expect(
      botDefenderPost(theInputAComputerRealmPlansFrom(G, 0), hero, new Set())?.sc,
      "the post's worth counts the rich province",
    ).toBeGreaterThan(5000);
  });

  test("a Good realm's defender's post counts its ally's land in the post's zone, which his watch answers (R-277)", () => {
    const thePostsWorth = (creed: string) => {
      const b = aBoardWithNoLandOfItsOwn();
      const theAllys = b.must(b.ring1[0], 'a province beside the middle');
      b.X.tax = 1;
      theAllys.tax = 10000; // its worth outweighs everything else a post is scored by
      b.own(b.X, 0);
      b.own(theAllys, 2);
      b.must(b.G.players[0], 'realm 0')['alignment'] = creed;
      b.G.relations = { ...b.G.relations, '0-2': 'allied' };
      const him = b.hero({ player: 0, at: b.X });
      const G = keptThen(b);
      const hero = b.must(
        G.characters.find((c) => c.id === him.id),
        'the defender',
      );
      return botDefenderPost(theInputAComputerRealmPlansFrom(G, 0), hero, new Set())?.sc ?? 0;
    };
    expect({ good: thePostsWorth('Good') > 5000, neutral: thePostsWorth('Neutral') > 5000 }).toEqual({
      good: true,
      neutral: false,
    });
  });

  test("a defender at his post doesn't gather the garrison of a neighbour its view shows as not its own", () => {
    const b = aBoardWithNoLandOfItsOwn();
    const beside = b.must(b.ring1[0], 'a province beside the middle');
    beside.garrisonArmies = men(5); // well above what a defender leaves behind
    b.own(b.X, 0);
    const him = b.hero({ player: 0, at: b.X, troops: 2 });
    const G = keptThen(b); // the province beside held by no realm as the last turn ended
    b.own(b.must(G.world.provinces[beside.id], 'the province beside'), 0); // taken after it
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the defender',
    );
    const post = b.must(G.world.provinces[b.X.id], 'the middle province');
    const orders = botDefenderOrders(theInputAComputerRealmPlansFrom(G, 0), hero, [], { X: post, d: 0 }, null) ?? [];
    expect(
      orders.filter((o) => o?.desc.startsWith('Gather')),
      'no walk to gather the garrison beside',
    ).toEqual([]);
  });

  test('a defender at a post its view shows as its own recruits there', () => {
    const b = aBoardWithNoLandOfItsOwn();
    b.X['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    b.must(b.G.players[0], 'realm 0')['gold'] = 120;
    b.own(b.X, 0);
    const him = b.hero({ player: 0, at: b.X, troops: 2 });
    const G = keptThen(b);
    const post = b.must(G.world.provinces[b.X.id], 'the middle province');
    b.own(post, null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the defender',
    );
    const orders =
      botDefenderOrders(
        theInputAComputerRealmPlansFrom(G, 0),
        hero,
        [],
        { X: post, d: 0 },
        botLedger(theInputAComputerRealmPlansFrom(G, 0)),
      ) ?? [];
    expect(
      orders.some((o) => o?.action === 'recruit'),
      'he recruits at the post its view shows as its own',
    ).toBe(true);
  });
});
