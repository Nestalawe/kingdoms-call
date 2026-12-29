// The tuning tool's search (BOT-W4, A9), with no game played: the weights a run names, the candidates drawn
// around today's values from a fixed seed, their ranking by the aims in order (the competence bar first, then no
// headline figure worse, then the aimed alignment's win share, survival, the Reckoning's score), and the search itself
// through a stand-in for the league that hands back made-up results (which candidates reach the full league, which is
// proposed). Level 1: the draw, the ranking and the search are pure functions of their inputs and the league's results;
// that the whole search repeats on played games is the level-3 case's
// (simulation/the-tuning-tool-started-twice-from-one-seed-writes-the-same-files-byte-for-byte.test.ts).
import { beforeAll, describe, expect, test } from 'vitest';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { ALIGNMENTS } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import type { Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW,
  type WhyTheGamesNeedNotShowAnAbility,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import {
  THE_MAIN_ORDERS,
  type AFigureTodaysBotsMiss,
} from '../../tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import {
  theLeaguesGames,
  type ALeagueGame,
  type ALeagueGamesResult,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  ABILITY_USED_AT_ALL,
  THE_ABILITY_KEYS,
  WON_THE_GAME,
  theBaseOfAnAbilitysFigure,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  searchTheWeights,
  theCandidatesInTheAimsOrder,
  theCandidatesOfASearch,
  theTuningToolsExitCode,
  theVersionOfACandidate,
  theWeightsASearchMoves,
  type ACandidatesStanding,
} from '../../tools/the-tuning-tool/the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts';

/** A made-up version: two kinds, a few names, and an overlay that changes one name for the Good realms. */
const TODAY = {
  weights: {
    tuning: { theStrengthRatioAKingsAttackWants: 1.5, theGoldKeptInHandBeforeAnyRecruiting: 40, theMostTitles: 3 },
    tuningOfAnAlignment: { theFactorTheAssaultMarginIsTakenBy: 0.9, aWeightAtNought: 0 },
    missionsSignatureOrders: { theTaxBelowWhichAProvinceIsPassedOver: 4 },
  },
  overlays: { Good: { tuningOfAnAlignment: { theFactorTheAssaultMarginIsTakenBy: 0.8 } } },
};

const NAMED = [
  'tuning.theStrengthRatioAKingsAttackWants',
  'missionsSignatureOrders.theTaxBelowWhichAProvinceIsPassedOver',
  'Good:tuningOfAnAlignment.theFactorTheAssaultMarginIsTakenBy',
];

describe("the tuning tool's exit code: the league's codes", () => {
  test('a proposal that holds the bar and is no worse exits 0; one that fails the bar, or is worse, 1', () => {
    expect(theTuningToolsExitCode({ bar: 'holds', answer: 'better' })).toBe(0);
    expect(theTuningToolsExitCode({ bar: 'holds', answer: 'no different' })).toBe(0);
    expect(theTuningToolsExitCode({ bar: 'fails', answer: 'better' })).toBe(1);
    expect(theTuningToolsExitCode({ bar: 'holds', answer: 'worse' })).toBe(1);
  });

  test('a search refused before any league game exits 2, and one that fails once begun 3', () => {
    expect(theTuningToolsExitCode('refused')).toBe(2);
    expect(theTuningToolsExitCode('failed')).toBe(3);
  });
});

describe('the weights a search moves', () => {
  test('a kind.name entry moves the version’s own weight; Alignment:kind.name the overlay’s, from its value today', () => {
    const moves = theWeightsASearchMoves(NAMED, TODAY);
    expect(moves.map((m) => [m.entry, m.today, m.range])).toEqual([
      ['tuning.theStrengthRatioAKingsAttackWants', 1.5, [0.75, 2.25]],
      ['missionsSignatureOrders.theTaxBelowWhichAProvinceIsPassedOver', 4, [2, 6]],
      ['Good:tuningOfAnAlignment.theFactorTheAssaultMarginIsTakenBy', 0.8, [0.4, 1.2]],
    ]);
  });

  test('a whole weight’s range is taken out to whole numbers, so an odd one stays whole too', () => {
    const [three] = theWeightsASearchMoves(['tuning.theMostTitles'], TODAY);
    expect([three?.range, three?.whole]).toEqual([[1, 5], true]);
    for (const c of theCandidatesOfASearch(three ? [three] : [], 7, 20))
      expect(Number.isInteger(c.values['tuning.theMostTitles'])).toBe(true);
  });

  test('a range the run states takes the place of the spread around today’s value', () => {
    const [move] = theWeightsASearchMoves(['tuningOfAnAlignment.aWeightAtNought=0..2'], TODAY);
    expect(move?.range).toEqual([0, 2]);
  });

  test('a weight at nought with no range, a name the version lacks and an overlay on a kind it can’t reach are refused', () => {
    expect(() => theWeightsASearchMoves(['tuningOfAnAlignment.aWeightAtNought'], TODAY)).toThrow(/at 0/);
    expect(() => theWeightsASearchMoves(['tuning.noSuchWeight'], TODAY)).toThrow(/no weight/);
    expect(() => theWeightsASearchMoves(['Good:tuning.theStrengthRatioAKingsAttackWants'], TODAY)).toThrow(
      /changes nothing/,
    );
    expect(() => theWeightsASearchMoves(['Nobody:tuningOfAnAlignment.aWeightAtNought=0..1'], TODAY)).toThrow(
      /alignment/,
    );
  });
});

describe('the candidates of a search', () => {
  const moves = theWeightsASearchMoves(NAMED, TODAY);

  test('one seed gives the same candidates on two calls; another seed others', () => {
    const first = theCandidatesOfASearch(moves, 7, 5);
    expect(theCandidatesOfASearch(moves, 7, 5)).toEqual(first);
    expect(theCandidatesOfASearch(moves, 8, 5)).not.toEqual(first);
    expect(first.map((c) => c.id)).toEqual([
      'candidate-01',
      'candidate-02',
      'candidate-03',
      'candidate-04',
      'candidate-05',
    ]);
  });

  test('each value lies in its weight’s range; a whole number today stays a whole number', () => {
    for (const c of theCandidatesOfASearch(moves, 7, 20))
      for (const m of moves) {
        const v = c.values[m.entry] ?? NaN;
        expect(v).toBeGreaterThanOrEqual(m.range[0]);
        expect(v).toBeLessThanOrEqual(m.range[1]);
        expect(Number.isInteger(v) || !Number.isInteger(m.today)).toBe(true);
      }
  });

  test('a candidate’s version changes only the weights it names, today’s left as they were', () => {
    const [candidate] = theCandidatesOfASearch(moves, 7, 1);
    if (!candidate) throw new Error('no candidate');
    const version = theVersionOfACandidate(TODAY, moves, candidate);
    expect(version).toEqual({
      weights: {
        ...TODAY.weights,
        tuning: {
          ...TODAY.weights.tuning,
          theStrengthRatioAKingsAttackWants: candidate.values['tuning.theStrengthRatioAKingsAttackWants'],
        },
        missionsSignatureOrders: {
          theTaxBelowWhichAProvinceIsPassedOver:
            candidate.values['missionsSignatureOrders.theTaxBelowWhichAProvinceIsPassedOver'],
        },
      },
      overlays: {
        Good: {
          tuningOfAnAlignment: {
            theFactorTheAssaultMarginIsTakenBy:
              candidate.values['Good:tuningOfAnAlignment.theFactorTheAssaultMarginIsTakenBy'],
          },
        },
      },
    });
    expect(TODAY.weights.tuning.theStrengthRatioAKingsAttackWants).toBe(1.5);
    expect(TODAY.overlays.Good.tuningOfAnAlignment.theFactorTheAssaultMarginIsTakenBy).toBe(0.8);
  });
});

describe('the ranking, the aims in order (A9)', () => {
  const standing = (
    id: string,
    bar: ACandidatesStanding['bar'],
    winShare: number | null,
    survival: number,
    score: number,
    headlineWorse = 0,
  ): ACandidatesStanding => ({
    id,
    bar,
    answer: headlineWorse ? 'worse' : 'no different',
    headlineWorse,
    of: 'Good',
    winShare,
    survival,
    score,
    failures: [],
    leavesTheList: [],
  });

  test('a candidate that fails the bar ranks below any that holds it, whatever its win share', () => {
    const ranked = theCandidatesInTheAimsOrder([
      standing('candidate-01', 'fails', 0.3, 0.5, 9),
      standing('candidate-02', 'holds', -0.05, 0, 0),
      standing('candidate-03', 'holds', 0.01, 0, 0),
    ]);
    expect(ranked.map((s) => s.id)).toEqual(['candidate-03', 'candidate-02', 'candidate-01']);
  });

  test('after the bar, a candidate with a headline figure worse ranks below every one with none, whatever its win share', () => {
    const ranked = theCandidatesInTheAimsOrder([
      standing('candidate-01', 'holds', 0.3, 0.5, 9, 1),
      standing('candidate-02', 'holds', -0.05, 0, 0),
      standing('candidate-03', 'fails', 0.4, 0, 0),
    ]);
    expect(ranked.map((s) => s.id)).toEqual(['candidate-02', 'candidate-01', 'candidate-03']);
  });

  test('an even win share falls to survival, then to the Reckoning’s score, then to the order drawn', () => {
    const ranked = theCandidatesInTheAimsOrder([
      standing('candidate-01', 'holds', 0.02, 0.1, 1),
      standing('candidate-02', 'holds', 0.02, 0.1, 3),
      standing('candidate-03', 'holds', 0.02, 0.2, 0),
      standing('candidate-04', 'holds', 0.02, 0.1, 3),
      standing('candidate-05', 'holds', null, 0.9, 9),
    ]);
    expect(ranked.map((s) => s.id)).toEqual([
      'candidate-03',
      'candidate-02',
      'candidate-04',
      'candidate-01',
      'candidate-05',
    ]);
  });
});

// ── The search, through a stand-in for the league ──────────────────────────────────────────────────────────────────

type AMode = 'normal' | 'hostile';
/** How a made-up version plays: in how many games of each ten its Good realms win beyond their one in seven, and a
 *  main order it uses in only one game in ten (clearly below the bar's half: it fails; no headline figure moves). */
interface AMadeUpVersion {
  goodWinsMoreIn: number;
  rarelyUsed?: AlignmentAbilitySlug;
}
const TODAYS: AMadeUpVersion = { goodWinsMoreIn: 0 };
const theListByKey: Partial<Record<AlignmentAbilitySlug, WhyTheGamesNeedNotShowAnAbility>> =
  THE_ABILITIES_THE_GAMES_NEED_NOT_SHOW;
/** The bar's list the search is handed: a made-up figure today's bots miss, Embargo's share in both modes. */
const LISTED: AFigureTodaysBotsMiss[] = (['normal', 'hostile'] as const).map((mode) => ({
  ability: 'embargo',
  mode,
  row: 'KD-826',
}));
/** A main order not on that list. */
const A_MAIN_ORDER = THE_MAIN_ORDERS.find((k) => k !== 'embargo') ?? 'embargo';

/** One version's figures in game `j` of `mode`: each alignment wins in one game in seven (Good more, as `v` says);
 *  every ability used in every game (the listed ones too, so they leave the list), but BOT-S3's stand-ins and "cannot
 *  act" ones never, and `v.rarelyUsed` in one game in ten. */
function aVersionsFigures(j: number, mode: AMode, v: AMadeUpVersion): Stats {
  const s: Stats = {};
  ALIGNMENTS.forEach((alignment, a) => {
    const w = j % ALIGNMENTS.length === a || (alignment === 'Good' && j % 10 < v.goodWinsMoreIn) ? 1 : 0;
    s[`${WON_THE_GAME} | by alignment: ${alignment}`] = [w, 1];
    s[`${WON_THE_GAME} | by alignment and mode: ${alignment}, ${mode}`] = [w, 1];
  });
  for (const key of THE_ABILITY_KEYS) {
    const alignment = ALIGNMENT_ABILITIES[key].alignment;
    const entry = theListByKey[key];
    const shown = entry === undefined || entry.why === 'shown by its scenario';
    const u = shown && (key !== v.rarelyUsed || j % 10 < 1) ? 1 : 0;
    const base = theBaseOfAnAbilitysFigure(key);
    if (base) s[`${base} | by alignment: ${alignment}`] = [u, 1];
    s[`${ABILITY_USED_AT_ALL}${key} | by alignment and mode: ${alignment}, ${mode}`] = [u, 1];
  }
  return s;
}

/** 100 made-up deals, two games each: 100 normal games, then 100 hostile; today's version old. */
function aMadeUpLeague(theNew: AMadeUpVersion): ALeagueGamesResult[] {
  return Array.from({ length: 200 }, (_, i) => {
    const [j, mode]: [number, AMode] = i < 100 ? [i, 'normal'] : [i - 100, 'hostile'];
    return {
      id: `league-${String(i)}`,
      deal: `league-${String(Math.floor(i / 2))}`,
      side: i % 2 ? 'mirrored' : 'as dealt',
      seed: 3000 + Math.floor(i / 2),
      realms: 7,
      mode,
      versions: ['old', 'new', 'old', 'new', 'old', 'new', 'old'],
      turns: 20,
      ended: true,
      winner: 0,
      stats: { old: aVersionsFigures(j, mode, TODAYS), new: aVersionsFigures(j, mode, theNew) },
    };
  });
}

describe('the search, its leagues stood in for by made-up results', () => {
  const ENTRY = 'tuning.theStrengthRatioAKingsAttackWants';
  const moves = theWeightsASearchMoves([ENTRY], TODAY);
  const drawn = theCandidatesOfASearch(moves, 5, 3);
  /** Each candidate's made-up play, in the quick league and the full: the first fails the bar (a main order used in
   *  one game in ten) though its Good realms win most; the second wins more than the third in the quick league, the
   *  third more in the full. */
  const PLAYS: Record<string, { quick: AMadeUpVersion; full: AMadeUpVersion }> = {
    'candidate-01': {
      quick: { goodWinsMoreIn: 6, rarelyUsed: A_MAIN_ORDER },
      full: { goodWinsMoreIn: 6, rarelyUsed: A_MAIN_ORDER },
    },
    'candidate-02': { quick: { goodWinsMoreIn: 4 }, full: { goodWinsMoreIn: 1 } },
    'candidate-03': { quick: { goodWinsMoreIn: 2 }, full: { goodWinsMoreIn: 3 } },
  };
  const QUICK = theLeaguesGames('quick').slice(0, 2);
  const FULL = theLeaguesGames('quick').slice(2, 4);

  async function theSearch() {
    const played: string[] = [];
    const theCandidateOf = (version: unknown) => {
      const value = (version as { weights: { tuning: Record<string, number> } }).weights.tuning[
        'theStrengthRatioAKingsAttackWants'
      ];
      return drawn.find((c) => c.values[ENTRY] === value)?.id ?? 'none';
    };
    const outcome = await searchTheWeights(
      {
        today: TODAY,
        todayNamed: 'made up',
        moves,
        seed: 5,
        candidates: 3,
        finalists: 2,
        alignment: 'Good',
        quickGames: QUICK,
        fullGames: FULL,
        listed: LISTED,
      },
      (games: readonly ALeagueGame[], versions) => {
        const id = theCandidateOf(versions.new);
        const size = games[0]?.id === FULL[0]?.id ? 'full' : 'quick';
        played.push(`${id} ${size}`);
        const play = PLAYS[id];
        if (!play) throw new Error(`no play for ${id}`);
        return Promise.resolve(aMadeUpLeague(play[size]));
      },
    );
    return { outcome, played };
  }

  // one search for the cases below: five leagues' reports and bars, each resampling its deals (about 4 s in all)
  let found: Awaited<ReturnType<typeof theSearch>>;
  beforeAll(async () => {
    found = await theSearch();
  }, timeLimitGivenAsANumber(30_000).timeout);

  test('the three candidates are told apart by their drawn values', () => {
    expect(new Set(drawn.map((c) => c.values[ENTRY])).size).toBe(3);
  });

  test('each candidate plays the quick league; the best two by it, and only they, play the full league', () => {
    const { outcome, played } = found;
    expect(played).toEqual([
      'candidate-01 quick',
      'candidate-02 quick',
      'candidate-03 quick',
      'candidate-02 full',
      'candidate-03 full',
    ]);
    expect(theCandidatesInTheAimsOrder(outcome.quick).map((s) => s.id)).toEqual([
      'candidate-02',
      'candidate-03',
      'candidate-01',
    ]);
  });

  test('a candidate that fails the bar ranks last however much its Good realms win; a listed figure that now meets its bar does not fail it', () => {
    const { outcome } = found;
    const [first, second, third] = outcome.quick;
    expect([first?.bar, second?.bar, third?.bar]).toEqual(['fails', 'holds', 'holds']);
    expect((first?.winShare ?? 0) > (second?.winShare ?? 0)).toBe(true);
    expect(second?.leavesTheList.length).toBeGreaterThan(0);
    expect(second?.failures.length).toBe(second?.leavesTheList.length);
  });

  test('the best by the full league is proposed, its win share the Good realms’, and its files written', () => {
    const { outcome } = found;
    expect(outcome.proposed?.id).toBe('candidate-03');
    const [two, three] = outcome.full;
    expect(two?.of).toBe('Good');
    expect((three?.winShare ?? 0) > (two?.winShare ?? 0)).toBe(true);
    expect(Object.keys(outcome.files).sort()).toEqual([
      'league-report.json',
      'league-report.md',
      'league.json',
      'proposed-weights.json',
      'the-search.json',
    ]);
    expect(JSON.parse(outcome.files['proposed-weights.json'] ?? '{}')).toEqual(
      theVersionOfACandidate(TODAY, moves, drawn[2] ?? { id: '', values: {} }),
    );
  });
});
