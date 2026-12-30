// ── A march ordered "only if I won the battle before it" (R-582) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other. The order form's Move has a
// tick-box; ticked, the order's extra choice holds the mark below, and the turn calls the march off when the hero's
// last battle this turn was lost. The form writes the mark and the turn reads it here, so the two can't drift apart
// (the player portal takes it through src/shared/).

/** What a march's extra choice holds when its box is ticked. */
export const THE_MARK_OF_A_MARCH_ORDERED_ONLY_IF_WON = 'only-if-won';

/** Whether a march's extra choice says "only if I won the battle before it". */
export function isAMarchOrderedOnlyIfWon(extra: string | null | undefined): boolean {
  return extra === THE_MARK_OF_A_MARCH_ORDERED_ONLY_IF_WON;
}
