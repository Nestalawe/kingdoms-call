// What every stage of the world's making shares (src/engine/world/the-worlds-making/): the shapes the stages hand
// on to each other (a realm as the setup hands it, a cell of the grid, a terrain, a ring cell's tailoring, a province as
// the world is made, a hero as the world makes him), and the two checks of an element the code has just filled or made sure of. Moved out of
// src/engine/world/generate.ts as they were, so each stage's file and generateNewGame import them from one place.
// The stages keep a few fallbacks no row of content reaches today (a tax of none read as 1, a power of none as an empty
// name). They stay on purpose: a slip in a content row then makes a plain province, not a game that can't be made.
import type { Army, Item, Province } from '../../../schemas/saved-game-state.ts';

/** A realm as the setup hands it to the world's making (the GM's Turn 0, the bots' setup, the tests): its seat and its
 *  row's id (read by nothing here), its king's and its kingdom's names, its race, alignment and temper, a bot's mark, and the skills its king opens with by any name. */
export interface ARealmAsTheSetUpHandsIt {
  readonly id?: number | undefined;
  readonly gamePlayerId?: string | undefined;
  readonly name?: string | undefined;
  readonly kingName?: string | undefined;
  readonly kingdomName?: string | undefined;
  readonly race: string;
  readonly alignment: string;
  readonly temper?: string | undefined;
  readonly isBot?: boolean | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
}
/** A cell of the map's grid: its row, its column and its id (`row * cols + col`). */
export interface ACellOfTheGrid {
  readonly r: number;
  readonly c: number;
  readonly id: number;
}
/** A terrain the world's making deals a cell (the five lands and the sea). */
export type ATerrainOfTheMaking = 'plain' | 'forest' | 'mountain' | 'desert' | 'jungle' | 'sea';
/** What Phase 2 decides for a cell of a home's ring: its terrain, its band of tax, and whether it is the home. */
export interface ACellsTailoring {
  readonly terrain: ATerrainOfTheMaking;
  readonly taxBand: 'poor' | 'prosperous' | null;
  readonly isHome?: boolean | undefined;
}
/** A province as the world's making builds it: the saved province, its id and owner plain numbers, its name `null`
 *  until the naming pass, and the
 *  alignment pass's mark of the primal neighbour it placed (taken off before the next home). */
export type AProvinceAsTheWorldIsMadeIt = Omit<Province, 'id' | 'name' | 'owner'> & {
  readonly id: number;
  name: string | null;
  owner: number | null;
  _alignPrimalId?: number | undefined;
};
/** A hero as the world's making builds him: a king's name and temper as the setup gave them (either may be
 *  missing), his wage set after his birth for the heroes but the king, his province's name `null` until the naming
 *  pass, his skills and aptitudes by any skill's name. */
export interface AHeroAsTheWorldMakesHim {
  id: number;
  name: string | undefined;
  isKing: boolean;
  player: number | null;
  _unkillable?: boolean | undefined;
  race: string | undefined;
  alignment: string | undefined;
  temper: string | undefined;
  /** His hit points, now and at most: set by the last stage alone (S17), once his gear is his. */
  hp?: number | undefined;
  maxHp?: number | undefined;
  skills: Partial<Record<string, number>>;
  aptitude: Partial<Record<string, number>>;
  armies: Army[];
  items: Item[];
  location: number;
  alive: boolean;
  merits: number;
  taxBonus: number;
  pay?: number | undefined;
  spellsUsedThisTurn: unknown[];
  locationName: string | null;
  _isNeutralGuard?: boolean | undefined;
  startingHero?: boolean | undefined;
  hpEarned?: number | undefined;
}
/** A deal from a deck the code has just filled (its cards are never none); for none, a TypeError. */
export function theCardDealt<Card>(card: Card | undefined): Card {
  if (card === undefined) throw new TypeError('a deal from an empty deck');
  return card;
}
// an element the code has made sure of (a cell or layout, a ring cell before its count; none: a TypeError, as its read threw)
export function theOneMadeSure<Placed>(placed: Placed | undefined): Placed {
  if (placed === undefined) throw new TypeError('an element made sure of is missing');
  return placed;
}
