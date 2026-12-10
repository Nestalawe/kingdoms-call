// ── The Tactical a commander's companions add in a battle (B-09c1: Fellowship of the Table, R-267, R-268) ────
// A battle reads its commander's Tactical in its own situation ('in a battle'), where the alignment abilities' registry
// counts his companions; everywhere else it counts none. The difference is what his companions add, which each battle
// tells in a line on land (Tactical counts for nothing at sea).
import { effStat } from '../heroes/effective-skills-and-hidden-heroes.ts';

/** The levels a commander's companions add to his Tactical in a battle: his Tactical in a battle less his Tactical
 *  anywhere else (0 for a commander of a realm whose rules count no companions, or none beside him). */
export function theTacticalACommandersCompanionsAddInABattle(
  turnContext: Parameters<typeof effStat>[0],
  commander: Parameters<typeof effStat>[1],
): number {
  return effStat(turnContext, commander, 'tactical', 'in a battle') - effStat(turnContext, commander, 'tactical');
}
