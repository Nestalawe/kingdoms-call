// ── THE INPUT A COMPUTER REALM PLANS FROM: ITS VIEW, ITS REALM, ITS HEROES AND ITS DOOR (B-17cf, BOT-V1) ────
// R-043: a computer realm may read only what a player in its seat could. This type is the one place that says what
// that is, so the compiler can list every read past it:
// - its view: the world as the last turn ended, as its realm sees it (theViewAComputerRealmPlansFrom; null where no
//   turn kept the world, as in a test that stages one);
// - its realm: its own record as it stands now, which also holds the bots' memory (the `_bot…` fields, kept within
//   R-043's limits);
// - its heroes: its own living heroes as they stand now (the bots write their plans and stances on them);
// - its door: the turn's orders, where the bots write their heroes' five phases for the player portal's door to send
//   (the-computer-realms-orders-through-the-player-portals-door.ts).
// The view and the heroes are read when asked, not when the input is made, so an input made as the plan begins gives
// what the bots read before it existed.
// One field more holds the saved game itself, for the reads not yet moved to the fields above: each such read goes
// through it with a one-line comment naming the BOT-V1 row that takes it off. B-17ck deletes the field.
import type { PlayerView } from '../sight/what-each-realm-may-see-of-the-world.ts';
import type { Character, GameState } from '../../schemas/saved-game-state.ts';
import { theViewAComputerRealmPlansFrom } from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';

/** A realm's record in the saved game. */
type ARealmsRecord = GameState['players'][number];

/** What one computer realm may read and write as it plans its turn (R-043). */
export interface TheInputAComputerRealmPlansFrom {
  /** The realm's seat: its index in the list of realms. */
  readonly seat: number;
  /** The turn being planned. */
  readonly turn: number;
  /** The realm's view of the world as the last turn ended; null where no turn kept the world. */
  readonly view: () => PlayerView | null;
  /** The realm's own record as it stands now, with the bots' memory on it; undefined for a seat with no realm. */
  readonly realm: ARealmsRecord | undefined;
  /** The realm's own living heroes as they stand now. */
  readonly heroes: () => readonly Character[];
  /** The door for orders: the turn's orders, keyed by hero, where the bots write each hero's five phases. */
  readonly door: GameState['turnOrders'];
  /** The saved game, kept only for the reads still to fix: each read names the row that removes it. B-17ck deletes
   *  this field. */
  readonly theSavedGameForTheReadsStillToFix: GameState;
}

/** Realm `seat`'s input for planning `G`'s turn. Only the plan's entry point makes one (B-17ck makes that a check). */
export function theInputAComputerRealmPlansFrom(G: GameState, seat: number): TheInputAComputerRealmPlansFrom {
  return {
    seat,
    turn: G.turn,
    view: () => theViewAComputerRealmPlansFrom(G, seat),
    realm: G.players[seat],
    heroes: () => G.characters.filter((c) => c.alive && c.player === seat),
    door: G.turnOrders,
    theSavedGameForTheReadsStillToFix: G,
  };
}
