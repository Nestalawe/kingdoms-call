// Gifts of friendship (B-09c2 item 12, R-278): each realm of an alliance with a Good realm earns gold at Early Winter
// each turn from the turn after they ally: the row's first gift its first allied turn, rising by the row's rise each
// turn after, with no cap. Read from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts);
// the turn's Early Winter and the realm's report ask it. It draws no die.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const theRow = () => ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-exchange-gifts-of-friendship'];

/** Whether two allied realms of these alignments exchange gifts of friendship: one of them is of the row's alignment. */
export const doAlliesOfTheseAlignmentsExchangeGiftsOfFriendship = (
  theOneAlignment: unknown,
  theOtherAlignment: unknown,
): boolean => theOneAlignment === theRow().alignment || theOtherAlignment === theRow().alignment;

/** The gold each realm of the alliance earns in the turn `theTurn`, the alliance's first allied turn
 *  `theFirstAlliedTurn`: the first gift that turn, a rise more each turn after; none before it. */
export function theGiftOfFriendshipInTheTurn(theTurn: number, theFirstAlliedTurn: number): number {
  const theAlliedTurn = theTurn - theFirstAlliedTurn + 1;
  if (!(theAlliedTurn >= 1)) return 0;
  const { theGiftOfTheFirstAlliedTurn, theRiseEachAlliedTurn } = theRow().theNumbers;
  return theGiftOfTheFirstAlliedTurn.value + theRiseEachAlliedTurn.value * (theAlliedTurn - 1);
}
