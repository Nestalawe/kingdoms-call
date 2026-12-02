// ── The weights each bot realm's seat plays, read live: the newest when no seat is set (B-17ad1, BOT-L1, A3, A15) ──
// Every weight a bot reads goes through this module. Each pass over the bot realms runs each realm's plan with that
// realm's seat in play (whileThisRealmsSeatPlays); a read outside any realm's plan, or by a realm with no seat, reads
// the newest weights. Seats are set only around a turn (whileTheseSeatsArePlayed), by the league's set-up (B-17ad2): a
// live game sets none, so every realm plays the newest weights, and nothing here is saved.
// The slot is an object's property, never a top-level `let` (docs/traps.md, "Dice come from kcRng()": a `let` a module
// exports is read stale once the module is loaded into the vm). Read a weight here at the moment it is used: a copy
// taken when a module loads keeps the newest weights for ever, whatever seat plays
// (tests/static/the-bots-read-their-weights-only-through-the-seat-in-play-never-a-copy-taken-at-load.test.ts).
import type {
  TheOverlayOfAnAlignmentOnABotVersionsWeights,
  TheWeightsOfABotVersion,
} from '../../schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import {
  THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
  THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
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

/** The seats of this turn (a realm's index → the weights its seat plays) and the weights in play now. */
const theSlot: {
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>;
  inPlay: ABotVersionsWeightsAndTheOverlayOfEachAlignment;
} = { seats: new Map(), inPlay: THE_NEWEST_WEIGHTS_OF_THE_BOTS };

/** Runs `run` with these seats set (a realm with none plays the newest weights), and sets back the seats before, also
 *  when it throws. */
export function whileTheseSeatsArePlayed<T>(
  seats: ReadonlyMap<number, ABotVersionsWeightsAndTheOverlayOfEachAlignment>,
  run: () => T,
): T {
  const theSeatsBefore = theSlot.seats;
  theSlot.seats = seats;
  try {
    return run();
  } finally {
    theSlot.seats = theSeatsBefore;
  }
}

/** Runs a realm's `plan` with its seat's weights in play (the newest, if it has no seat), and puts back the weights in
 *  play before, also when it throws. Each pass over the bot realms calls it inside its loop, one realm at a time. */
export function whileThisRealmsSeatPlays<T>(pi: number, plan: () => T): T {
  const theWeightsBefore = theSlot.inPlay;
  theSlot.inPlay = theSlot.seats.get(pi) ?? THE_NEWEST_WEIGHTS_OF_THE_BOTS;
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
 *  for the alignment (theWeightsOfThisKindUnderTheOverlaysOfEachAlignment). */
export function theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay<
  Kind extends keyof TheWeightsOfABotVersion,
>(kind: Kind, alignment: string | null | undefined): TheWeightsOfABotVersion[Kind] {
  const { weights, overlays } = theSlot.inPlay;
  return theWeightsOfThisKindUnderTheOverlaysOfEachAlignment(weights, overlays, kind, alignment);
}
