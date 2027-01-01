// A LAIR HUNTER'S FIGHT PLAN. A hero whose orders this turn search a lair has chosen that fight: its rumour was good,
// or its grade is his own. Where the plan the game writes a hero with no orders ends in Flee (a wary temper's:
// autoEncounterPlan), his realm sends that plan with a blow in its place, as it does for a king of some Melee (R-413's
// file beside this one), written anew each turn. His spells and his missiles stay first, as the game's plan has them. A
// thief keeps the plan that steals and flees, and a hero who searches no lair keeps the game's own. His temper may
// still break him when he is badly hurt. This runs once every pass has written its orders.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import type { TheTurnsReadingOfAFighter } from './the-fight-plan-of-a-king-of-some-melee-who-stands-and-fights.ts';
import type { TheInputsOfTheComputerRealmsBySeat } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theHeroesItOrders, thePlanOfAHero } from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';

export function theLairHuntersFightPlansAreWritten(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
  theTurnReads: Pick<TheTurnsReadingOfAFighter, 'theGamesOwnPlan'>,
): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    if (whetherTheRealmHasConceded(input.realm())) return;
    for (const c of theHeroesItOrders(input)) {
      if (c.encounterPlan?._botTactics) continue; // a plan the bots wrote this turn: the thief's, the king's
      if (!thePlanOfAHero(input, c).some((o) => o?.action === THE_HERO_ORDERS.search.key)) continue;
      const thePlan = theTurnReads.theGamesOwnPlan(c);
      if (!thePlan.includes('FL')) continue;
      const held = { ...c.encounterPlan };
      delete held._auto; // the door sends no plan marked as the game's own
      c.encounterPlan = { ...held, tactics: thePlan.map((t) => (t === 'FL' ? 'ME' : t)), _botTactics: true };
    }
  });
}
