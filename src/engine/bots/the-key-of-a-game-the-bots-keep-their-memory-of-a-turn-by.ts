// ── THE KEY OF A GAME THE BOTS KEEP THEIR MEMORY OF A TURN BY (B-17ck's switch, BOT-V1) ────
// The bots keep some things in memory while a turn is planned, never saved: the turn's scratch (the roles, the
// ledger and the other passes' notes), what each realm knows and its map, the relations as the turn began, what the
// Loremaster's board listed, and the record of their choices a page may ask for. Each is kept by this key, one for each
// game's state, which a computer realm's input carries (`theGamesKeyForTheBotsMemory`): so a pass that holds only the
// input finds what was kept without the saved game. The key holds nothing a bot can read: its one field is named by a
// symbol this file keeps, and only the maker below makes one (no cast does: `as` is refused in `src/`).
const itIsTheKeyOfAGame: unique symbol = Symbol('the key of a game the bots keep their memory of a turn by');

/** The key the bots keep their memory of a game's turn by: one for each game's state, readable by no one. */
export interface TheKeyOfAGameTheBotsKeepTheirMemoryBy {
  readonly [itIsTheKeyOfAGame]: true;
}

const theKeyOfEachGame = new WeakMap<object, TheKeyOfAGameTheBotsKeepTheirMemoryBy>();

/** The key of game `G`'s state, the same each time it is asked for the same state (a test's staged world too). Only
 *  the maker of the bots' inputs, and the turn's steps that keep something for the bots before any input is made, ask
 *  for it. */
export function theKeyOfTheGameTheBotsKeepTheirMemoryBy(G: object): TheKeyOfAGameTheBotsKeepTheirMemoryBy {
  const kept = theKeyOfEachGame.get(G);
  if (kept) return kept;
  const made: TheKeyOfAGameTheBotsKeepTheirMemoryBy = { [itIsTheKeyOfAGame]: true };
  Object.freeze(made);
  theKeyOfEachGame.set(G, made);
  return made;
}

/** Where the bots keep their memory of a turn: the game's key and the turn (a computer realm's input is one). */
export interface WhereTheBotsKeepTheirMemoryOfATurn {
  readonly theGamesKeyForTheBotsMemory: TheKeyOfAGameTheBotsKeepTheirMemoryBy;
  /** The turn (none on a world a test stages without one). */
  readonly turn: number | undefined;
}
