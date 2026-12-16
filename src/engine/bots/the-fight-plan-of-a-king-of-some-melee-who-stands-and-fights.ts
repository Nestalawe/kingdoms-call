// A KING'S FIGHT PLAN (B-50j, R-413, a maintainer's answer of 17 December 2026): a computer realm's king of Melee 3 or
// more has no Flee in his fight plan. Where the plan the game writes a hero with no orders ends in Flee (a wary
// temper's: autoEncounterPlan), his realm sends that plan with a blow in its place, written anew each turn; any other
// king keeps the game's own. It holds in every personal combat: a duel, a lair, an ambush. His temper may still break
// him when he is badly hurt.
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TheInputsOfTheComputerRealmsBySeat } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import {
  eachComputerRealmPlansFromItsInputInItsSeat,
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';

/** What the turn reads of a hero of the realm's own as he fights: his Melee as it counts, and the game's own plan. */
export interface TheTurnsReadingOfAFighter {
  readonly melee: (c: Character) => number;
  readonly theGamesOwnPlan: (c: Character) => readonly string[];
}

export function theKingsFightPlansAreWritten(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
  theTurnReads: TheTurnsReadingOfAFighter,
): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    if (whetherTheRealmHasConceded(input.realm())) return;
    const king = input.heroes().find((c) => c.isKing);
    if (!king) return;
    const { theMeleeFromWhichAKingsPlanHoldsNoFlee: theLeast } = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsDuels;
    const thePlan = theTurnReads.melee(king) >= theLeast ? theTurnReads.theGamesOwnPlan(king) : [];
    const held = { ...king.encounterPlan };
    delete held._auto; // the door sends no plan marked as the game's own
    if (thePlan.includes('FL'))
      king.encounterPlan = { ...held, tactics: thePlan.map((t) => (t === 'FL' ? 'ME' : t)), _botTactics: true };
    else if (held._botTactics) king.encounterPlan = { ...held, tactics: [], _botTactics: false };
  });
}
