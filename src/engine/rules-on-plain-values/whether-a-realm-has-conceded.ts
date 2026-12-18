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

/** Whether a declaration (war, or a Treat) may stand, as far as a realm being out of the game decides it (KD-368). A
 *  realm that is extinguished (its king fallen, no land) is closed to every declaration, and makes none. A realm that
 *  has conceded declares nothing; war may still be declared on it, to take its land, and nothing else: no Treat. The
 *  turn asks it of every declaration it reads (at the turn's end, and for a war without warning); the order form's
 *  Diplomacy card asks it for the controls it offers. */
export function mayADeclarationStandThoughARealmIsOut(theDeclaration: {
  readonly itIsOfWar: boolean;
  readonly itsSenderIsExtinguished: boolean;
  readonly itsSenderHasConceded: boolean;
  readonly theRealmItNamesIsExtinguished: boolean;
  readonly theRealmItNamesHasConceded: boolean;
}): boolean {
  if (theDeclaration.itsSenderIsExtinguished || theDeclaration.theRealmItNamesIsExtinguished) return false;
  if (theDeclaration.itsSenderHasConceded) return false;
  if (theDeclaration.theRealmItNamesHasConceded) return theDeclaration.itIsOfWar;
  return true;
}
