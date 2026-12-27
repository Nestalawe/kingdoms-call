// ── The orders a hero gives in a season, and the share of his maximum a Rest heals ────
// Plain numbers the engine and the bots both read. (The hit points a hero had when no maximum was written on him went
// with R-194: a hero always has his maximum; the file keeps its name.) One home, in a leaf module (it imports nothing),
// so the engine and the bots can both import it.

/** A hero gives five orders a season, one a phase: the length of every order list, and the phases a plan fills. */
export const THE_ORDERS_A_HERO_GIVES_IN_A_SEASON = 5;

/** The phases of a season, by index: 0 to the last. */
export const THE_PHASES_OF_A_SEASON: readonly number[] = Array.from(
  { length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON },
  (_, phase) => phase,
);

/** A hero's list of orders before any is given: a phase of the season each, all empty (a new list each time). */
export function aSeasonsPhasesWithNoOrderYet<AnOrder>(): (AnOrder | null)[] {
  return Array.from({ length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON }, () => null);
}

/** The share of his maximum hit points a phase of Rest heals a hero, rounded up, before what his titles, items, realm
 *  and ground add. */
export const REST_HEAL_PCT = 0.3;
