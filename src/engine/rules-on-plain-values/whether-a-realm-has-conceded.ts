// Whether a realm has conceded (B-17ct: the rule the Reckoning's claim asks, which the bots also read; it was in
// src/engine/bots/intel.ts).

/** A realm's record, as far as the rule reads it. */
type ARealmAsTheConcessionReadsIt = (object & { readonly conceded?: boolean | undefined }) | null | undefined;

/** Whether realm `pi` of `G` has conceded. */
export function botConceded(
  G: { readonly players?: readonly ARealmAsTheConcessionReadsIt[] | null | undefined },
  pi: number,
): boolean {
  return whetherTheRealmHasConceded((G.players ?? [])[pi]);
}

/** Whether a realm, by its own record, has conceded (a computer realm asks it of its own record, B-17cg). */
export function whetherTheRealmHasConceded(realm: ARealmAsTheConcessionReadsIt): boolean {
  return !!realm?.conceded;
}
