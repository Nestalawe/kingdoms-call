// The muster and Spring's orders ask which land a computer realm holds from its view of the world as the last turn ended
// (R-043): the hosts a Flood could pin (botPins), the muster's weighing of a garrison where a host stands, the
// safe step a hero falls back to (botSafeStep; an ally's province there as its map shows the holder), the levy a hero leaving raises into its garrison (botGarrisonLevy) and
// how short an own province is of defenders (botDefenceNeed); and a general's attack target softened in Spring where
// its map shows another holding it, Spring's feint and second front, and the safe step's worth, each by the holder and
// wealth its map shows. Each case keeps the world as the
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
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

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
    expect(
      botSafeStep(theInputAComputerRealmPlansFrom(G, 0), b.must(G.world.provinces[b.X.id], 'the middle province'), null)
        ?.N.id,
      'the step',
    ).toBe(beside.id);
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
    expect(
      botSafeStep(theInputAComputerRealmPlansFrom(G, 0), b.must(G.world.provinces[b.X.id], 'the middle province'), null)
        ?.N.id,
      'the step',
    ).toBe(theAllys.id);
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
    runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'order');
    expect(JSON.stringify(G.turnOrders[mage.id] ?? []), 'Illusory Terrain over the target').toContain(
      `"extra":"${String(target.id)}"`,
    );
  });

  test('a hero leaving a province its view shows as its own raises its garrison', () => {
    const { b } = stage();
    // Human people, whatever the seed gave the middle: Orcish people raise no Human company for a realm not Neutral
    b.X['race'] = 'Human';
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
    const levy = botGarrisonLevy(
      theInputAComputerRealmPlansFrom(G, 0),
      him,
      b.must(G.world.provinces[b.X.id], 'the middle province'),
      botLedger(theInputAComputerRealmPlansFrom(G, 0)),
    );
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
      botDefenceNeed(theInputAComputerRealmPlansFrom(G, 0), b.must(G.world.provinces[b.X.id], 'the middle province')),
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
    expect(botPins(theInputAComputerRealmPlansFrom(G, 0)).get(target.id), 'its caster pins the host').toBe(caster.id);
  });

  test('a Flood never pins a rival host on land its view shows as its own', () => {
    const { b, beside } = stage();
    b.hero({ player: 0, at: b.X, skills: { elemental: 1, melee: 1 } });
    b.hero({ player: 0, at: beside }); // an unarmed hero of its own there: the rival host is in sight
    b.hero({ player: 1, at: beside, troops: 3 });
    const G = keptThen(b);
    // after the last turn ended: the province where the rival host stands lost
    b.own(b.must(G.world.provinces[beside.id], 'the province beside'), null);
    expect(botPins(theInputAComputerRealmPlansFrom(G, 0)).has(beside.id), 'no pin on its own land').toBe(false);
  });

  test('the muster weighs the garrison of a province its view shows as its own: a host there with it holds', () => {
    const { b } = stage();
    const other = b.must(b.ring1[1], 'a province beside the middle');
    b.own(other, 0); // somewhere to step back to
    b.X.tax = 0;
    const company = { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'Men-at-Arms' };
    b.X.garrisonArmies = [1, 2, 3, 4, 5, 6, 7, 8].map(() => ({ ...company }));
    const host = b.hero({ player: 0, at: b.X, troops: 1 });
    const enemyAt = b.must(b.ring1[2], 'a province beside the middle');
    b.hero({ player: 0, at: enemyAt }); // an unarmed hero of its own there: the rival host is in sight
    b.hero({ player: 1, at: enemyAt, troops: 4 });
    const G = keptThen(b);
    Object.assign(G.turnOrders, { [host.id]: [null, null, null, null, null] });
    // after the last turn ended: the middle province, where the host and the garrison stand, lost
    b.own(b.must(G.world.provinces[b.X.id], 'the middle province'), null);
    runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'muster');
    expect(JSON.stringify(G.turnOrders[host.id]), 'it holds').not.toContain('Withdraw');
  });

  /** Spring's feint, as the turn's plan meets it: realm 0's general of four companies in province S of its own, his
   *  attack on its rival's province beside it (t1), a hero at his side; beside both, a province of the rival (Xf) where
   *  a rival host of fourteen stands in its sight; beside S and Xf, a province of the rival to feint on (A). The
   *  realms are Neutral and Human and the province attacked is of wealth 2, whatever the seed's world made them: a
   *  general whose host beats that province's defenders and the rival host together needs no feint, and a realm's race
   *  and alignment and the province's wealth weigh in that. The world is kept as the turn does, `after` changes the
   *  world as it stands, then Spring's orders are written. */
  function theFeintAfter(after: (G: ReturnType<typeof keptThen>, at: { Xf: number; A: number }) => void) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    for (const realm of b.G.players) Object.assign(realm, { alignment: 'Neutral', race: 'Human' });
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
    const t1 = b.X;
    const S = b.must(b.ring1[0], 'a province beside the middle');
    const Xf = b.must(
      b.ring1.find((p) => p !== S && b.nbrs(S).includes(p)),
      'a province beside the middle and S',
    );
    const A = b.must(
      b.ring2.find((p) => b.nbrs(S).includes(p) && b.nbrs(Xf).includes(p)),
      'a province beside S and Xf',
    );
    b.own(t1, 1);
    b.own(Xf, 1);
    b.own(A, 1);
    b.own(S, 0);
    t1.tax = 2;
    const general = b.hero({ player: 0, at: S, troops: 4, skills: { melee: 2, tactical: 4, march: 1 } });
    const hero = b.hero({ player: 0, at: S });
    b.hero({ player: 1, at: Xf, troops: 14 });
    const eyes = b.hero({ player: 0, at: Xf }); // its eyes on the rival host
    let toward = '';
    for (const p of b.nbrs(S)) if (p === t1) toward = String(t1.id);
    const G = keptThen(b);
    after(G, { Xf: Xf.id, A: A.id });
    Object.assign(G.turnOrders, {
      [general.id]: [{ action: 'move', target: toward, extra: '', desc: 'Attack ' + t1.name }, null, null, null, null],
      [hero.id]: [null, null, null, null, null],
      [eyes.id]: [null, null, null, null, null],
    });
    runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'order');
    return JSON.stringify(G.turnOrders[hero.id] ?? []);
  }

  test("a feint goes to a province beside its general that its map shows as the rival host's realm's (B-17cb)", () => {
    expect(
      theFeintAfter(() => undefined),
      'the feint, the world as kept',
    ).toContain('Feint on');
    // after the last turn ended: the feint's ground lost by the rival to no realm
    expect(
      theFeintAfter((G, at) => {
        const ground = G.world.provinces[at.A];
        if (ground) ground.owner = null;
      }),
      'the feint',
    ).toContain('Feint on');
  });

  test("a feint draws a rival host standing on land its map shows as its realm's (B-17cb)", () => {
    // after the last turn ended: the rival host's province lost by the rival to no realm
    expect(
      theFeintAfter((G, at) => {
        const theHosts = G.world.provinces[at.Xf];
        if (theHosts) theHosts.owner = null;
      }),
      'the feint',
    ).toContain('Feint on');
  });

  test('a second front goes to the province beside its general richest as its picture of them holds them (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
    const t1 = b.X;
    t1.tax = 1;
    const S = b.must(b.ring1[0], 'a province beside the middle');
    // two provinces of the rival beside S, the one richer than the other as the last turn ended; the rest of S's
    // neighbours its own
    const [richer, poorer] = b.nbrs(S).filter((p) => p !== t1);
    b.nbrs(S).forEach((p) => {
      b.own(p, 0);
    });
    b.own(t1, 1);
    b.own(S, 0);
    b.own(b.must(richer, 'a province beside S'), 1);
    b.own(b.must(poorer, 'another province beside S'), 1);
    b.must(richer, 'the richer').tax = 6;
    b.must(poorer, 'the poorer').tax = 4;
    const general = b.hero({ player: 0, at: S, troops: 6, skills: { melee: 2, tactical: 4, march: 1 } });
    const hero = b.hero({ player: 0, at: S });
    const G = keptThen(b);
    // after the last turn ended: the wealth runs the other way
    b.must(G.world.provinces[b.must(richer, 'the richer').id], 'the richer').tax = 4;
    b.must(G.world.provinces[b.must(poorer, 'the poorer').id], 'the poorer').tax = 6;
    Object.assign(G.turnOrders, {
      [general.id]: [
        { action: 'move', target: String(t1.id), extra: '', desc: 'Attack ' + t1.name },
        null,
        null,
        null,
        null,
      ],
      [hero.id]: [null, null, null, null, null],
    });
    runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'order');
    expect(JSON.stringify(G.turnOrders[hero.id] ?? []), 'the second front').toContain(
      `Attack ${b.must(richer, 'the richer').name} (second front)`,
    );
  });

  test('a hero falls back to the richer of two provinces of its own as its view gives their wealth (B-17cb)', () => {
    const { b, beside } = stage();
    const other = b.must(
      b.ring1.find((p) => p !== beside),
      'another province beside the middle',
    );
    b.own(other, 0);
    beside.tax = 6;
    other.tax = 1;
    b.hero({ player: 0, at: b.X, troops: 2 });
    const G = keptThen(b);
    // after the last turn ended: the wealth runs the other way
    b.must(G.world.provinces[beside.id], 'the province beside').tax = 1;
    b.must(G.world.provinces[other.id], 'the other province').tax = 6;
    expect(
      botSafeStep(theInputAComputerRealmPlansFrom(G, 0), b.must(G.world.provinces[b.X.id], 'the middle province'), null)
        ?.N.id,
      'the step',
    ).toBe(beside.id);
  });
});
