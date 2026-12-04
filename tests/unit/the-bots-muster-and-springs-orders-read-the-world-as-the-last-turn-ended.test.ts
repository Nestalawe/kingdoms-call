// The muster and Spring's orders ask which land a computer realm holds from its view of the world as the last turn ended
// (B-17bn, R-043): the safe step a hero falls back to (botSafeStep), the levy a hero leaving raises into its garrison
// (botGarrisonLevy) and how short an own province is of defenders (botDefenceNeed). Each case keeps the world as the
// turn does, then changes the world as it stands, and asks again: an answer that follows the change is a read still on
// the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botGarrisonLevy, botSafeStep } from '../../src/engine/bots/phase-one.ts';
import { botDefenceNeed, botLedger } from '../../src/engine/bots/strategy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (a computer realm) holds the middle province and one beside it; it has met realm 1, at war with it. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  const beside = b.must(b.ring1[0], 'a province beside the middle');
  b.own(b.X, 0);
  b.own(beside, 0);
  b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
  return { b, beside };
}

/** The world as the turn keeps it, then the saved game itself. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

describe("the muster's and Spring's checks of a computer realm's own land read the world as the last turn ended", () => {
  test('a hero falls back into a province beside him that its view shows as its own', () => {
    const { b, beside } = stage();
    b.hero({ player: 0, at: b.X, troops: 2 });
    const G = keptThen(b);
    // after the last turn ended: the province beside him lost
    b.own(b.must(G.world.provinces[beside.id], 'the province beside'), null);
    expect(botSafeStep(G, 0, b.must(G.world.provinces[b.X.id], 'the middle province'), null)?.N.id, 'the step').toBe(
      beside.id,
    );
  });

  test('a hero leaving a province its view shows as its own raises its garrison', () => {
    const { b } = stage();
    b.X['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    const leaving = b.hero({ player: 0, at: b.X, troops: 2 });
    b.must(b.G.players[0], 'realm 0')['gold'] = 120;
    const G = keptThen(b);
    // after the last turn ended: the province he leaves lost
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), null);
    const him = b.must(
      G.characters.find((c) => c.id === leaving.id),
      'the hero leaving',
    );
    const levy = botGarrisonLevy(G, 0, him, b.must(G.world.provinces[b.X.id], 'the middle province'), botLedger(G, 0));
    expect(levy?.desc, 'the levy').toContain('the enemy is at hand');
  });

  test('an own province with a rival host at war beside it, and none to hold it, is short of defenders', () => {
    const { b, beside } = stage();
    b.hero({ player: 0, at: beside }); // its own hero beside: the rival host there is in sight
    b.hero({ player: 1, at: beside, troops: 3 });
    const G = keptThen(b);
    // after the last turn ended: the middle province lost
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), null);
    expect(
      botDefenceNeed(G, b.must(G.world.provinces[b.X.id], 'the middle province'), 0),
      'short of defenders',
    ).toBeGreaterThan(0);
  });
});
