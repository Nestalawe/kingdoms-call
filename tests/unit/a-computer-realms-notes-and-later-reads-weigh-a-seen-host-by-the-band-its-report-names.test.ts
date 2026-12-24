// A computer realm's notes on a rival host it saw, and the reads after the estimates, weigh him as its report gave him
// (R-043, a maintainer's answer of 4 December): where the report names only the size band of his force, the
// band's reckoning (theCompaniesOfAHostAsTheRealmSeesThem), never his companies as the world holds them. The
// reads: botUpdateIntel's note (its count and strength, which botRivalPower, botRememberedHostAt, the spies and the
// mages read back), botMaxEnemyStack, botRivalPower, botRaidTarget, botHomeThreat and the hosts beside a target that
// ride to its defence. An ally's host beside a target is counted the same way (botAllyNear). In its own land too: its
// report gives another realm's host there by its band (R-507). Each case stands a rival
// host in sight of three Green companies, then of five Elite: the report
// names the same band for both, so each read gives the same answer; one that differs still counts his companies.
// Level 1 (unit): the reads called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botEnemyIntel, botMaxEnemyStack, botUpdateIntel } from '../../src/engine/bots/strategy.ts';
import { botPlanAssaults, botRivalPower } from '../../src/engine/bots/war.ts';
import { botCastPlan, botRaidTarget } from '../../src/engine/bots/spellcraft.ts';
import {
  botHomeThreat,
  botHostsBesideATargetThatRideToItsDefence,
  botScanTargets,
} from '../../src/engine/bots/specialists.ts';
import { botBattleForce, botTuning } from '../../src/engine/bots/intel.ts';
import { botAllyNear } from '../../src/engine/bots/missions.ts';
import {
  THE_NEWEST_WEIGHTS_OF_THE_BOTS,
  whileTheseSeatsArePlayed,
  whileThisRealmsSeatPlays,
} from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
/** Two hosts the report names alike (a modest band, reckoned at four companies): three Green, five Elite. */
const TWO_HOSTS_OF_ONE_BAND = [
  [3, 'Green'],
  [5, 'Elite'],
] as const;

/** A board on turn 12: realm 1's host of `troops` companies of `quality` in the middle province, which realm 1 holds,
 *  realm 0 at war with it (met) and its unarmed hero there (its eyes), the world kept as the last turn ended. */
function aRivalHostInSight(troops: number, quality: string, more?: (b: BotBoard) => void) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.own(b.X, 1);
  b.hero({ player: 0, at: b.X });
  const rival = b.hero({ player: 1, at: b.X, troops });
  rival.armies = rival.armies.map((a) => ({ ...a, quality }));
  b.X.tax = 2; // the board's own worth of the province, the same for both hosts
  b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2]; // it has met the other realms: a card for each
  more?.(b);
  const G: GameState = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return { b, G, rivalId: rival.id };
}
/** The read's answer for each of the two hosts of one band. */
const forBothHosts = <T>(read: (troops: number, quality: string) => T): T[] =>
  TWO_HOSTS_OF_ONE_BAND.map(([troops, quality]) => read(troops, quality));

describe("a computer realm's notes and later reads weigh a seen host by the band its report names", () => {
  test("botUpdateIntel's note keeps the band's reckoning and its strength, not his companies", () => {
    const [small, large] = forBothHosts((troops, quality) => {
      const { G, rivalId } = aRivalHostInSight(troops, quality);
      botUpdateIntel(theInputAComputerRealmPlansFrom(G, 0));
      const note = botEnemyIntel(theInputAComputerRealmPlansFrom(G, 0)).generals[rivalId];
      return { units: note?.units, strength: note?.strength };
    });
    expect(small?.units).toBe(4);
    expect(small?.strength).toBeGreaterThan(0);
    expect(large).toEqual(small);
  });

  test('botMaxEnemyStack counts a seen host by the band its report names', () => {
    expect(
      forBothHosts((troops, quality) =>
        botMaxEnemyStack(theInputAComputerRealmPlansFrom(aRivalHostInSight(troops, quality).G, 0)),
      ),
    ).toEqual([4, 4]);
  });

  test('botMaxEnemyStack counts a host on its own land by the band too: its report gives the band there (R-507)', () => {
    const { G } = aRivalHostInSight(5, 'Elite', (b) => {
      b.own(b.X, 0);
    });
    expect(
      botMaxEnemyStack(theInputAComputerRealmPlansFrom(G, 0)),
      'five companies, a modest band, reckoned at four',
    ).toBe(4);
  });

  test("botRivalPower weighs a rival's host in sight by his band", () => {
    const [small, large] = forBothHosts((troops, quality) =>
      botRivalPower(theInputAComputerRealmPlansFrom(aRivalHostInSight(troops, quality).G, 0), 1),
    );
    expect(small).toBeGreaterThan(0);
    expect(large).toBe(small);
  });

  test('botRaidTarget values a province by the companies of the host its report shows there', () => {
    const [small, large] = forBothHosts((troops, quality) => {
      const { G, b } = aRivalHostInSight(troops, quality);
      return botRaidTarget(
        theInputAComputerRealmPlansFrom(G, 0),
        G.world.provinces[b.must(b.ring1[0], 'a province beside the middle').id],
        3,
      );
    });
    expect(small?.P.id).toBeDefined();
    expect(large?.sc).toBe(small?.sc);
  });

  test('botHomeThreat weighs a seen host near its capital by his band', () => {
    const [small, large] = forBothHosts((troops, quality) => {
      const { G } = aRivalHostInSight(troops, quality, (b) => {
        const H = b.must(b.ring1[0], 'a province beside the middle');
        b.own(H, 0);
        b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = H.id;
      });
      return botHomeThreat(theInputAComputerRealmPlansFrom(G, 0))?.force;
    });
    expect(small).toBeGreaterThan(0);
    expect(large).toBe(small);
  });

  test("botCastPlan's host leader to storm: a host of one company and one of two, a small escort alike, both led", () => {
    // the storm takes a host of two companies or more; the report names one and two alike, reckoned at two
    const stormed = [1, 2].map((troops) => {
      let caster = -1;
      const { G, rivalId } = aRivalHostInSight(troops, 'Green', (b) => {
        caster = b.hero({ player: 0, at: b.X, skills: { psychic: 1 } }).id;
      });
      const him = G.characters.find((c) => c.id === caster);
      if (!him) throw new Error('could not stage: no caster');
      return botCastPlan(theInputAComputerRealmPlansFrom(G, 0), him, G.world.provinces[him.location], { max: 4 }).some(
        (o) => o.extra === String(rivalId) && o.desc.includes('Telekinetic Storm'),
      );
    });
    expect(stormed).toEqual([true, true]);
  });

  test("botScanTargets' doorstep threat weighs a seen host next door by his band", () => {
    const [small, large] = forBothHosts((troops, quality) => {
      let column = -1;
      const { G } = aRivalHostInSight(troops, quality, (b) => {
        column = b.hero({ player: 0, at: b.must(b.ring1[0], 'a province beside the middle'), troops: 2 }).id;
      });
      const c = G.characters.find((x) => x.id === column);
      if (!c) throw new Error('could not stage: no column');
      const P = G.world.provinces[c.location];
      if (!P) throw new Error('could not stage: no province under the column');
      return botScanTargets(
        theInputAComputerRealmPlansFrom(G, 0),
        c,
        P,
        botBattleForce(theInputAComputerRealmPlansFrom(G, 0), c, null, 'plain', undefined),
        botTuning(theInputAComputerRealmPlansFrom(G, 0), 0),
        null,
      ).maxThreat;
    });
    expect(small).toBeGreaterThan(0);
    expect(large).toBe(small);
  });

  test('botPlanAssaults keeps a host at home when the seen host next door matches its garrison by his band', () => {
    // its home beside the rival host holds two Regular companies: more than three Green weighed as they are (12), not
    // more than the four the band reckons (32); so its host there stays, and joins no assault beside
    const joins = forBothHosts((troops, quality) => {
      const ids = { c: -1, d: -1 };
      const { G } = aRivalHostInSight(troops, quality, (b) => {
        const P = b.must(b.ring1[0], 'a province beside the middle');
        b.own(P, 0);
        b.must(b.G.players[0], 'realm 0')['homeProvinceId'] = P.id;
        P.garrisonArmies = [0, 1].map((k) => ({
          type: 'Men-at-Arms',
          quality: 'Average',
          race: 'Human',
          unitName: `Men-at-Arms of the home #${String(k)}`,
        }));
        const N = b.must(
          b.nbrs(P).find((q) => q.id !== b.X.id && q.terrain !== 'sea'),
          'a target beside its home',
        );
        b.own(N, 1);
        N.tax = 9;
        N.garrisonArmies = [0, 1].map((k) => ({
          type: 'Men-at-Arms',
          quality: 'Average',
          race: 'Human',
          unitName: `Men-at-Arms of the target #${String(k)}`,
        }));
        const Q = b.must(
          b.nbrs(N).find((q) => q.id !== P.id && q.id !== b.X.id && !b.nbrs(q).includes(b.X) && q.terrain !== 'sea'),
          'a province beside the target',
        );
        ids.c = b.hero({ player: 0, at: P, troops: 2 }).id;
        ids.d = b.hero({ player: 0, at: Q, troops: 2 }).id;
      });
      const chars = G.characters.filter((x) => x.id === ids.c || x.id === ids.d);
      botPlanAssaults(theInputAComputerRealmPlansFrom(G, 0), chars, new Set());
      return JSON.stringify(G.turnOrders[String(ids.c)] ?? null).includes('Assault');
    });
    expect(joins).toEqual([false, false]);
  });

  test('the hosts beside a target that ride to its defence are weighed and counted by their band', () => {
    const [small, large] = forBothHosts((troops, quality) => {
      let target = -1;
      const { G, b } = aRivalHostInSight(troops, quality, (board) => {
        const N = board.must(board.ring1[0], 'a province beside the middle');
        board.own(N, 1);
        target = N.id;
        // beside only a hero of its own: its holder as its hero last saw it, the memory a turn writes
        board.must(board.G.players[0], 'realm 0')['_provMemory'] = {
          [String(N.id)]: { turn: 11, terrain: 'plain', owner: 1, tax: 1, armyTypes: [] },
        };
      });
      return botHostsBesideATargetThatRideToItsDefence(
        theInputAComputerRealmPlansFrom(G, 0),
        b.must(G.world.provinces[target], 'the target'),
        -1,
        new Map(),
      );
    });
    expect(small?.units).toBe(4);
    expect(small?.force).toBeGreaterThan(0);
    expect(large).toEqual(small);
  });

  // The newest weights ask an allied host of three companies, where the band of one to two and the band of three to five
  // give the same answer as his true count; a seat asking four tells the band's reckoning from his companies.
  /** Whether realm 0 reads an allied front at the middle, playing a seat whose allied host must lead `least`. */
  const anAlliedFrontAskingOf = (least: number, G: GameState, at: number) => {
    const newest = THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights;
    const seat = {
      ...THE_NEWEST_WEIGHTS_OF_THE_BOTS,
      weights: {
        ...newest,
        missionsAlliesAndLairs: {
          ...newest.missionsAlliesAndLairs,
          theUnitsAnAlliedHostMustLeadToCountAsAnAlliedFront: least,
        },
      },
    };
    return whileTheseSeatsArePlayed(new Map([[0, seat]]), () =>
      whileThisRealmsSeatPlays(0, () => botAllyNear(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[at])),
    );
  };
  /** Realm 2's host (an ally of realm 0, met) of `troops` companies of `quality` in the middle, which realm 2 holds,
   *  with realm 0's unarmed hero there (its eyes), the world kept as the last turn ended. */
  const anAlliedHostInSight = (troops: number, quality: string, itsOwnLand = false) => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, itsOwnLand ? 0 : 2);
    b.hero({ player: 0, at: b.X });
    const ally = b.hero({ player: 2, at: b.X, troops });
    ally.armies = ally.armies.map((a) => ({ ...a, quality }));
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1, 2];
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    return { G, at: b.X.id };
  };

  test("botAllyNear counts an ally's host by the band its report names", () => {
    expect(
      forBothHosts((troops, quality) => {
        const { G, at } = anAlliedHostInSight(troops, quality);
        return anAlliedFrontAskingOf(4, G, at);
      }),
      'three companies and five, a modest band alike, reckoned at four',
    ).toEqual([true, true]);
  });

  test("botAllyNear counts an ally's host on its own land by the band too: its report gives the band there (R-507)", () => {
    const { G, at } = anAlliedHostInSight(3, 'Green', true);
    expect(anAlliedFrontAskingOf(4, G, at), 'three companies, a modest band, reckoned at four').toBe(true);
  });
});
