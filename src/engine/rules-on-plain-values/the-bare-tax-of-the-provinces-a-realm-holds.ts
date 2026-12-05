// The bare tax of the provinces a realm holds (B-17ct: the figure a Spy's line tells of a king's home, which the bots'
// ledger also reads where no turn kept the world; it was in src/engine/bots/strategy.ts).
import { asItsGuardReadsIt } from './a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';

/** A province as the bare tax reads it: its holder and its tax. */
interface AProvinceAsTheBareTaxReadsIt {
  readonly owner?: number | null | undefined;
  readonly tax: number;
}
/** The world as the bare tax reads it: its provinces. */
interface TheWorldAsTheBareTaxReadsIt {
  readonly world: { readonly provinces: readonly AProvinceAsTheBareTaxReadsIt[] };
}

// Its return type written for a typed caller (plan P1-10b36: what-a-spy-learns.ts' tax income of a king's home): every
// path returns a number. The bare tax of the realm's provinces, as before T7 (KD-433): no rule of the turn's tax agrees
// with it.
export function botTaxIncome(G: TheWorldAsTheBareTaxReadsIt, pi: number): number {
  let inc = 0;
  // It stays on the saved game: a Spy's line asks it in the turn's middle, of a king's realm (what-a-spy-learns.ts).
  // botLedger reads its own from its view (B-17bl).
  (asItsGuardReadsIt(G.world.provinces) ?? []).forEach((p) => {
    if (asItsGuardReadsIt(p) && p.owner === pi) inc += p.tax || 0;
  });
  return inc;
}
