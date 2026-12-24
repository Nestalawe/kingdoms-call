// ── The Terror an Evil victory leaves: its share a stack and its most stacks ────
// Terror lasts until the province changes hands (R-307, R-309), weakening its defenders against the Terror's realm and
// its allies (−10% strength per stack, at most 3 stacks: −30%). The two constants below are read by the engine
// (spreadTerror, weakenTheDefendersByTheTerrorThere in src/engine/battle/evil-terror.ts) and by buildTurnReport too (terrorReadingOf in
// src/views/turn-report.ts), which shows Evil realms the reading: one copy of the figures, on plain values
// (src/engine/rules-on-plain-values/). Reign of Terror sets a province's own share. The figure a player is shown of it is
// worked out here once too, for the report's reading and the battle's lines alike.
import { dispFloor } from './a-number-shown-to-a-player-rounded-down.ts';

export const TERROR_PCT_PER_STACK = 0.1,
  TERROR_MAX_STACKS = 3;

/** The Terror's figure a player is shown: the share of its defenders' strength it takes (a stack's share, or the
 *  stacks' together), as a percentage rounded down, as every number shown is (dispFloor). */
export function theTerrorsFigureShown(theShareItTakes: number): number {
  return dispFloor(theShareItTakes * 100);
}
