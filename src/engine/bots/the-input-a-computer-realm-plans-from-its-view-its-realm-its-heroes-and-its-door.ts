// ── THE INPUT A COMPUTER REALM PLANS FROM: ITS VIEW, ITS REALM, ITS HEROES AND ITS DOOR (B-17cf, BOT-V1) ────
// R-043: a computer realm may read only what a player in its seat could. This type says what that is:
// - its view: the world as the last turn ended, as its realm sees it (theViewAComputerRealmPlansFrom); where no turn
//   kept the world (a test that stages one), the view made on the spot from the world as it stands when first asked
//   (a maintainer's answer of 7 December), so the bots never read past the realm's view;
// - its realm: its own record as it stands now, which also holds the bots' memory (the `_bot…` fields, kept within
//   R-043's limits);
// - its heroes: its own living heroes as they stand now (the bots write their plans and stances on them), and its own
//   fallen ones (its own facts);
// - its door: each of its own living heroes' five phases in the turn's orders, read and written by his id, for the
//   player portal's door to send (the-computer-realms-orders-through-the-player-portals-door.ts). It refuses any other
//   hero: when the bots plan, the human realms' orders are already in the turn's orders, and no realm may read
//   another's;
// - what no turn changes: the game's two settings the bots read (the difficulty the GM set for the computer realms,
//   and the Safe Start) and the map's size;
// - the key the bots keep their memory of the turn by, which no one can read.
// The first four are read when asked, not when the input is made: the passes may replace the turn's orders, so an
// input made as the plan begins gives what the bots would read at that moment.
// It holds nothing else: no field gives the saved game, so the passes and the helpers below them read only these
// (B-17ck; a static test refuses the saved game's type anywhere else in the bots).
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { type PlayerView, playerView } from '../sight/what-each-realm-may-see-of-the-world.ts';
import type { Character, GameState } from '../../schemas/saved-game-state.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theStateThePairsEntryHolds } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import {
  theViewAComputerRealmPlansFrom,
  theViewOfAWorldNoTurnKeptMadeOnTheSpot,
} from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import {
  theKeyOfTheGameTheBotsKeepTheirMemoryBy,
  type TheKeyOfAGameTheBotsKeepTheirMemoryBy,
} from './the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts';

/** A realm's record in the saved game. */
type ARealmsRecord = GameState['players'][number];
/** A phase of a hero's plan: an order, or a gap the plan holds. */
type APhaseOfAPlan = PhaseOrder | null | undefined;

/** The door for one realm's orders: its own living heroes' phases, by hero id; every other hero refused. */
export interface TheDoorForARealmsOrders {
  /** Hero `heroId`'s planned phases, if he is the realm's own living hero and has a plan; else undefined. The plan
   *  itself, which the passes may change phase by phase. */
  readonly theOrdersOf: (heroId: number) => APhaseOfAPlan[] | undefined;
  /** Writes hero `heroId`'s phases; false, and nothing written, for a hero not the realm's own living hero. */
  readonly writeTheOrdersOf: (heroId: number, phases: APhaseOfAPlan[]) => boolean;
}

/** What one computer realm may read and write as it plans its turn (R-043). */
export interface TheInputAComputerRealmPlansFrom {
  /** The realm's seat: its index in the list of realms. */
  readonly seat: number;
  /** The turn being planned. */
  readonly turn: number;
  /** The realm's view of the world as the last turn ended; where no turn kept the world, the view made on the spot
   *  when first asked, the same at every later ask. */
  readonly view: () => PlayerView;
  /** The realm's own record as it stands now, with the bots' memory on it; undefined for a seat with no realm (or a
   *  world a test stages without its list of realms). */
  readonly realm: () => ARealmsRecord | undefined;
  /** The realm's own living heroes as they stand now (none on a world a test stages without its list of heroes). */
  readonly heroes: () => readonly Character[];
  /** The realm's own fallen heroes, its own facts as they stand (none on a world a test stages without its list). */
  readonly theFallenHeroes: () => readonly Character[];
  /** How the realm stands with realm `j` as the relations stand now (the state its pair's entry holds, as the saved
   *  game stores it): its own standing, which its Diplomacy cards show (R-043). No pair it isn't in. */
  readonly howItStandsWith: (j: number) => string;
  /** The door for orders: its own living heroes' five phases, by hero id. */
  readonly door: TheDoorForARealmsOrders;
  /** The difficulty the GM set for the computer realms, as the game's settings hold it (a setting, no secret). */
  readonly theBotsDifficulty: GameState['botDifficulty'];
  /** The game's Safe Start setting, as its settings hold it (every player reads it in the rulebook's terms). */
  readonly theSafeStart: GameState['safeStart'];
  /** How the GM set the computer realms' diplomacy (hostile: at war with every human realm they meet), as the game's
   *  settings hold it (a setting, no secret). */
  readonly theBotsDiplomacy: GameState['botDiplomacy'];
  /** The map's columns and rows, which every player's map shows and no turn changes. */
  readonly theMapsSize: () => Pick<GameState['world'], 'cols' | 'rows'>;
  /** The key the bots keep their memory of the game's turn by: the same for every realm's input in one game's state,
   *  and readable by no one (the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts). */
  readonly theGamesKeyForTheBotsMemory: TheKeyOfAGameTheBotsKeepTheirMemoryBy;
}

/** Realm `seat`'s input for planning `G`'s turn. Only the plan's entry point, the bots' diplomacy and the turn's
 *  research choice, for a computer realm's pick (R-240), make one (B-17ck makes that a check). */
export function theInputAComputerRealmPlansFrom(G: GameState, seat: number): TheInputAComputerRealmPlansFrom {
  const isItsOwnLivingHero = (heroId: number) =>
    (asItsGuardReadsIt(G.characters) ?? []).some(
      (c) => asItsGuardReadsIt(c) && c.id === heroId && c.alive && c.player === seat,
    );
  // the turn's table of orders, which the door reads and writes: a world (with its map) that holds none yet gets an
  // empty one
  if (asItsGuardReadsIt(G.world)) G.turnOrders = asItsGuardReadsIt(G.turnOrders) ?? {};
  /** The turn's orders as they stand when asked, by hero. */
  const theTurnsOrders = (): Partial<Record<string, APhaseOfAPlan[]>> => G.turnOrders;
  let theViewMadeOnTheSpot: PlayerView | undefined;
  return {
    seat,
    turn: G.turn,
    view: () =>
      theViewAComputerRealmPlansFrom(G, seat) ??
      (theViewMadeOnTheSpot ??= theViewOfAWorldNoTurnKeptMadeOnTheSpot(G, seat, playerView)),
    realm: () => (asItsGuardReadsIt(G.players) ?? [])[seat] ?? undefined,
    heroes: () =>
      // (a hero held captive is no hero the bots plan for: Ransom, B-09l item 4)
      (asItsGuardReadsIt(G.characters) ?? []).filter(
        (c) => asItsGuardReadsIt(c) && c.alive && c.player === seat && !isAHeroHeldCaptive(c),
      ),
    theFallenHeroes: () =>
      (asItsGuardReadsIt(G.characters) ?? []).filter((c) => asItsGuardReadsIt(c) && !c.alive && c.player === seat),
    howItStandsWith: (j) => theStateThePairsEntryHolds(asItsGuardReadsIt(G.relations), seat, j),
    door: {
      theOrdersOf: (heroId) => (isItsOwnLivingHero(heroId) ? theTurnsOrders()[String(heroId)] : undefined),
      writeTheOrdersOf: (heroId, phases) => {
        if (!isItsOwnLivingHero(heroId)) return false;
        theTurnsOrders()[String(heroId)] = phases;
        return true;
      },
    },
    theBotsDifficulty: G.botDifficulty,
    theSafeStart: G.safeStart,
    theBotsDiplomacy: G.botDiplomacy,
    theMapsSize: () => ({ cols: G.world.cols, rows: G.world.rows }),
    theGamesKeyForTheBotsMemory: theKeyOfTheGameTheBotsKeepTheirMemoryBy(G),
  };
}

/** The inputs of the turn's computer realms, by seat, in the order they plan (the order of the turn's set of them). */
export type TheInputsOfTheComputerRealmsBySeat = ReadonlyMap<number, TheInputAComputerRealmPlansFrom>;

/** The inputs of `G`'s computer realms in seats `seats`, in that order (none for no seats). The plan's entry point
 *  makes them once a turn and hands them to every pass. */
export function theInputsOfTheComputerRealms(
  G: GameState,
  seats: Iterable<number> | null | undefined,
): TheInputsOfTheComputerRealmsBySeat {
  return new Map([...(seats ?? [])].map((seat) => [seat, theInputAComputerRealmPlansFrom(G, seat)]));
}
