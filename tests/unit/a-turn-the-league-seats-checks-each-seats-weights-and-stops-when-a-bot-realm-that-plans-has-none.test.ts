// A turn the league seats checks each seat's weights and stops when a bot realm that plans has none (BOT-L1):
// the seats the league hands resolveTurn are plain data, each realm's weights file checked to the version's schema
// (every kind and name of the newest weights file, which satisfies it, each a number, and no other name) and each
// alignment's overlay to the overlay's (the kinds the bots read with the alignment, any of their names); anything else is refused before the turn reads the save. While such a turn
// resolves, a bot realm that plans with no seat stops it (it would play the newest weights unseen); a read outside any
// realm's plan (the engine's calls into the bots in the middle of a phase) reads the newest and never stops it; with no
// seats given nothing is strict, as in a live game.
// Level 1 (unit): the parser and the slot called directly, and resolveTurn refusing the seats before the save; a whole
// game would test the passes, which
// unit/each-bot-realm-reads-the-weights-its-seat-plays-in-each-pass-and-the-newest-elsewhere.test.ts and the
// simulation's seated games cover
// (simulation/every-seat-on-changed-weights-plays-as-the-newest-weights-edited-to-them-in-whole-bot-games.test.ts).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { resolveTurn } from '../../src/engine/run-turn.ts';
import {
  THE_NEWEST_WEIGHTS_OF_THE_BOTS,
  theSeatsOfTheBotRealmsFromWhatTheLeagueHands,
  theWeightsInPlayNow,
  whileTheseSeatsArePlayed,
  whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne,
  whileThisRealmsSeatPlays,
} from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES } from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';

/** The newest weights as a weights file holds them: plain data, as the league reads it from a file. */
const aWeightsFile = (): Record<string, Record<string, number>> =>
  JSON.parse(JSON.stringify(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights)) as Record<string, Record<string, number>>;

describe('the seats the league hands a turn, read by their schemas', () => {
  test('nothing given is no seats', () => {
    expect(theSeatsOfTheBotRealmsFromWhatTheLeagueHands(undefined).size).toBe(0);
    expect(theSeatsOfTheBotRealmsFromWhatTheLeagueHands(null).size).toBe(0);
  });

  test('a seat a realm: its weights file, and its overlays (none if left out)', () => {
    const changed = aWeightsFile();
    const tuning = changed['tuning'] ?? {};
    tuning['theStrengthRatioAKingsAttackWants'] = 2.7;
    const seats = theSeatsOfTheBotRealmsFromWhatTheLeagueHands({
      1: { weights: changed, overlays: { Good: { gold: { theLeastGoldTheChestKeepsOnAWarFooting: 5 } } } },
      3: { weights: aWeightsFile() },
    });
    expect([...seats.keys()]).toEqual([1, 3]);
    expect(seats.get(1)?.weights.tuning.theStrengthRatioAKingsAttackWants).toBe(2.7);
    expect(seats.get(1)?.overlays['Good']?.gold?.theLeastGoldTheChestKeepsOnAWarFooting).toBe(5);
    expect(seats.get(3)?.weights).toEqual(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights);
    expect(seats.get(3)?.overlays).toEqual({});
  });

  test('a weights file missing a name, a name not a number, or a name no version has, is refused with its realm', () => {
    const missing = aWeightsFile();
    delete missing['tuning']?.['theStrengthRatioAKingsAttackWants'];
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 2: { weights: missing } })).toThrow(
      /realm 2's weights don't fit the schema/,
    );
    const words = { ...aWeightsFile(), war: { ...aWeightsFile()['war'], theLowestTheBarForWarFalls: 'low' } };
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 0: { weights: words } })).toThrow(/realm 0's weights/);
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 0: {} })).toThrow(/realm 0's weights/);
    const extra = { ...aWeightsFile(), war: { ...aWeightsFile()['war'], aWeightNoVersionHas: 1 } };
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 0: { weights: extra } })).toThrow(
      /realm 0's weights don't fit the schema: war.aWeightNoVersionHas is not a weight/,
    );
  });

  test('an overlay that is not numbers, a seat not under a realm’s index, or seats not an object, is refused', () => {
    expect(() =>
      theSeatsOfTheBotRealmsFromWhatTheLeagueHands({
        1: {
          weights: aWeightsFile(),
          overlays: { Evil: { gold: { theLeastGoldTheChestKeepsOnAWarFooting: 'high' } } },
        },
      }),
    ).toThrow(/realm 1's overlay for Evil/);
    expect(() =>
      theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 1: { weights: aWeightsFile(), overlays: [] } }),
    ).toThrow(/realm 1's overlays/);
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ first: { weights: aWeightsFile() } })).toThrow(
      /not a realm's index/,
    );
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands([{ weights: aWeightsFile() }])).toThrow(
      /must be an object/,
    );
  });

  test.each([
    [
      'a kind no version has',
      () => ({ ...aWeightsFile(), aKindNoVersionHas: {} }),
      /"aKindNoVersionHas" is not a kind/,
    ],
    [
      'a number that is not finite',
      () => ({ ...aWeightsFile(), war: { ...aWeightsFile()['war'], theLowestTheBarForWarFalls: Infinity } }),
      /war.theLowestTheBarForWarFalls is not a number/,
    ],
  ])('a weights file with %s is refused', (_what, weights, why) => {
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 1: { weights: weights() } })).toThrow(why);
  });

  test.each([
    [
      'a kind no version has',
      { aKindNoVersionHas: {} },
      /overlay for Good doesn't fit the schema: "aKindNoVersionHas"/,
    ],
    ['a name the newest file lacks', { gold: { aWeightNoVersionHas: 1 } }, /gold.aWeightNoVersionHas is not a weight/],
    ['a kind that is not an object of weights', { gold: 0.5 }, /gold is not an object of its weights/],
  ])('an overlay with %s is refused', (_what, overlay, why) => {
    expect(() =>
      theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 1: { weights: aWeightsFile(), overlays: { Good: overlay } } }),
    ).toThrow(why);
  });

  test("an overlay on a kind the bots don't read with the realm's alignment is refused, naming the kinds it may change; each kind it may change is taken (B-31's sweep)", () => {
    const theKinds = Object.keys(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights);
    const anOverlayOn = (kind: string) => ({ [kind]: {} });
    const seated = (kind: string) => () =>
      theSeatsOfTheBotRealmsFromWhatTheLeagueHands({
        1: { weights: aWeightsFile(), overlays: { Good: anOverlayOn(kind) } },
      });
    expect(THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES.length, 'the kinds an overlay may change').toBe(8);
    const reached = (kind: string) => THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES.some((k) => k === kind);
    const theOthers = theKinds.filter((kind) => !reached(kind));
    expect(theOthers.length, 'the kinds no overlay may change').toBe(theKinds.length - 8);
    for (const kind of THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES) expect(seated(kind), kind).not.toThrow();
    for (const kind of theOthers)
      expect(seated(kind), kind).toThrow(
        new RegExp(
          `overlay for Good doesn't fit the schema: an overlay on ${kind} changes nothing: it may change only gold,`,
        ),
      );
  });

  test('an overlay under a name that is not an alignment, or a realm’s index with a leading zero, is refused', () => {
    expect(() =>
      theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 1: { weights: aWeightsFile(), overlays: { Goood: {} } } }),
    ).toThrow(/realm 1's overlays name "Goood", not an alignment/);
    expect(() => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ '01': { weights: aWeightsFile() } })).toThrow(
      /"01", not a realm's index/,
    );
    expect([...theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 0: { weights: aWeightsFile() } }).keys()]).toEqual([0]);
  });

  test('resolveTurn refuses seats that don’t fit before it reads the save', () => {
    expect(() => resolveTurn('not a saved game', [], 1, 1, { 1: { weights: {} } })).toThrow(/realm 1's weights/);
  });
});

describe('in a turn the league seats, a bot realm that plans needs a seat', () => {
  const theSeats = () => theSeatsOfTheBotRealmsFromWhatTheLeagueHands({ 1: { weights: aWeightsFile() } });

  test('a realm with no seat stops the turn; a seated realm plans in its seat', () => {
    const seats = theSeats();
    whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne(seats, () => {
      expect(() => whileThisRealmsSeatPlays(0, () => 'planned')).toThrow(
        /bot realm 0 plans in a turn whose seats are given, but no seat is given for it/,
      );
      expect(whileThisRealmsSeatPlays(1, () => theWeightsInPlayNow())).toBe(seats.get(1));
    });
  });

  test('a read outside any realm’s plan reads the newest weights and never stops the turn', () => {
    whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne(theSeats(), () => {
      expect(theWeightsInPlayNow()).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    });
  });

  test('with no seats given, or seats set directly, or after the turn, a realm with no seat plays the newest', () => {
    whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne(new Map(), () => {
      expect(whileThisRealmsSeatPlays(0, () => theWeightsInPlayNow())).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    });
    whileTheseSeatsArePlayed(theSeats(), () => {
      expect(whileThisRealmsSeatPlays(0, () => theWeightsInPlayNow())).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
    });
    expect(() =>
      whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne(theSeats(), () => {
        throw new Error('a turn that fails');
      }),
    ).toThrow('a turn that fails');
    expect(whileThisRealmsSeatPlays(0, () => theWeightsInPlayNow())).toBe(THE_NEWEST_WEIGHTS_OF_THE_BOTS);
  });
});
