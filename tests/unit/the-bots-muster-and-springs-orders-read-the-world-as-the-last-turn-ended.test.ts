// The muster and Spring's orders ask which land a computer realm holds from its view of the world as the last turn ended
// (B-17bn, R-043): the hosts a Flood could pin (botPins), the muster's weighing of a garrison where a host stands, the
// safe step a hero falls back to (botSafeStep; an ally's province there as its map shows the holder, B-17cb), the levy a hero leaving raises into its garrison (botGarrisonLevy) and
// how short an own province is of defenders (botDefenceNeed); and a general's attack target softened in Spring where
// its map shows another holding it (B-17cb). Each case keeps the world as the
// turn does, then changes the world as it stands, and asks again: an answer that follows the change is a read still on
// the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botGarrisonLevy, botPins, botSafeStep, runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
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

  test("a hero falls back into an ally's province beside him as its map shows the holder, not as it stands (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [2];
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    const theAllys = b.must(b.ring1[0], 'a province beside the middle');
    b.own(theAllys, 2);
    b.hero({ player: 0, at: b.X, troops: 2 });
    // its hero saw the province beside him held by its ally as the last turn ended: its memory
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = {
      [String(theAllys.id)]: { turn: 11, terrain: 'plain', owner: 2, tax: 1, armyTypes: [] },
    };
    const G = keptThen(b);
    // after the last turn ended: the ally's province lost to no one
    b.own(b.must(G.world.provinces[theAllys.id], "the ally's province"), null);
    expect(botSafeStep(G, 0, b.must(G.world.provinces[b.X.id], 'the middle province'), null)?.N.id, 'the step').toBe(
      theAllys.id,
    );
  });

  test("a caster softens a general's attack target held by another as its map shows the holder (B-17cb)", () => {
    const { b } = stage();
    const target = b.must(b.ring1[2], 'a province beside the middle');
    b.own(target, 1);
    const general = b.hero({ player: 0, at: b.X, troops: 2 });
    const mage = b.hero({ player: 0, at: b.X, skills: { illusory: 1, melee: 1 } });
    const G = keptThen(b);
    Object.assign(G.turnOrders, {
      [general.id]: [
        { action: 'move', target: String(target.id), extra: '', desc: 'Attack ' + target.name },
        null,
        null,
        null,
        null,
      ],
      [mage.id]: [null, null, null, null, null],
    });
    // after the last turn ended: the target, held by realm 1 then, now held by no realm
    b.own(b.must(G.world.provinces[target.id], 'the target'), null);
    runBotPhaseOne(G, new Set([0]), 'order');
    expect(JSON.stringify(G.turnOrders[mage.id] ?? []), 'Illusory Terrain over the target').toContain(
      `"extra":"${String(target.id)}"`,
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
  test('a Flood may pin a rival host on its border, where its view shows the land beside the host as its own', () => {
    const { b } = stage();
    const target = b.must(b.ring1[1], 'a province beside the middle');
    const caster = b.hero({ player: 0, at: b.X, skills: { elemental: 1, melee: 1 } });
    b.hero({ player: 0, at: target }); // an unarmed hero of its own there: the rival host is in sight
    b.hero({ player: 1, at: target, troops: 3 });
    const G = keptThen(b);
    // after the last turn ended: all its land lost
    G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    expect(botPins(G, 0).get(target.id), 'its caster pins the host').toBe(caster.id);
  });

  test('a Flood never pins a rival host on land its view shows as its own', () => {
    const { b, beside } = stage();
    b.hero({ player: 0, at: b.X, skills: { elemental: 1, melee: 1 } });
    b.hero({ player: 0, at: beside }); // an unarmed hero of its own there: the rival host is in sight
    b.hero({ player: 1, at: beside, troops: 3 });
    const G = keptThen(b);
    // after the last turn ended: the province where the rival host stands lost
    b.own(b.must(G.world.provinces[beside.id], 'the province beside'), null);
    expect(botPins(G, 0).has(beside.id), 'no pin on its own land').toBe(false);
  });

  test('the muster weighs the garrison of a province its view shows as its own: a host there with it holds', () => {
    const { b } = stage();
    const other = b.must(b.ring1[1], 'a province beside the middle');
    b.own(other, 0); // somewhere to step back to
    b.X.tax = 0;
    const company = { type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'Men-at-Arms' };
    b.X.garrisonArmies = [1, 2, 3, 4, 5, 6, 7, 8].map(() => ({ ...company }));
    const host = b.hero({ player: 0, at: b.X, troops: 1 });
    const enemyAt = b.must(b.ring1[2], 'a province beside the middle');
    b.hero({ player: 0, at: enemyAt }); // an unarmed hero of its own there: the rival host is in sight
    b.hero({ player: 1, at: enemyAt, troops: 4 });
    const G = keptThen(b);
    Object.assign(G.turnOrders, { [host.id]: [null, null, null, null, null] });
    // after the last turn ended: the middle province, where the host and the garrison stand, lost
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), null);
    runBotPhaseOne(G, new Set([0]), 'muster');
    expect(JSON.stringify(G.turnOrders[host.id]), 'it holds').not.toContain('Withdraw');
  });
});
