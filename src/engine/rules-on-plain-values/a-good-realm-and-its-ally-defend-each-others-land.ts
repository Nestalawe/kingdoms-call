// ── A Good realm and its ally defend each other's land (B-09c2 item 10) ────
// R-277 (R-264 widened): a host of a Good realm on the Defend order also rides out to a province of a realm allied with
// it that an enemy column marches into; and a host of a Good realm or of its ally, standing in the other's province,
// joins its defence in the battle. Each reads its ability's row (src/content/alignment-abilities-their-keys-names-
// numbers-and-words.ts), not the registry's runner, as its neighbours in this folder do; the turn asks them with the
// relations (src/engine/realms/relations-and-captures.ts), and the bots by their view. Its registry entry has no stage
// (the registry's unit test lists it).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const theRow = () => ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-defend-each-others-land'];

/** Whether a host on the Defend order of a realm of the alignment rides out to its ally's land too (R-277): the row's
 *  alignment. */
export const doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand = (theAlignment: unknown): boolean =>
  theAlignment === theRow().alignment;

/** Whether a host of a realm of one alignment, standing in a province of its ally of the other, joins its defence
 *  (R-277): one of the two is of the row's alignment. */
export const doesAHostJoinTheDefenceOfItsAllyBetweenTheseAlignments = (
  theHostsAlignment: unknown,
  theOwnersAlignment: unknown,
): boolean => theHostsAlignment === theRow().alignment || theOwnersAlignment === theRow().alignment;

/** Whose creed binds an alliance with the Good creed's bonds, as a realm of the reader's alignment is told of its
 *  alliance with a realm of the other's (R-476): the other's, the reader's, both or neither (null), by the row's
 *  alignment. */
export function whoseCreedBindsAnAllianceWithTheGoodCreedsBonds(
  theReadersAlignment: unknown,
  theOthersAlignment: unknown,
): 'the other' | 'the reader' | 'both' | null {
  const theReaders = theReadersAlignment === theRow().alignment;
  const theOthers = theOthersAlignment === theRow().alignment;
  return theReaders && theOthers ? 'both' : theOthers ? 'the other' : theReaders ? 'the reader' : null;
}
