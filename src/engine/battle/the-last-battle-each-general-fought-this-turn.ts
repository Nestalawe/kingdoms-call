// ── THE LAST BATTLE EACH GENERAL FOUGHT THIS TURN (R-582) ────
// A march ordered "only if I won the battle before it" is called off when the hero's last battle this turn was lost.
// So each battle between hosts (combatVsChar, combatVsNPC: every such battle is fought by one of the two) notes, for
// every general on either side, the phase it was fought in and whether his side won. The generals of a side are its
// commander and every hero whose companies fight in its host (friends in a joined assault, reinforcements, an ally's
// hero in the defence), found by the companies themselves as the battle begins: the battle removes the fallen and may
// move a company to the other side. A hero standing by whose companies don't fight is no general of it.
// The note is the turn's (its context holds it), never the save's: a new turn begins with none.
import type { TurnContext } from '../turn/context.ts';
import type { HeroInABattle } from '../army-tables.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';

/** The generals of each side of a battle, by id, as it begins. */
export interface TheGeneralsOfABattle {
  readonly theAttackers: readonly number[];
  readonly theDefenders: readonly number[];
}

/** The generals of a host: its commander (none: a province's defenders with no hero to lead them) and every living
 *  hero one of whose companies fights in it. */
function theGeneralsOfAHost(turnContext: TurnContext, host: HeroInABattle | null | undefined): number[] {
  if (!host) return [];
  const itsCompanies = new Set<unknown>(asItsGuardReadsIt(host.armies) ?? []);
  const ids = new Set<number>([host.id]);
  (asItsGuardReadsIt(turnContext.G.characters) ?? []).forEach((h) => {
    if (h.alive && (asItsGuardReadsIt(h.armies) ?? []).some((a) => itsCompanies.has(a))) ids.add(h.id);
  });
  return [...ids];
}

/** The generals of each side, read as the battle begins. A hero on both lists (none today) is the attackers'. */
export function theGeneralsOfABattleAsItBegins(
  turnContext: TurnContext,
  theAttackers: HeroInABattle,
  theDefenders: HeroInABattle | null | undefined,
): TheGeneralsOfABattle {
  const attackers = theGeneralsOfAHost(turnContext, theAttackers);
  return {
    theAttackers: attackers,
    theDefenders: theGeneralsOfAHost(turnContext, theDefenders).filter((id) => !attackers.includes(id)),
  };
}

/** Notes the battle just decided as each of its generals' last this turn: the phase, and whether his side won. */
export function noteTheBattleItsGeneralsFought(
  turnContext: TurnContext,
  theGenerals: TheGeneralsOfABattle,
  theAttackersWon: boolean,
): void {
  const ph = turnContext._currentPhase ?? 0;
  theGenerals.theAttackers.forEach((id) => {
    turnContext.theLastBattleEachGeneralFought[id] = { ph, won: theAttackersWon };
  });
  theGenerals.theDefenders.forEach((id) => {
    turnContext.theLastBattleEachGeneralFought[id] = { ph, won: !theAttackersWon };
  });
}
