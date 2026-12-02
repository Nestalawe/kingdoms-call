// The league's acceptance (B-17ae, BOT-L's): whole games through the league's own loop (playALeagueGame), on the
// league's own fixed seeds:
// - the newest weights against themselves, the league's first deal (three realms, normal computer realms): every
//   figure comes out exactly even, as the mirrored deal makes certain (its two games are one game, the versions
//   swapped);
// - a version planted clearly worse (its weights file: it recruits nothing, pays no wages and never attacks), the quick
//   league's seven deals of three realms with hostile computer realms (each alignment in each seat, each version once):
//   it is reported worse on winning and on the Reckoning's score, over every realm it played. Only those two: a
//   passive realm that is never attacked can outlast one that fights, so whether it is still in the game or holds
//   land at turns 10 and 20 hangs on the seeds (on other seeds the plant comes out better on three of those four).
// It is also the cover of B-17ad2's seats on the league's path: each turn hands resolveTurn the seats, a version a realm.
// Level 3 (simulation): whether a version against itself is even, and a worse one worse, shows only on played games; the
// deals and the sums alone are unit/the-leagues-deals-rotate-every-seat-alignment-race-and-mode-each-played-twice-
// mirrored.test.ts's. On the engine's modules (lib/a-staged-turn-on-the-engines-modules.ts's play), not the vm the tool
// plays in, so no test reaches the vm's loader. Its worlds are made on the modules without the page's draw before the
// world (PAGE_DRAWS_AS_IT_LOADS) that the tool's vm makes, so they are not the tool's games for the same deal: the
// answers here don't hang on which games they are. The seeds are the league's, not the run's KC_SEED; the plant is far
// past any tuning (it wins 1 of 21 realm-games where the newest weights win 12, and scores about a third as much).
import { describe, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { setupsOf } from '../lib/matrix-game.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { MAP_SIZES, type GameSpec } from '../../tools/balance/matrix.ts';
import {
  THE_RECKONINGS_SCORE,
  WON_THE_GAME,
} from '../../tools/balance/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  playALeagueGame,
  theLeaguesFigures,
  theLeaguesGames,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
  type AnEngineALeagueGameIsPlayedOn,
  EVERY_REALM,
} from '../../tools/balance/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';

/** The results a version planted clearly worse is worse on whatever the seeds: the win and the Reckoning's score. */
const THE_RESULTS_A_WORSE_VERSION_LOSES = [WON_THE_GAME, THE_RECKONINGS_SCORE];

const THE_FIRST_DEAL = theLeaguesGames('quick').filter((g) => g.deal === 'league-0001');
/** The quick league's seven deals of three realms with hostile computer realms: every alignment in every seat. */
const THE_HOSTILE_DEALS_OF_THREE_REALMS = theLeaguesGames('quick').filter(
  (g) => g.realms === 3 && g.diplomacy === 'hostile',
);

/** Plays `game` through the league's loop on fresh engine modules seeded with the game's seed. */
async function played(game: ALeagueGame, versions: { old: ABotVersionsWeights; new: ABotVersionsWeights }) {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: game.seed });
  sc.recordTheEvents();
  const { generateNewGame } = await import('../../src/engine/world/generate.ts');
  const engine: AnEngineALeagueGameIsPlayedOn = {
    newWorld(spec: GameSpec) {
      const setups = setupsOf(spec).map((realm) => ({
        ...realm,
        race: realm.race ?? 'Human',
        alignment: realm.alignment ?? 'Neutral',
      }));
      const size = MAP_SIZES[spec.realms];
      if (!size) throw new Error(`no map for ${String(spec.realms)} realms`);
      const world = generateNewGame(setups, size, 0, { seaPct: spec.seaPct });
      return JSON.stringify(
        Object.assign(world, {
          turnMode: { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null },
          botDifficulty: 'hard',
          botDiplomacy: spec.diplomacy,
        }),
      );
    },
    play: (state, rows, seats) => sc.play(state, rows, seats),
  };
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    return playALeagueGame(engine, game, versions);
  } finally {
    log.mockRestore();
    warn.mockRestore();
  }
}

/** The newest weights file, as a plain file the league reads. */
async function theNewestWeights(): Promise<ABotVersionsWeights> {
  const { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION } =
    await import('../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts');
  return { weights: JSON.parse(JSON.stringify(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION)) as unknown };
}

describe('the league’s first deal, both games whole', () => {
  test(
    'the newest weights against themselves come out exactly even on every figure',
    async () => {
      expect(THE_FIRST_DEAL.map((g) => g.side)).toEqual(['as dealt', 'mirrored']);
      const newest = await theNewestWeights();
      const results: ALeagueGamesResult[] = [];
      for (const game of THE_FIRST_DEAL) results.push(await played(game, { old: newest, new: newest }));
      const figures = theLeaguesFigures(results);
      expect(figures.length).toBeGreaterThan(0);
      expect(figures.filter((f) => f.difference !== 0 && f.difference !== null)).toEqual([]);
      expect(figures.filter((f) => f.old[0] !== f.new[0] || f.old[1] !== f.new[1])).toEqual([]);
    },
    timeLimitForTheWork({ matrixGamesPlayed: 2 }).timeout,
  );

  test(
    'a version planted clearly worse (it recruits nothing, pays no wages and never attacks) is reported worse on the win and the score',
    async () => {
      const newest = await theNewestWeights();
      // (the version's own weights: the bots read these kinds without a realm's alignment, so no overlay reaches them)
      const { tuning, battleStrength } = newest.weights as Record<string, Record<string, number>>;
      const thrown: ABotVersionsWeights = {
        weights: {
          ...(newest.weights as object),
          tuning: {
            ...tuning,
            theGoldKeptInHandBeforeAnyRecruiting: 1_000_000,
            theStrengthRatioAKingsAttackWants: 1_000_000,
            theStrengthRatioAHerosAttackWants: 1_000_000,
            theStrengthRatioAConcentratedAssaultWants: 1_000_000,
            theShareOfTheFreeTreasuryTheWagesMayLeanOn: 0,
            theShareOfTheIncomeTheWagesMayTakeInPeace: 0,
          },
          battleStrength: {
            ...battleStrength,
            theLeastMarginAKingsAttackWants: 1_000_000,
            theLeastMarginAHerosAttackWants: 1_000_000,
          },
        },
      };
      const results: ALeagueGamesResult[] = [];
      for (const game of THE_HOSTILE_DEALS_OF_THREE_REALMS)
        results.push(await played(game, { old: newest, new: thrown }));
      const figures = theLeaguesFigures(results);
      // over every realm of each version: the planted version worse on the win and on the Reckoning's score
      for (const base of THE_RESULTS_A_WORSE_VERSION_LOSES) {
        const figure = figures.find((f) => f.figure === `${base} | ${EVERY_REALM}`);
        expect(figure?.difference, JSON.stringify(figure)).toBeLessThan(0);
      }
    },
    timeLimitForTheWork({ matrixGamesPlayed: THE_HOSTILE_DEALS_OF_THREE_REALMS.length }).timeout,
  );
});
