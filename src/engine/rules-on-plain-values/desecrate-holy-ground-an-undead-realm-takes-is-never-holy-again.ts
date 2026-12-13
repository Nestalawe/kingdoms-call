// ── DESECRATE: HOLY GROUND AN UNDEAD REALM TAKES IS NEVER HOLY AGAIN (B-09h item 9, R-349) ────────────────────────────
// A consecrated province a realm of the row's alignment takes loses its holiness and can never be consecrated again, by
// any route (the Consecrate order, a crusade's conquest); it may still be captured as any other. One living company of
// the host that took it, drawn by lot from those that can rise, rises a tier (the lot of Casting down the altars).
// Read from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the capture asks it. The
// mark is the world's (world.desecratedProvIds), kept whoever holds the province. It draws no die. Its files import only
// src/content and each other, so the player portal can share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** Whether a realm of this alignment desecrates the holy ground it takes: it is the row's. */
export const doesARealmOfThisAlignmentDesecrate = (theAlignment: unknown): boolean =>
  theAlignment === ALIGNMENT_ABILITIES.desecrate.alignment;
