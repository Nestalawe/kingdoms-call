// The march's helpers in war.ts ask which land a computer realm holds from its view of the world as the last turn
// ended (B-17bo, R-043): the lair a hero goes to clear lies in land of his own beside him (botLairDir). The case keeps
// the world as the turn does, then takes the land from the realm in the world as it stands, and asks again: an answer
// that follows the change is a read still on the saved game.
// Level 1 (unit): the helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botLairDir } from '../../src/engine/bots/war.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

describe("the march's helpers read a computer realm's own land from the world as the last turn ended", () => {
  test('a hero goes to clear a lair it found in land beside him that its view shows as its own', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    const beside = b.must(b.ring1[0], 'a province beside the middle');
    b.own(b.X, 0);
    b.own(beside, 0);
    beside['features'] = [{ name: 'An Empty Barrow', cleared: false, discoveredBy: [0] }]; // no guardian
    const him = b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const there = b.must(G.world.provinces[beside.id], 'the province beside');
    b.own(there, null); // after the last turn ended: the province with the lair lost
    const here = b.must(G.world.provinces[b.X.id], 'the middle province');
    const hero = b.must(
      G.characters.find((c) => c.id === him.id),
      'the hero',
    );
    const toward = botLairDir(theInputAComputerRealmPlansFrom(G, 0), here, hero);
    expect(toward, 'a way to the lair').toBeGreaterThanOrEqual(0);
  });
});
