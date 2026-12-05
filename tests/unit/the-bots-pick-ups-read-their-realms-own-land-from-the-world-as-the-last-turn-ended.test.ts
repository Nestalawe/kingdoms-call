// A computer realm's pick-ups in missions.ts ask which land the realm holds from its view of the world as the last turn
// ended (B-17bs, R-043): the surplus garrison a hero takes up where he stands (botPickupOrder, which the defenders'
// gather also asks), and the leaderless host a free hero walks to (botOrphanHostOrders). Each case keeps the world as
// the turn does, then changes who holds the province in the world as it stands, and asks again: an answer that
// follows the change is a read still on the saved game.
// Level 1 (unit): the helpers called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botOrphanHostOrders, botPickupOrder } from '../../src/engine/bots/missions.ts';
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
    unitName: `Men-at-Arms of the leaderless host ${String(k)}`,
  }));

describe("a computer realm's pick-ups read its own land from the world as the last turn ended", () => {
  test('a hero takes up the surplus garrison of a province its view shows as its own', () => {
    const b = aBoardWithNoLandOfItsOwn();
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    ours.garrisonArmies = men(5); // more than any garrison the province is meant to hold
    b.own(ours, 0); // the realm's only land as the last turn ended
    const him = b.hero({ player: 0, at: ours });
    const G = keptThen(b);
    const there = b.must(G.world.provinces[ours.id], 'the province beside');
    b.own(there, null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    expect(botPickupOrder(theInputAComputerRealmPlansFrom(G, 0), hero, there)?.action, 'he takes up the surplus').toBe(
      'pickup_army',
    );
  });

  test('a free hero walks to the leaderless host in a province its view shows as its own', () => {
    const b = aBoardWithNoLandOfItsOwn();
    const ours = b.must(b.ring1[0], 'a province beside the middle');
    ours.garrisonArmies = men(8); // a fallen commander's host, garrisoned here
    b.own(ours, 0); // the realm's only land as the last turn ended
    const him = b.hero({ player: 0, at: b.X });
    const G = keptThen(b);
    b.own(b.must(G.world.provinces[ours.id], 'the province beside'), null); // lost after the last turn ended
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    const orders = botOrphanHostOrders(theInputAComputerRealmPlansFrom(G, 0), hero, []);
    expect(
      orders?.some((o) => o?.action === 'pickup_army'),
      'he walks there and takes the host up',
    ).toBe(true);
  });
});
