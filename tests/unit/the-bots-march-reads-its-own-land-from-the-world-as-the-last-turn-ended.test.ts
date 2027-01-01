// The march (runBotMovement) asks which land a computer realm holds from its view of the world as the last turn ended
// (R-043): the muster, the garrison left behind, holding a threatened Rich province, a general's stop to
// recruit and where he goes to, an unarmed hero's walk to raise levies and where to, a fighter running down an unarmed
// rival (before a lair his realm knows where he stands, KD-982), and the fleet left in harbour. Each case plays the march twice on the same seeded board:
// once as the turn kept it, once after the saved game has taken its land from the realm (all of it, or the province the
// case names, which its ally holds from then on), both off the province and off the realm's own list. A realm's orders
// that differ between the two follow the saved game, not its view. Two more cases change the world as it stands
// after the turn kept it: a spy makes for a rival's capital as its map shows the crown, and a raider cloaks himself
// before land its map shows as a rival's.
// Level 1 (unit): the march called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the march reads a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { BOT_CARRIER_TYPES } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { aCopyMadeThroughJson } from '../../src/engine/rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { RealmIndexSchema, type RealmIndex } from '../../src/schemas/ids-of-provinces-heroes-and-realms.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type ABoard = ReturnType<typeof aBotBoard>;
const LEVIES = ['Shieldwall Levies', 'Yeoman Longbows'];

/** Realm 0 (a computer realm) holds only the middle province, its home, and the ring round it; at war with realm 1. */
function aBoard(): ABoard {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  b.ring1.forEach((p) => {
    b.own(p, 0);
    p['armyTypes'] = [];
  });
  b.X['armyTypes'] = [];
  const realm = b.must(b.G.players[0], 'realm 0');
  realm['_encountered'] = [1];
  realm['homeProvinceId'] = b.X.id;
  realm['gold'] = 400;
  return b;
}

/** Realm 0 Druidic, whatever creed the seed dealt it: the heroes of a Neutral realm who lead no companies buy unclaimed
 *  land by Trade Pact before any other errand. */
function itsHeroesBuyNoLand(b: ABoard): void {
  b.must(b.G.players[0], 'realm 0')['alignment'] = 'Druidic';
}

/** Realm 0's land an island, the second ring sea, and every other land province its ally's (realm 2): no enemy, no
 *  unclaimed land and no frontier for a general to march to, so nothing goes before the muster. */
function itsLandIsAnIslandAndAnAllyHoldsTheRest(b: ABoard): void {
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied };
  b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
  b.ring2.forEach((p) => {
    p.terrain = 'sea';
  });
  b.G.world.provinces
    .filter((p) => p.terrain !== 'sea' && p !== b.X && !b.ring1.includes(p))
    .forEach((p) => {
      b.own(p, 2);
    });
}

/** Realm 0's orders from the march on `G`, after the turn kept its world and the saved game then took from the realm
 *  each province of its that `isLost` names, for `theNewOwner` to hold. */
function theOrders(
  b: ABoard,
  G: GameState,
  isLost: (provId: number) => boolean,
  theNewOwner: RealmIndex | null,
  duel: boolean,
) {
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.world.provinces
    .filter((p) => p.owner === 0 && isLost(p.id))
    .forEach((p) => {
      p.owner = theNewOwner;
    });
  const realm = b.must(G.players[0], 'realm 0');
  realm.provinces = realm.provinces.filter((id) => !isLost(id));
  G.turnOrders = {};
  kcRng.seed(SEED); // the same dice for both plays
  runBotMovement(
    theInputsOfTheComputerRealms(G, new Set([0])),
    duel ? { duelSim: () => ({ win: 0.95, felled: 0 }) } : {},
  );
  return JSON.stringify(G.characters.filter((c) => c.player === 0).map((c) => G.turnOrders[String(c.id)] ?? null));
}

/** Realm 0's orders as the turn kept the world, and once the saved game took its land: all of it, or `theOneLostToItsAlly`
 *  (realm 2 holds that one). */
function theOrdersBothWays(
  setUp: (b: ABoard) => void,
  duel = false,
  theOneLostToItsAlly?: (b: ABoard) => { id: number },
) {
  const b = aBoard();
  setUp(b);
  const G = b.state();
  upgradeGameState(G);
  const theSame = aCopyMadeThroughJson(G);
  const isLost = (provId: number) => theOneLostToItsAlly === undefined || theOneLostToItsAlly(b).id === provId;
  const theNewOwner = theOneLostToItsAlly === undefined ? null : RealmIndexSchema.parse(2);
  return {
    kept: theOrders(b, G, () => false, null, duel),
    lost: theOrders(b, theSame, isLost, theNewOwner, duel),
  };
}

describe("the march reads a computer realm's own land from the world as the last turn ended", () => {
  test('a general musters in his own province before he marches', () => {
    const both = theOrdersBothWays((b) => {
      b.X['armyTypes'] = LEVIES;
      b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      const near = b.must(b.ring2[0], 'a province two hops from the middle');
      b.hero({ player: 0, at: near }); // its own hero there: the rival host is in sight
      b.hero({ player: 1, at: near, troops: 4 });
    });
    expect(both.kept, 'some orders').toContain('action');
    expect(both.lost, 'the same orders once the saved game took its land').toBe(both.kept);
  });

  test('a general with nothing to attack marches to recruit in a province of its own', () => {
    const both = theOrdersBothWays((b) => {
      itsLandIsAnIslandAndAnAllyHoldsTheRest(b);
      b.must(b.ring1[3], 'a province beside the middle')['armyTypes'] = LEVIES;
      b.hero({ player: 0, at: b.X, troops: 1, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
    });
    expect(both.kept, 'his march to muster').toContain('March to muster');
    expect(both.lost, 'the same orders once the saved game took its land').toBe(both.kept);
  });

  test('a column in its own land sheds its ships', () => {
    const both = theOrdersBothWays((b) => {
      const c = b.hero({ player: 0, at: b.X, troops: 2, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      c.armies.push({ type: [...BOT_CARRIER_TYPES][0] ?? '', quality: 'Average', race: 'Human', unitName: 'A Cog' });
    });
    expect(both.kept, 'some orders').toContain('action');
    expect(both.lost, 'the same orders once the saved game took its land').toBe(both.kept);
  });

  test('a host holds a Rich province of its own that a seen rival host would take if it left', () => {
    const both = theOrdersBothWays((b) => {
      const beside = b.must(b.ring1[0], 'a province beside the middle');
      b.own(beside, 1);
      b.hero({ player: 0, at: b.X, troops: 2, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      b.hero({ player: 0, at: beside });
      b.hero({ player: 1, at: beside, troops: 14 });
      b.X.tax = 9; // Rich: worth holding
      const home = b.must(
        b.ring2.find((p) => !b.nbrs(beside).includes(p) && !b.nbrs(b.must(b.ring1[3], 'r3')).includes(p)),
        'a province two away',
      );
      b.own(home, 0);
      b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = home.id;
      const weak = b.must(b.ring1[3], 'another province beside the middle');
      b.own(weak, 1);
      b.hero({ player: 0, at: weak });
      b.hero({ player: 1, at: weak, troops: 1 });
    });
    expect(both.kept, 'some orders').toContain('action');
    expect(both.lost, 'the same orders once the saved game took its land').toBe(both.kept);
  });

  test('a general leaves a garrison in his own home before he marches, with a rival host near', () => {
    const both = theOrdersBothWays((b) => {
      b.X['armyTypes'] = [...LEVIES, 'Human Garrison'];
      b.X.tax = 8;
      b.hero({ player: 0, at: b.X, troops: 2, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      const near = b.must(b.ring2[0], 'r2');
      b.hero({ player: 0, at: near });
      b.hero({ player: 1, at: near, troops: 3 });
    });
    expect(both.kept, 'some orders').toContain('action');
    expect(both.lost, 'the same orders once the saved game took its land').toBe(both.kept);
  });

  test('a general recruiting where he stands, in land of its own, does not march off to recruit elsewhere', () => {
    const itsLandAndLevies = (b: ABoard) => {
      itsLandIsAnIslandAndAnAllyHoldsTheRest(b);
      b.X['armyTypes'] = LEVIES;
      b.must(b.ring1[3], 'a province beside the middle')['armyTypes'] = LEVIES;
      b.must(b.ring1[3], 'a province beside the middle').tax = 9;
      b.hero({ player: 0, at: b.X, troops: 1, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
    };
    // the saved game gives only the province he stands in to the ally: a realm of no land has nowhere to march to
    const both = theOrdersBothWays(itsLandAndLevies, false, (b) => b.X);
    // the rest of his plan reads other things the saved game changed; the march to muster elsewhere is this check's
    expect(both.kept, 'no march to muster, as kept').not.toContain('March to muster');
    expect(both.lost, 'no march to muster once the saved game took the province he stands in').not.toContain(
      'March to muster',
    );
  });

  test('an unarmed hero in land of its own with no levies walks to raise them in a province of its own', () => {
    const both = theOrdersBothWays((b) => {
      itsHeroesBuyNoLand(b);
      b.G.relations = {};
      b.must(b.ring1[2], 'a province beside the middle')['armyTypes'] = LEVIES;
      b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      b.hero({ player: 0, at: b.X, skills: { melee: 0, tactical: 0, march: 0, spy: 0, elemental: 2 } });
      b.hero({ player: 0, at: b.X, skills: { melee: 0, tactical: 0, march: 0, spy: 0, elemental: 1 } });
      const there = b.must(b.ring1[0], 'r');
      // beasts' country: a rival's first capital, where the seed put it here, would be given its race's levies
      there['race'] = 'Primal:beast';
      const tripper = b.hero({
        player: 0,
        at: there,
        skills: { melee: 0, tactical: 0, march: 0, spy: 0 },
      });
      tripper.hp = 10; // wounded: no specialist's work this year
    });
    // his own orders (the general's march reads other things the saved game changed)
    const his = (orders: string): unknown => (JSON.parse(orders) as readonly unknown[])[3];
    expect(JSON.stringify(his(both.kept)), 'his walk').toContain('March to muster');
    expect(his(both.lost), 'his orders once the saved game took its land').toEqual(his(both.kept));
  });

  test('a fighter in a province of its own runs down an unarmed rival there', () => {
    const both = theOrdersBothWays((b) => {
      itsHeroesBuyNoLand(b);
      const there = b.must(b.ring1[0], 'r');
      b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      b.hero({ player: 0, at: b.X, skills: { melee: 0, tactical: 0, march: 0, spy: 0, elemental: 2 } });
      b.hero({ player: 0, at: there, skills: { melee: 4, archery: 0, tactical: 0, march: 0, spy: 0 } });
      b.hero({ player: 1, at: there });
    }, true);
    // his own orders (the general's march reads other things the saved game changed)
    const his = (orders: string): unknown => (JSON.parse(orders) as readonly unknown[])[2];
    expect(JSON.stringify(his(both.kept)), 'he runs the rival down').toContain('Run down');
    expect(his(both.lost), 'his orders once the saved game took its land').toEqual(his(both.kept));
  });

  // KD-982: the duel where he stands comes before the lair. The board above may hold a lair the seed placed; this one
  // holds a Weak lair his realm knows, in his own province, at every seed.
  test('a fighter with a known Weak lair where he stands runs the unarmed rival down before he hunts it', () => {
    const both = theOrdersBothWays((b) => {
      itsHeroesBuyNoLand(b);
      const there = b.must(b.ring1[0], 'r');
      there['features'] = [
        {
          name: 'Den',
          tier: 'Weak',
          monster: { name: 'Wolf', power: 'Weak', hp: 12 },
          discovered: true,
          discoveredBy: [0],
          cleared: false,
        },
      ];
      b.hero({ player: 0, at: b.X, troops: 3, skills: { melee: 3, tactical: 4, march: 2, spy: 0 } });
      b.hero({ player: 0, at: b.X, skills: { melee: 0, tactical: 0, march: 0, spy: 0, elemental: 2 } });
      b.hero({ player: 0, at: there, skills: { melee: 4, archery: 0, tactical: 0, march: 0, spy: 0 } });
      b.hero({ player: 1, at: there });
    }, true);
    const his = (orders: string): unknown => (JSON.parse(orders) as readonly unknown[])[2];
    expect(JSON.stringify(his(both.kept)), 'he runs the rival down').toContain('Run down');
  });

  /** An unarmed hero of realm 0's with `skills`, in its home in the middle, at war with realm 1, whose two provinces lie
   *  in the second ring, each taxed 8, the first its founding capital; its king and two more heroes stand elsewhere in its land, with
   *  no host to follow and enough heroes not to roam. One board, and a copy of its world: on each the world is kept as the turn does; on the copy `after` then changes the world as it
   *  stands; and the march writes the hero's orders on both, with the same dice. */
  function theWarRolesOrdersBothWays(
    skills: Record<string, number>,
    after: (G: GameState, at: { capital: number; other: number }) => void,
  ) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.G.world.provinces
      .filter((p) => p.owner === 0 || p.owner === 1)
      .forEach((p) => {
        b.own(p, null);
      });
    b.own(b.X, 0);
    b.ring1.forEach((p) => {
      b.own(p, 0);
    });
    const realm = b.must(b.G.players[0], 'realm 0');
    realm['_encountered'] = [1];
    realm['homeProvinceId'] = b.X.id;
    realm['gold'] = 0;
    const [capital, other] = [b.must(b.ring2[0], 'a far province'), b.must(b.ring2[1], 'another far province')];
    b.own(capital, 1);
    b.own(other, 1);
    // their tax set, not the world's: a raider walks only to land worth raiding
    capital.tax = 8;
    other.tax = 8;
    b.must(b.G.players[1], 'realm 1')['homeProvinceId'] = capital.id;
    b.hero({ player: 0, at: b.must(b.ring1[3], 'a province of its'), king: true });
    b.hero({ player: 0, at: b.must(b.ring1[4], 'a province of its') });
    b.hero({ player: 0, at: b.must(b.ring1[5], 'a province of its') });
    const him = b.hero({ player: 0, at: b.X, skills });
    const G = b.state();
    upgradeGameState(G);
    const theCopy = aCopyMadeThroughJson(G);
    const at = { capital: capital.id, other: other.id };
    const hisOrders = (world: GameState, change: (G: GameState) => void) => {
      keepTheWorldTheComputerRealmsPlanFrom(world, playerView);
      change(world);
      world.turnOrders = {};
      kcRng.seed(SEED); // the same dice for both plays
      runBotMovement(theInputsOfTheComputerRealms(world, new Set([0])), {});
      // each order's kind and target
      const itsOrders: readonly unknown[] = world.turnOrders[String(him.id)] ?? [];
      return JSON.stringify(
        itsOrders.map((o) =>
          typeof o === 'object' && o !== null && 'action' in o && 'target' in o
            ? `${String(o.action)}|${String(o.target)}`
            : null,
        ),
      );
    };
    return {
      kept: hisOrders(G, () => undefined),
      changed: hisOrders(theCopy, (world) => {
        after(world, at);
      }),
    };
  }

  test("a spy makes for a rival's capital as its map shows the crown, not as the saved game names it (B-17cb)", () => {
    const both = theWarRolesOrdersBothWays({ spy: 4 }, (G, at) => {
      // after the last turn ended: the saved game names the rival's other province as its capital
      const rival = G.players[1];
      if (rival) rival.homeProvinceId = at.other;
    });
    expect(both.kept, 'the spy, the world as kept').toContain('spy|');
    expect(both.changed, 'the spy').toBe(both.kept);
  });

  test("a raider cloaks himself before the land its map shows as a rival's (B-17cb)", () => {
    const both = theWarRolesOrdersBothWays({ psychic: 2, illusory: 1 }, (G, at) => {
      // after the last turn ended: the rival's provinces lost to no realm
      for (const id of [at.capital, at.other]) {
        const p = G.world.provinces[id];
        if (p) p.owner = null;
      }
    });
    expect(both.kept, 'the raider, the world as kept').toContain('cast_spell|Invisibility');
    expect(both.changed, 'the raider').toBe(both.kept);
  });
});
