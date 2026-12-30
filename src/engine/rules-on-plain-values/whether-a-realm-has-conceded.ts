// Whether a realm has conceded (the rule the Reckoning's claim asks, which the bots also read).

/** A realm's record, as far as the rule reads it. */
type ARealmAsTheConcessionReadsIt = (object & { readonly conceded?: boolean | undefined }) | null | undefined;

/** Whether realm `pi` of `G` has conceded. */
export function botConceded(
  G: { readonly players?: readonly ARealmAsTheConcessionReadsIt[] | null | undefined },
  pi: number,
): boolean {
  return whetherTheRealmHasConceded((G.players ?? [])[pi]);
}

/** Whether a realm, by its own record, has conceded (a computer realm asks it of its own record). */
export function whetherTheRealmHasConceded(realm: ARealmAsTheConcessionReadsIt): boolean {
  return !!realm?.conceded;
}

/** Whether a declaration (war, or a Treat) may stand, as far as a realm being out of the game decides it. A
 *  realm that is extinguished (its king fallen, no land) is closed to every declaration, and makes none; so is a realm
 *  that has conceded (R-576: it leaves the world, and its land is nobody's to declare war for). The turn asks it of
 *  every declaration it reads (at the turn's end, and for a war without warning). The order form's Diplomacy card offers
 *  no control on such a realm. */
export function mayADeclarationStandThoughARealmIsOut(theDeclaration: {
  readonly itsSenderIsExtinguished: boolean;
  readonly itsSenderHasConceded: boolean;
  readonly theRealmItNamesIsExtinguished: boolean;
  readonly theRealmItNamesHasConceded: boolean;
}): boolean {
  return !(
    theDeclaration.itsSenderIsExtinguished ||
    theDeclaration.theRealmItNamesIsExtinguished ||
    theDeclaration.itsSenderHasConceded ||
    theDeclaration.theRealmItNamesHasConceded
  );
}
