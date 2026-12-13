// ── VERSION 4: THE BARROWS A RUNNING WORLD IS GIVEN (B-09h item 1, 2026-12-13) ────
// The numbered step of version 4 (THE_NUMBERED_STEPS_OF_THE_UPGRADE, upgrade-a-saved-game-and-check-it.ts). On a save
// below version 4, once, after the upgrade's passes and before the check, a world with an Undead realm is given its
// barrows by the rule that places a new world's (R-331), hidden until found: theBarrowsPlaced, drawing from a stream
// seeded by the world itself (its map's size and its provinces' names), not the turn's dice, so every copy of the save
// (the check before the turn's included) gains the same barrows. A world with no Undead realm gains none and draws
// nothing (R-332); one that holds a barrow already gains none. It writes no line.
import { kcRngStream } from '../rng.ts';
import {
  type ARealmAsTheBarrowsRead,
  type AWorldAsTheBarrowsAreLaidIn,
  theBarrowsPlaced,
  theSeedOfAWorldsBarrows,
} from '../world/the-barrows-placed-in-a-world-with-an-undead-realm.ts';

/** A save as the step reads it: its world and its realms. */
export interface ASaveAsVersion4sStepReadsIt {
  readonly world: AWorldAsTheBarrowsAreLaidIn;
  readonly players: readonly (ARealmAsTheBarrowsRead | null | undefined)[];
}

/** Gives an older save's world its barrows, in place. */
export function theBarrowsARunningWorldIsGiven(save: ASaveAsVersion4sStepReadsIt): void {
  theBarrowsPlaced(save.world, save.players, kcRngStream(theSeedOfAWorldsBarrows(save.world)));
}
