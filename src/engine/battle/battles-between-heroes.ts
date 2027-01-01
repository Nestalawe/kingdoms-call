import type { TurnContext } from '../turn/context.ts';
import type { HeroInABattle, ProvinceInABattle } from '../army-tables.ts';
import { liftABattlesSpellsFromItsCommanders } from './a-battles-marks-on-its-units-wiped-at-its-end.ts';
import { theBeatenCommanderIsTakenAfterABattle } from '../heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts';
import { THE_BATTLE_BETWEEN_HEROES_STAGES_IN_THE_ORDER_THEY_RUN } from './the-stages-of-both-battles-in-the-order-they-run.ts';
import {
  noteTheBattleItsGeneralsFought,
  theGeneralsOfABattleAsItBegins,
} from './the-last-battle-each-general-fought-this-turn.ts';

// ── BATTLES BETWEEN TWO HEROES' HOSTS ────
// The army battle between two commanders' hosts in one province (combatVsChar): the duel before it
// (battle/pre-battle-duels.ts), the battle spells, the lines and volleys, the units' fates, the retreats and the
// battle's report lines. It takes the turn's context first (src/engine/turn/context.ts). The battle against a
// province's own defenders is combatVsNPC (battle/battles-against-province-defenders.ts), with the constants both read.
// It is its five stages, each a file of the-battle-between-heroes/, called in order; the first
// file's head holds the battle's state, every let, the stage file that writes it and those that read it.
// Returns {won, narrative:[strings]}
export function combatVsChar(
  turnContext: TurnContext,
  atk: HeroInABattle,
  def: HeroInABattle,
  prov: ProvinceInABattle,
) {
  // The stage functions, from their list (the one home of the stages' order, H0 to H10), read as the battle starts,
  // not as the module loads (the list's file imports every stage's): one name a function, each its own name, in the
  // list's order, each called once in that order
  // (tests/unit/each-battle-is-fought-by-the-stages-its-list-holds-in-the-lists-order.test.ts).
  const [
    { run: theSetUpTheDuelAndTheSidesOfTheBattleBetweenHeroes },
    { run: bothSidesPreBattleMagicAndArmySpellsInTheBattleBetweenHeroes },
    { run: bothSidesArcheryFlakAndBreachInTheBattleBetweenHeroes },
    { run: sanctuaryTheMasteryOrdersTheLinesTheFortuneAndTheResultOfTheBattleBetweenHeroes },
    { run: theCasualtiesTheRoutAndTheEndOfTheBattleBetweenHeroes },
  ] = THE_BATTLE_BETWEEN_HEROES_STAGES_IN_THE_ORDER_THEY_RUN;
  // The stages, called in order (the-battle-between-heroes/, a file each), each handed the objects
  // the stages before it returned, as they are. The set-up, the duel and the sides, to the front's width and each
  // commander's Archery and Naval: what the later stages read, each final there but the front's width (the scout's
  // deploy changes it in the fourth stage) and the battle's state (the titles' merit tally, which _tallyLost writes).

  // (R-582) the generals of each side, read before the battle changes the hosts
  const theGenerals = theGeneralsOfABattleAsItBegins(turnContext, atk, def);
  const theSetUp = theSetUpTheDuelAndTheSidesOfTheBattleBetweenHeroes(turnContext, atk, def, prov);
  // Both sides' pre-battle magic and army spells: they change the hosts, the commanders and the narrative they are
  // handed, and hand on no value.
  bothSidesPreBattleMagicAndArmySpellsInTheBattleBetweenHeroes(turnContext, atk, def, theSetUp);
  // Both sides' archery, Flak and Breach, with the front's width the set-up rolled (nothing changes it before the
  // fourth stage's deploy): what the later stages read, each final there, the command stage's builders' row among it
  // (made there once Illusory Terrain's flags are set; the last stage's stay-or-retreat check reads it).
  const theArcheryFlakAndBreach = bothSidesArcheryFlakAndBreachInTheBattleBetweenHeroes(
    turnContext,
    atk,
    def,
    prov,
    theSetUp,
    theSetUp.pvpFront,
  );
  // Sanctuary, the mastery orders, the lines, fortune and the result: the whole-force multipliers and the scout's
  // deploy, the fortune of battle, the stat block and who won, to the margin: what the last stage reads, each final
  // there, the front's width after the deploy among it.
  const theLinesTheFortuneAndTheResult =
    sanctuaryTheMasteryOrdersTheLinesTheFortuneAndTheResultOfTheBattleBetweenHeroes(
      turnContext,
      atk,
      def,
      prov,
      theSetUp,
      theArcheryFlakAndBreach,
    );
  // The casualties, the rout and the end: the casualty bands and the carry-on, the fates, the rout and the aftermath,
  // the spells lifted, the skills learned and the statistics' record. It returns what the battle returns.
  const theBattle = theCasualtiesTheRoutAndTheEndOfTheBattleBetweenHeroes(
    turnContext,
    atk,
    def,
    prov,
    theSetUp,
    theArcheryFlakAndBreach,
    theLinesTheFortuneAndTheResult,
  );
  liftABattlesSpellsFromItsCommanders([atk, def]);
  noteTheBattleItsGeneralsFought(turnContext, theGenerals, theBattle.won);
  // Ransom (R-402): the beaten commander is taken when the winner takes captives and he lost half or more
  // of the companies he led into it
  const { theAttackersLedIn, theDefendersLedIn } = theSetUp;
  if (theBattle.won) theBeatenCommanderIsTakenAfterABattle(turnContext, atk, def, theDefendersLedIn, theBattle.defLost);
  else theBeatenCommanderIsTakenAfterABattle(turnContext, def, atk, theAttackersLedIn, theBattle.atkLost);
  // each side as it marched in and what is left of it, for the note its commander's realm keeps
  const theCompaniesLeft = (h: HeroInABattle) => h.armies.filter((a) => !a._phantom).length;
  return {
    ...theBattle,
    theAttackersSide: {
      companies: theAttackersLedIn,
      left: theCompaniesLeft(atk),
      strength: theBattle.theAttackersStrength,
    },
    theDefendersSide: {
      companies: theDefendersLedIn,
      left: theCompaniesLeft(def),
      strength: theBattle.theDefendersStrength,
    },
  };
}
