// The tuning tool's search (B-17ah; BOT-W4, A9), with no game played: the weights a run names, the candidates drawn
// around today's values from a fixed seed, and their ranking by the aims in order (the competence bar first, then the
// win share, survival, the Reckoning's score). Level 1: the draw and the ranking are pure functions of their inputs; the
// leagues that judge the candidates are the level-3 case's
// (simulation/the-tuning-tool-started-twice-from-one-seed-writes-the-same-files-byte-for-byte.test.ts).
import { describe, expect, test } from 'vitest';
import {
  theCandidatesInTheAimsOrder,
  theCandidatesOfASearch,
  theVersionOfACandidate,
  theWeightsASearchMoves,
  type ACandidatesStanding,
} from '../../tools/balance/the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts';

/** A made-up version: two kinds, a few names, and an overlay that changes one name for the Good realms. */
const TODAY = {
  weights: {
    tuning: { theStrengthRatioAKingsAttackWants: 1.5, theGoldKeptInHandBeforeAnyRecruiting: 40 },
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

describe('the weights a search moves', () => {
  test('a kind.name entry moves the version’s own weight; Alignment:kind.name the overlay’s, from its value today', () => {
    const moves = theWeightsASearchMoves(NAMED, TODAY);
    expect(moves.map((m) => [m.entry, m.today, m.range])).toEqual([
      ['tuning.theStrengthRatioAKingsAttackWants', 1.5, [0.75, 2.25]],
      ['missionsSignatureOrders.theTaxBelowWhichAProvinceIsPassedOver', 4, [2, 6]],
      ['Good:tuningOfAnAlignment.theFactorTheAssaultMarginIsTakenBy', 0.8, [0.4, 1.2]],
    ]);
  });

  test('a range the run states takes the place of the spread around today’s value', () => {
    const [move] = theWeightsASearchMoves(['tuningOfAnAlignment.aWeightAtNought=0..2'], TODAY);
    expect(move?.range).toEqual([0, 2]);
  });

  test('a weight at nought with no range, a name the version lacks and an overlay on a kind it can’t reach are refused', () => {
    expect(() => theWeightsASearchMoves(['tuningOfAnAlignment.aWeightAtNought'], TODAY)).toThrow(/at 0/);
    expect(() => theWeightsASearchMoves(['tuning.noSuchWeight'], TODAY)).toThrow(/no weight/);
    expect(() => theWeightsASearchMoves(['Good:tuning.theStrengthRatioAKingsAttackWants'], TODAY)).toThrow(/KD-594/);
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
  ): ACandidatesStanding => ({ id, bar, winShare, survival, score, failures: [] });

  test('a candidate that fails the bar ranks below any that holds it, whatever its win share', () => {
    const ranked = theCandidatesInTheAimsOrder([
      standing('candidate-01', 'fails', 0.3, 0.5, 9),
      standing('candidate-02', 'holds', -0.05, 0, 0),
      standing('candidate-03', 'holds', 0.01, 0, 0),
    ]);
    expect(ranked.map((s) => s.id)).toEqual(['candidate-03', 'candidate-02', 'candidate-01']);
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
