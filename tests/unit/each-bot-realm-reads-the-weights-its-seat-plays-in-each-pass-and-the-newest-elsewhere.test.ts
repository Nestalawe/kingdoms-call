// Each bot realm reads the weights its seat plays in each pass, and the newest elsewhere (B-17ad1, BOT-L1): with realm
// 1 seated on planted weights (the newest numbers, each read counted), the bots' passes over realm 1 read the planted
// weights, the same passes over realms 0 and 2 (no seat) never do, and a read outside any realm's plan reads the newest.
// (That a game seated on the newest weights plays as an unseated one is the PR's proof: every seeded game the same.)
// The diplomacy's, the research picks' and the order hygiene's loops are shown the same way on their own staging
// (unit/bot-diplomacy-called-directly, before-the-first-phase-called-directly and the-bots-plan-called-directly);
// the concessions and the Reckoning read no weight today.
// Level 1 (unit): the passes called directly on a staged middle of a bot world (lib/the-middle-of-a-bot-world-on-the-
// engines-modules.ts), with no turn's context: a whole game would test where the seats come from (B-17ad2), not that
// each pass reads the seat of the realm it plans.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
import { runBotActions } from '../../src/engine/bots/spellcraft.ts';
import * as theSeatsModule from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { theNewestWeightsCounted as theNewestWeightsCountedFrom } from '../lib/the-newest-weights-of-the-bots-each-name-read-counted.ts';
import {
  THE_NEWEST_WEIGHTS_OF_THE_BOTS,
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  theWeightsInPlayNow,
  whileTheseSeatsArePlayed,
  whileThisRealmsSeatPlays,
} from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheWeightsOfABotVersion } from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** The newest weights, each kind behind a counter of the names read in it. */
const theNewestWeightsCounted = () => theNewestWeightsCountedFrom(theSeatsModule);

/** A bot world where each realm holds land and a king with a host beside a rival's province. */
function stage(): GameState {
  const b = aBotBoard(SEED);
  b.G.turn = 6;
  [0, 1, 2].forEach((pi) => {
    const at = b.must(b.ring1[pi * 2], 'a province for realm ' + String(pi));
    b.own(at, pi);
    at.tax = 3;
    b.hero({ player: pi, at, king: true, troops: 3 });
    b.hero({ player: pi, at, troops: 2 });
  });
  b.own(b.X, 1);
  return b.state();
}

const THE_PASSES: readonly [string, (G: GameState, realms: ReadonlySet<number>) => void][] = [
  [
    'the movement',
    (G, realms) => {
      runBotMovement(theInputsOfTheComputerRealms(G, realms), {});
    },
  ],
  [
    'the muster',
    (G, realms) => {
      runBotPhaseOne(theInputsOfTheComputerRealms(G, realms), 'muster');
    },
  ],
  [
    'the economy',
    (G, realms) => {
      runBotEconomy(theInputsOfTheComputerRealms(G, realms));
    },
  ],
  [
    'the actions',
    (G, realms) => {
      runBotActions(theInputsOfTheComputerRealms(G, realms));
    },
  ],
  [
    'the Spring orders',
    (G, realms) => {
      runBotPhaseOne(theInputsOfTheComputerRealms(G, realms), 'order');
    },
  ],
];

describe('each pass reads the weights of the seat of the realm it plans', () => {
  test.each(THE_PASSES)('%s over realm 1 (seated) reads its seat; over realms 0 and 2, never', (_name, pass) => {
    const { reads, seat } = theNewestWeightsCounted();
    const theSeats = new Map([[1, seat]]);
    whileTheseSeatsArePlayed(theSeats, () => {
      pass(stage(), new Set([0, 2]));
    });
    expect(reads.count, 'reads of realm 1’s seat while realms 0 and 2 plan').toBe(0);
    whileTheseSeatsArePlayed(theSeats, () => {
      pass(stage(), new Set([1]));
    });
    expect(reads.count, 'reads of realm 1’s seat while realm 1 plans').toBeGreaterThan(0);
  });
});

describe('the slot', () => {
  test('outside any realm’s plan, and for a realm with no seat, the newest weights are in play', () => {
    const { reads, seat } = theNewestWeightsCounted();
    whileTheseSeatsArePlayed(new Map([[1, seat]]), () => {
      expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
      whileThisRealmsSeatPlays(0, () => {
        expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
      });
      whileThisRealmsSeatPlays(1, () => {
        expect(theWeightsInPlayNow()).toBe(seat);
        expect(THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theLowestTheBarForWarFalls).toBe(
          THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights.war.theLowestTheBarForWarFalls,
        );
      });
      expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    });
    expect(reads.count).toBe(1);
  });

  test('a realm’s seat is read live: a different number in its seat is the number its plan reads', () => {
    const theBar = THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights.war.theLowestTheBarForWarFalls;
    const weights: TheWeightsOfABotVersion = {
      ...THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights,
      war: { ...THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights.war, theLowestTheBarForWarFalls: theBar + 1 },
    };
    const theWar = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war; // an alias of a kind, taken once, as the bots files take them
    whileTheseSeatsArePlayed(new Map([[2, { weights, overlays: {} }]]), () => {
      expect(whileThisRealmsSeatPlays(2, () => theWar.theLowestTheBarForWarFalls)).toBe(theBar + 1);
      expect(whileThisRealmsSeatPlays(1, () => theWar.theLowestTheBarForWarFalls)).toBe(theBar);
    });
    expect(theWar.theLowestTheBarForWarFalls).toBe(theBar);
  });

  test('the seats and the weights in play are set back when a plan throws', () => {
    const { seat } = theNewestWeightsCounted();
    expect(() =>
      whileTheseSeatsArePlayed(new Map([[1, seat]]), () =>
        whileThisRealmsSeatPlays(1, () => {
          throw new Error('a plan that fails');
        }),
      ),
    ).toThrow('a plan that fails');
    expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    whileThisRealmsSeatPlays(1, () => {
      expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    });
  });
});
