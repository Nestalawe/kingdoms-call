// The tuning tool's acceptance (B-17ah; BOT-W4): a search started twice from one seed writes the same files, byte for
// byte: the proposed weights file, its league, its report and the search's record. A tiny search: one weight of the
// version's own file and one entry of the Good realms' overlay, two candidates, each judged by a "quick" league of the
// league's first deal (three realms, both games), the best one by a "full" league of the same deal, every game cut at
// turn four. Level 3 (simulation): whether the whole search repeats shows only on played games (the draw and the
// ranking alone are unit/the-tuning-tool-draws-the-same-candidates-from-one-seed-and-ranks-them-by-the-aims-in-order.
// test.ts's). On the engine's modules (lib/a-league-game-played-on-the-engines-modules.ts), not the vm the command
// plays in, so no test reaches the vm's loader. The search's seed is the test's own, not the run's KC_SEED: the answer
// (the same bytes) doesn't hang on it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { aLeagueGamePlayedOnTheEnginesModules } from '../lib/a-league-game-played-on-the-engines-modules.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { theLeaguesGames } from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  searchTheWeights,
  theWeightsASearchMoves,
  writeTheSearchsFiles,
  type ASearchOfTheWeights,
} from '../../tools/the-tuning-tool/the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts';

const THE_FIRST_DEAL = theLeaguesGames('quick').filter((g) => g.deal === 'league-0001');
const TURNS = 4;
const THE_FOLDERS: string[] = [];

afterAll(() => {
  for (const dir of THE_FOLDERS) fs.rmSync(dir, { recursive: true, force: true });
});

/** The search, from the newest weights, its files written into a new folder; the folder. */
async function aSearchWritten(): Promise<string> {
  const { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION, THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS } =
    await import('../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts');
  const today = {
    weights: JSON.parse(JSON.stringify(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION)) as unknown,
    overlays: JSON.parse(JSON.stringify(THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS)) as unknown,
  };
  const search: ASearchOfTheWeights = {
    today,
    todayNamed: 'newest',
    moves: theWeightsASearchMoves(
      [
        'missionsSignatureOrders.theUnitsAHostMustHoldToMakeABloodOffering',
        'Good:tuningOfAnAlignment.theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated',
      ],
      today,
    ),
    seed: 11,
    alignment: 'Good',
    candidates: 2,
    finalists: 1,
    quickGames: THE_FIRST_DEAL,
    fullGames: THE_FIRST_DEAL,
    fullRounds: 1,
    turns: TURNS,
  };
  const outcome = await searchTheWeights(search, async (games, versions, turns) => {
    const results = [];
    for (const game of games) results.push(await aLeagueGamePlayedOnTheEnginesModules(game, versions, turns));
    return results;
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-the-tuning-tool-'));
  THE_FOLDERS.push(dir);
  writeTheSearchsFiles(dir, outcome.files);
  return dir;
}

test(
  'a search started twice from one seed writes the same files, byte for byte',
  async () => {
    const first = await aSearchWritten();
    const second = await aSearchWritten();
    const names = fs.readdirSync(first).sort();
    expect(names).toEqual([
      'league-report.json',
      'league-report.md',
      'league.json',
      'proposed-weights.json',
      'the-search.json',
    ]);
    expect(fs.readdirSync(second).sort()).toEqual(names);
    for (const name of names)
      expect(fs.readFileSync(path.join(second, name)).equals(fs.readFileSync(path.join(first, name))), name).toBe(true);
    // the proposed file is a version's file the league reads, each named weight within its range (today's ± half:
    // the Blood Offering's 6 units, a whole number, 3 to 9; the Good realms' factor, 0.9 from the version's own, 0.45
    // to 1.35)
    const proposed = JSON.parse(fs.readFileSync(path.join(first, 'proposed-weights.json'), 'utf8')) as {
      weights: { missionsSignatureOrders: Record<string, number> };
      overlays: { Good: { tuningOfAnAlignment?: Record<string, number> } };
    };
    const units = proposed.weights.missionsSignatureOrders['theUnitsAHostMustHoldToMakeABloodOffering'];
    const factor =
      proposed.overlays.Good.tuningOfAnAlignment?.[
        'theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated'
      ];
    expect([Number.isInteger(units), (units ?? 0) >= 3 && (units ?? 0) <= 9]).toEqual([true, true]);
    expect((factor ?? 0) >= 0.45 && (factor ?? 0) <= 1.35).toBe(true);
    expect(Object.keys(proposed.overlays.Good.tuningOfAnAlignment ?? {})).toEqual([
      'theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated',
    ]);
  },
  // two searches, each two candidates' quick leagues and one full league of the deal's two games, cut at turn four
  timeLimitForTheWork({ matrixGamesPlayed: 4 }).timeout,
);
