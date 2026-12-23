// ── The weights each bot realm's seat plays, read live: the newest when no seat is set (B-17ad1, BOT-L1, A3, A15) ──
// Every weight a bot reads goes through this module. Each pass over the bot realms runs each realm's plan with that
// realm's seat in play (whileThisRealmsSeatPlays); a read outside any realm's plan, or by a realm with no seat, reads
// the newest weights. Seats are set only around a turn: resolveTurn's seats, which only the league's set-up hands it
// (B-17ad2; whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne). A live game sets none, so every realm plays the
// newest weights, and nothing here is saved.
// The slot is an object's property, never a top-level `let` (docs/traps.md, "Dice come from kcRng()": a `let` a module
// exports is read stale once the module is loaded into the vm). Read a weight here at the moment it is used: a copy
// taken when a module loads keeps the newest weights for ever, whatever seat plays
// (tests/static/the-bots-read-their-weights-only-through-the-seat-in-play-never-a-copy-taken-at-load.test.ts).
import { KC_ALIGNMENTS } from '../../content/kingdoms-call-data.ts';
import type {
  AKindAnAlignmentsOverlayReaches,
  TheOverlayOfAnAlignmentOnABotVersionsWeights,
  TheWeightsOfABotVersion,
} from '../../schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import {
  THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
  THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
  isAKindAnAlignmentsOverlayReaches,
  theKindsAnAlignmentsOverlayReaches,
  theWeightsOfThisKindUnderTheOverlaysOfEachAlignment,
} from './the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';

/** A bot version's weights a seat plays: its weights file, and what each alignment changes in it. */
export interface ABotVersionsWeightsAndTheOverlayOfEachAlignment {
  readonly weights: TheWeightsOfABotVersion;
  readonly overlays: Readonly<Record<string, TheOverlayOfAnAlignmentOnABotVersionsWeights | undefined>>;
}

/** The newest weights: the first version's, under each alignment's overlay. */
export const THE_NEWEST_WEIGHTS_OF_THE_BOTS: ABotVersionsWeightsAndTheOverlayOfEachAlignment = {
  weights: THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
  overlays: THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
};

/** The seats of this turn (a realm's index → the weights its seat plays), whether every bot realm that plans must have
 *  one (a turn the league seats), and the weights in play now. */
const theSlot: {
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>;
  everyRealmThatPlansIsSeated: boolean;
  inPlay: ABotVersionsWeightsAndTheOverlayOfEachAlignment;
} = { seats: new Map(), everyRealmThatPlansIsSeated: false, inPlay: THE_NEWEST_WEIGHTS_OF_THE_BOTS };

/** Runs `run` with these seats set (a realm with none plays the newest weights), and sets back the seats before, also
 *  when it throws. */
export function whileTheseSeatsArePlayed<T>(
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>,
  run: () => T,
): T {
  return withTheSlotSetTo(seats, false, run);
}

/** A turn the league seats (B-17ad2): runs `run` with these seats set, and a bot realm that plans with no seat among
 *  them stops the turn, rather than play the newest weights unseen. With no seats given, nothing is strict: every realm
 *  plays the newest weights, as in a live game. A call into the bots in the middle of a phase plans for no realm: it
 *  reads the newest, and never stops the turn. */
export function whileTheseSeatsArePlayedAndEveryBotRealmThatPlansHasOne<T>(
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>,
  run: () => T,
): T {
  return withTheSlotSetTo(seats, seats.size > 0, run);
}

function withTheSlotSetTo<T>(
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>,
  everyRealmThatPlansIsSeated: boolean,
  run: () => T,
): T {
  const theSeatsBefore = theSlot.seats;
  const theStrictnessBefore = theSlot.everyRealmThatPlansIsSeated;
  theSlot.seats = seats;
  theSlot.everyRealmThatPlansIsSeated = everyRealmThatPlansIsSeated;
  try {
    return run();
  } finally {
    theSlot.seats = theSeatsBefore;
    theSlot.everyRealmThatPlansIsSeated = theStrictnessBefore;
  }
}

/** Runs a realm's `plan` with its seat's weights in play (the newest, if it has no seat), and puts back the weights in
 *  play before, also when it throws. Each pass over the bot realms calls it inside its loop, one realm at a time. In a
 *  turn the league seats, a realm with no seat throws. */
export function whileThisRealmsSeatPlays<T>(pi: number, plan: () => T): T {
  const theWeightsBefore = theSlot.inPlay;
  const theSeat = theSlot.seats.get(pi);
  if (!theSeat && theSlot.everyRealmThatPlansIsSeated)
    throw new Error(
      `bot realm ${String(pi)} plans in a turn whose seats are given, but no seat is given for it (seated: ${[...theSlot.seats.keys()].join(', ')})`,
    );
  theSlot.inPlay = theSeat ?? THE_NEWEST_WEIGHTS_OF_THE_BOTS;
  try {
    return plan();
  } finally {
    theSlot.inPlay = theWeightsBefore;
  }
}

/** A pass's loop over the bot realms: each realm's `plan`, one realm at a time, with its seat's weights in play. */
export function eachBotRealmPlansInItsSeat(realms: ReadonlySet<number>, plan: (pi: number) => void): void {
  realms.forEach((pi) => {
    whileThisRealmsSeatPlays(pi, () => {
      plan(pi);
    });
  });
}

/** A pass's loop over the computer realms' inputs (B-17cg to B-17cj), by seat in their order: each realm's `plan`,
 *  handed its input and its seat, one realm at a time, with its seat's weights in play. */
export function eachComputerRealmPlansFromItsInputInItsSeat<TheInput>(
  theInputs: ReadonlyMap<number, TheInput>,
  plan: (input: TheInput, pi: number) => void,
): void {
  theInputs.forEach((input, pi) => {
    whileThisRealmsSeatPlays(pi, () => {
      plan(input, pi);
    });
  });
}

/** The weights in play now: the seat of the realm planning, or the newest. */
export function theWeightsInPlayNow(): ABotVersionsWeightsAndTheOverlayOfEachAlignment {
  return theSlot.inPlay;
}

function isAKindOfWeight(name: string): name is keyof TheWeightsOfABotVersion {
  return Object.hasOwn(THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION, name);
}

/** One kind's weights as a live view: each name reads the weights in play at the moment it is read. */
function aLiveViewOfThisKind<Kind extends keyof TheWeightsOfABotVersion>(
  kind: Kind,
): Readonly<TheWeightsOfABotVersion[Kind]> {
  const theView = { ...THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION[kind] };
  for (const name of Object.keys(theView))
    Object.defineProperty(theView, name, {
      enumerable: true,
      get: (): unknown => Reflect.get(theSlot.inPlay.weights[kind], name),
    });
  return Object.freeze(theView);
}

/** The bots' weights as the realm planning now reads them: every kind a live view of the weights in play (an alias of
 *  a kind, `const theX = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.kind`, stays live; a name read at load does not). Each view
 *  goes in through `Object.defineProperty`'s `value`, which TypeScript doesn't check: the object keeps the newest
 *  file's type, and aLiveViewOfThisKind gives each kind that same type. */
export const THE_WEIGHTS_OF_THE_SEAT_IN_PLAY: Readonly<TheWeightsOfABotVersion> = (() => {
  const theViews = { ...THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION };
  for (const kind of Object.keys(theViews).filter(isAKindOfWeight))
    Object.defineProperty(theViews, kind, { enumerable: true, value: aLiveViewOfThisKind(kind) });
  return Object.freeze(theViews);
})();

/** The weights of one kind a realm of this alignment reads in the seat in play: the seat's weights under its overlay
 *  for the alignment (theWeightsOfThisKindUnderTheOverlaysOfEachAlignment). It takes only a kind an overlay may change
 *  (THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES): to read another with the alignment, add it to that list. */
export function theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay<
  Kind extends AKindAnAlignmentsOverlayReaches,
>(kind: Kind, alignment: string | null | undefined): TheWeightsOfABotVersion[Kind] {
  const { weights, overlays } = theSlot.inPlay;
  return theWeightsOfThisKindUnderTheOverlaysOfEachAlignment(weights, overlays, kind, alignment);
}

function isAnAlignment(name: string): boolean {
  return KC_ALIGNMENTS.some((alignment) => alignment === name);
}

/** Whether `handed` is a plain object (not a list, not null). */
function isAPlainObject(handed: unknown): handed is Record<string, unknown> {
  return typeof handed === 'object' && handed !== null && !Array.isArray(handed);
}

/** What is wrong with `handed` as a weights file (every kind of the newest weights and every name in it, each a finite
 *  number, and nothing else), or '' if nothing. */
function whatIsWrongWithAWeightsFile(handed: unknown): string {
  if (!isAPlainObject(handed)) return 'not an object of each kind and its weights';
  for (const kind of Object.keys(handed)) if (!isAKindOfWeight(kind)) return `"${kind}" is not a kind of weight`;
  for (const kind of Object.keys(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights).filter(isAKindOfWeight)) {
    const names: unknown = handed[kind];
    if (!isAPlainObject(names)) return `${kind} is missing`;
    const theNames = Object.keys(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights[kind]);
    for (const name of Object.keys(names)) if (!theNames.includes(name)) return `${kind}.${name} is not a weight`;
    for (const name of theNames)
      if (typeof names[name] !== 'number' || !Number.isFinite(names[name])) return `${kind}.${name} is not a number`;
  }
  return '';
}

function isAWeightsFile(handed: unknown): handed is TheWeightsOfABotVersion {
  return whatIsWrongWithAWeightsFile(handed) === '';
}

/** What is wrong with `handed` as an alignment's overlay (any kinds of the newest weights, any of their names, each a
 *  finite number), or '' if nothing. */
function whatIsWrongWithAnOverlay(handed: unknown): string {
  if (!isAPlainObject(handed)) return 'not an object of each kind and its weights';
  for (const [kind, names] of Object.entries(handed)) {
    if (!isAKindOfWeight(kind)) return `"${kind}" is not a kind of weight`;
    if (!isAKindAnAlignmentsOverlayReaches(kind))
      return `an overlay on ${kind} changes nothing: it may change only ${theKindsAnAlignmentsOverlayReaches().join(', ')}, the kinds the bots read with the realm's alignment`;
    if (!isAPlainObject(names)) return `${kind} is not an object of its weights`;
    const theNames = Object.keys(THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights[kind]);
    for (const [name, n] of Object.entries(names)) {
      if (!theNames.includes(name)) return `${kind}.${name} is not a weight`;
      if (typeof n !== 'number' || !Number.isFinite(n)) return `${kind}.${name} is not a number`;
    }
  }
  return '';
}

function isAnAlignmentsOverlay(handed: unknown): handed is TheOverlayOfAnAlignmentOnABotVersionsWeights {
  return whatIsWrongWithAnOverlay(handed) === '';
}

/** The seats the league hands a turn (B-17ad2), as plain data: a realm's index → its weights file (`weights`) and what
 *  each alignment changes in it (`overlays`; none if left out). Each is checked against the newest weights file, whose
 *  shape is the version's schema (TheWeightsOfABotVersionSchema: the file satisfies it): a weights file has every
 *  kind and name, an overlay any of them in a kind the bots read with the alignment
 *  (THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES) under an alignment's name, each a finite number, and neither a name the
 *  newest file lacks. The engine
 *  doesn't parse with the schema itself: only the save's upgrade imports the schemas for code (dependency-cruiser's
 *  rule), so Zod stays in the GM page's upgrade. Nothing given is no seats; anything else is refused, with what was
 *  wrong. */
export function theSeatsOfTheBotRealmsFromWhatTheLeagueHands(
  handed: unknown,
): ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment> {
  const seats = new Map<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>();
  if (handed == null) return seats;
  if (!isAPlainObject(handed)) throw new Error('the seats must be an object of each bot realm’s index and its weights');
  for (const [realm, seat] of Object.entries(handed)) {
    if (!/^(0|[1-9]\d*)$/.test(realm)) throw new Error(`a seat is given for "${realm}", not a realm's index`);
    const weights: unknown = isAPlainObject(seat) ? seat['weights'] : undefined;
    if (!isAWeightsFile(weights))
      throw new Error(`realm ${realm}'s weights don't fit the schema: ${whatIsWrongWithAWeightsFile(weights)}`);
    const handedOverlays: unknown = (isAPlainObject(seat) ? seat['overlays'] : undefined) ?? {};
    if (!isAPlainObject(handedOverlays))
      throw new Error(`realm ${realm}'s overlays must be an object of each alignment and its overlay`);
    const overlays: Record<string, TheOverlayOfAnAlignmentOnABotVersionsWeights> = {};
    for (const [alignment, overlay] of Object.entries(handedOverlays)) {
      if (!isAnAlignment(alignment)) throw new Error(`realm ${realm}'s overlays name "${alignment}", not an alignment`);
      if (!isAnAlignmentsOverlay(overlay))
        throw new Error(
          `realm ${realm}'s overlay for ${alignment} doesn't fit the schema: ${whatIsWrongWithAnOverlay(overlay)}`,
        );
      overlays[alignment] = overlay;
    }
    seats.set(Number(realm), { weights, overlays });
  }
  return seats;
}
