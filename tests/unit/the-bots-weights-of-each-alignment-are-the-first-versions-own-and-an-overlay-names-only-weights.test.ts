// The bots' weights of each alignment are the first version's own, and an overlay names only weights (B-17ac, BOT-W3).
// A bot reads the weights of a kind through its realm's alignment
// (theWeightsOfThisKindABotOfThisAlignmentReads): the first version's, each name its alignment's overlay sets taking
// the overlay's number. Every alignment's overlay is empty, so every alignment reads, in every kind, exactly the
// version's numbers, and a realm of none reads as the alignment the content names. The overlays' shape is the
// schema's (TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema): parsed strictly, each overlay passes, and a name that
// isn't a weight, a kind that isn't a kind, or a number in words is refused. On made-up overlays, an overlay's number
// takes the version's place for its own alignment alone, in its own kind and name alone.
//
// Level 1 (unit): the weights module and its schema are imported, the reads compared and the overlays parsed; no game
// is played, and no lower level reads a module.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import {
  THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
  THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
  theWeightsOfThisKindABotOfThisAlignmentReads,
  theWeightsOfThisKindUnderTheOverlaysOfEachAlignment,
} from '../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';
import {
  TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema,
  type TheWeightsOfABotVersion,
} from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import { strictIssues } from '../lib/strict-schema.ts';

/** Every kind of the first version's weights, as the compiler types them. */
const theKinds = (Object.keys(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION) satisfies string[]).filter(
  (kind): kind is keyof TheWeightsOfABotVersion => kind in THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
);

test("every alignment, and a realm of none, reads in every kind the first version's own weights", () => {
  expect(theKinds.length, 'the kinds read').toBe(61);
  for (const alignment of [...KC_ALIGNMENTS, '', null, undefined]) {
    for (const kind of theKinds) {
      expect(theWeightsOfThisKindABotOfThisAlignmentReads(kind, alignment), `${String(alignment)}'s ${kind}`).toEqual(
        THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION[kind],
      );
    }
  }
});

test("an overlay's number takes the version's place for its own alignment's realm, in its own kind and name only", () => {
  const W = THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION;
  // made-up overlays: an Evil realm's chest keeps more gold on a war footing, a Neutral realm chases fewer titles
  const theOverlays = {
    Evil: { gold: { theLeastGoldTheChestKeepsOnAWarFooting: 7 } },
    Neutral: { title: { theMostTitlesARealmChases: 1 } },
  };
  const read = <Kind extends keyof TheWeightsOfABotVersion>(kind: Kind, alignment: string | null) =>
    theWeightsOfThisKindUnderTheOverlaysOfEachAlignment(W, theOverlays, kind, alignment);
  expect(read('gold', 'Evil'), "an Evil realm's gold").toEqual({
    ...W.gold,
    theLeastGoldTheChestKeepsOnAWarFooting: 7,
  });
  expect(read('gold', 'Good'), "a Good realm's gold").toEqual(W.gold);
  expect(read('title', 'Evil'), "an Evil realm's titles").toEqual(W.title);
  expect(read('title', null), "a realm of none's titles").toEqual({ ...W.title, theMostTitlesARealmChases: 1 });
  expect(W.gold.theLeastGoldTheChestKeepsOnAWarFooting, "the version's own, untouched").toBe(2);
});

test('every alignment has an overlay, and each sets no number', () => {
  expect(Object.keys(THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS).sort()).toEqual(
    [...KC_ALIGNMENTS].sort(),
  );
  for (const [alignment, overlay] of Object.entries(THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS))
    expect(overlay, `${alignment}'s overlay`).toEqual({});
});

test("each alignment's overlay parses with its schema's strict version", () => {
  for (const [alignment, overlay] of Object.entries(THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS))
    expect(strictIssues(TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema, overlay), alignment).toEqual([]);
});

test("the overlay's schema takes any weight's own name with a number, and refuses a name that isn't a weight, a kind that isn't a kind and a number in words", () => {
  /** Each issue of an overlay parsed strictly, as its path and its code (`gold: unrecognized_keys`). */
  const theIssues = (value: unknown): string[] =>
    strictIssues(TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema, value).map((issue) =>
      issue.split(' ').slice(0, 2).join(' '),
    );
  expect(theIssues({ gold: { theLeastGoldTheChestKeepsOnAWarFooting: 3 } }), 'a weight of the gold').toEqual([]);
  expect(theIssues({ gold: { aWeightTheSchemaDoesNotName: 3 } }), 'a name that is not a weight').toEqual([
    'gold: unrecognized_keys',
  ]);
  expect(theIssues({ aKindTheSchemaDoesNotName: {} }), 'a kind that is not a kind').toEqual([': unrecognized_keys']);
  // a kind the bots don't read with the realm's alignment: an overlay on it would change nothing (B-31's sweep)
  expect(
    theIssues({ tuning: { theStrengthRatioAKingsAttackWants: 2 } }),
    'a kind no read takes with the alignment',
  ).toEqual([': unrecognized_keys']);
  expect(theIssues({ gold: { theLeastGoldTheChestKeepsOnAWarFooting: 'three' } }), 'a number in words').toEqual([
    'gold.theLeastGoldTheChestKeepsOnAWarFooting: invalid_type',
  ]);
});
