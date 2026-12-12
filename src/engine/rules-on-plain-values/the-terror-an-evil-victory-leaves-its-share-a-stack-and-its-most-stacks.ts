// ── The Terror an Evil victory leaves: its share a stack and its most stacks (plan P1-13i) ────
// Terror lasts until the province changes hands (R-307, R-309), weakening its defenders against the Terror's realm and
// its allies (−10% strength per stack, at most 3 stacks: −30%). The two constants below are read by the engine
// (spreadTerror, weakenTheDefendersByTheTerrorThere in src/engine/battle/evil-terror.ts) and by buildTurnReport too (terrorReadingOf in
// src/views/turn-report.ts), which shows Evil realms the reading: one copy of the figures, on plain values
// (src/engine/rules-on-plain-values/). Reign of Terror sets a province's own share.
export const TERROR_PCT_PER_STACK = 0.1,
  TERROR_MAX_STACKS = 3;
