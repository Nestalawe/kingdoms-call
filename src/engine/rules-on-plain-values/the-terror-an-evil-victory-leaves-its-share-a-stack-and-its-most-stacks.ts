// ── The Terror an Evil victory leaves: its share a stack and its most stacks ────
// Each stack of Terror lasts three turns (R-530), and all go when the province changes hands (R-307); while it lasts it
// weakens the province's defenders against the Terror's realm and
// its allies (−10% strength per stack, at most 3 stacks: −30%). The constants below are read by the engine
// (spreadTerror, weakenTheDefendersByTheTerrorThere in src/engine/battle/evil-terror.ts) and by buildTurnReport too (terrorReadingOf in
// src/views/turn-report.ts), which shows Evil realms the reading: one copy of the figures, on plain values
// (src/engine/rules-on-plain-values/). Reign of Terror sets a province's own share. The figure a player is shown of it is
// worked out here once too, for the report's reading and the battle's lines alike.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { dispFloor } from './a-number-shown-to-a-player-rounded-down.ts';

export const TERROR_PCT_PER_STACK = 0.1,
  TERROR_MAX_STACKS = 3;
/** The turns a stack of Terror works in, the turn it is laid in the first (its row's: R-530). */
export const THE_TURNS_A_STACK_OF_TERROR_LASTS = ALIGNMENT_ABILITIES.terror.theNumbers.theTurnsAStackLasts.value;

/** The turn at whose start a stack of Terror laid on a turn is gone: laid on turn N it works on N, N+1 and N+2, and is
 *  gone at the start of N+3 (R-530). */
export function theTurnAtWhoseStartAStackOfTerrorFades(theTurnItWasLaidOn: number): number {
  return theTurnItWasLaidOn + THE_TURNS_A_STACK_OF_TERROR_LASTS;
}

/** The Terror's figure a player is shown: the share of its defenders' strength it takes (a stack's share, or the
 *  stacks' together), as a percentage rounded down, as every number shown is (dispFloor). */
export function theTerrorsFigureShown(theShareItTakes: number): number {
  return dispFloor(theShareItTakes * 100);
}
