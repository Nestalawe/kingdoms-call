// The league's acceptance (B-17ae, BOT-L's), played as the league plays it (playALeagueGame), whole games on the
// league's own fixed seeds:
// - the newest weights against themselves, the league's first deal (three realms, normal computer realms): every
//   figure comes out exactly even, as the mirrored deal makes certain (its two games are one game, the versions
//   swapped);
// - a version planted clearly worse (its weights file: it recruits nothing, pays no wages and never attacks), the quick
//   league's seven deals of three realms with hostile computer realms (each alignment in each seat, each version once):
//   it is reported worse on winning and better on none of B-17ax's results, over every realm it played.
// It is also the cover of B-17ad2's seats on the league's path: each turn hands resolveTurn the seats, a version a realm.
// Level 3 (simulation): whether a version against itself is even, and a worse one worse, shows only on played games; the
// deals and the sums alone are unit/the-leagues-deals-rotate-every-seat-alignment-race-and-mode-each-played-twice-
// mirrored.test.ts's. On the engine's modules (lib/a-staged-turn-on-the-engines-modules.ts's play), not the vm the tool
// plays in, so no test reaches the vm's loader. The seeds are the league's, not the run's KC_SEED: the planted answer is
// a fact of these games, and the plant is far past any tuning (it wins 1 game of 14 where the newest weights win 12).
import { describe, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';
import { setupsOf } from '../lib/matrix-game.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { MAP_SIZES, type GameSpec } from '../../tools/balance/matrix.ts';
import {
  HOLDS_LAND_AT_TURN,
  STILL_IN_THE_GAME_AT_TURN,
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

/** B-17ax's results of a realm, each a base the league sums by alignment. */
const THE_RESULTS = [
  WON_THE_GAME,
  THE_RECKONINGS_SCORE,
  `${STILL_IN_THE_GAME_AT_TURN}10`,
  `${STILL_IN_THE_GAME_AT_TURN}20`,
  `${HOLDS_LAND_AT_TURN}10`,
  `${HOLDS_LAND_AT_TURN}20`,
];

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
    'a version planted clearly worse (it recruits nothing, pays no wages and never attacks) is reported worse',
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
      // B-17ax's results over every realm of each version: the planted version better on none, worse on the win
      const theResults = figures.filter((f) => THE_RESULTS.some((r) => f.figure === `${r} | ${EVERY_REALM}`));
      expect(theResults.map((f) => f.figure).sort()).toEqual(THE_RESULTS.map((r) => `${r} | ${EVERY_REALM}`).sort());
      expect(theResults.filter((f) => (f.difference ?? 0) > 0)).toEqual([]);
      const won = theResults.find((f) => f.figure === `${WON_THE_GAME} | ${EVERY_REALM}`);
      expect(won?.difference, JSON.stringify(theResults)).toBeLessThan(0);
    },
    timeLimitForTheWork({ matrixGamesPlayed: THE_HOSTILE_DEALS_OF_THREE_REALMS.length }).timeout,
  );
});
