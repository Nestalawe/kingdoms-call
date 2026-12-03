// Whether a hero's Invisibility hides him now (R-158): the spell holds for the turn it was cast (its stamp, `_invisTurn`,
// names that turn), but it has no effect while he leads armies. The spell waits: the moment he leads none it hides him,
// until it would have ended; a hidden hero who takes up an army is seen from that moment. Every test of whether
// Invisibility hides a hero (the sight rule, the orders that pick a target, the warnings, the bots) reads it here.

/** A hero as this reads him: the turn his Invisibility holds for, and the companies he leads. */
export interface AHeroAsHisInvisibilityIsRead {
  readonly _invisTurn?: number | null | undefined;
  readonly armies?: readonly unknown[] | null | undefined;
}

/** Whether Invisibility would hide a hero now, were it to hold: he leads no armies (what a bot asks before it casts
 *  it as a cloak). */
export function invisibilityWouldHideTheHeroNow(ch: Pick<AHeroAsHisInvisibilityIsRead, 'armies'>): boolean {
  return (ch.armies ?? []).length === 0;
}

/** Whether a hero's Invisibility hides him in `turn`: it holds for that turn and he leads no armies now. */
export function theHerosInvisibilityHidesHimNow(ch: AHeroAsHisInvisibilityIsRead, turn: number): boolean {
  return ch._invisTurn === turn && invisibilityWouldHideTheHeroNow(ch);
}

/** A hero as the reports' turn stamps him: his Invisibility's turn, the companies he leads, and the turn he goes unseen. */
export interface AHeroAsTheReportsTurnStampsHim {
  _invisTurn?: number | null | undefined;
  readonly armies?: readonly unknown[] | null | undefined;
  _unspottedTurn?: number | null | undefined;
}

/** An Invisibility cast in the turn just played (stamped before the turn counter advanced) carried into the reports'
 *  turn, `turn`: re-stamped to it, and the hero unseen in it while the spell hides him (R-158). The report step does it
 *  on the turn's world; the turn does it on the copy its computer realms plan from (B-17bh), so both see him alike. */
export function anInvisibilityCastInTheTurnJustPlayedCarriedIntoTheReportsTurn(
  ch: AHeroAsTheReportsTurnStampsHim,
  turn: number,
): void {
  if (ch._invisTurn !== turn - 1) return;
  ch._invisTurn = turn;
  if (theHerosInvisibilityHidesHimNow(ch, turn)) ch._unspottedTurn = turn;
}
