// The king a computer mage hides with Invisibility (R-481).
// Where a computer realm's mage would cast Invisibility (the four places the bots cast it: a specialist before he sets
// out, a hero leaving an enemy host's reach, a raider before he walks into enemy land, a lair seeker before the lair),
// he casts it on his king instead when the king stands with him as the spell is cast and it would hide the king now: the
// king leads no armies (R-158), no Invisibility hides him already this turn, and no other hero of the realm has a cast to
// hide him in his plan this turn; and he doesn't march away in a phase before the cast's (a cast resolves before a march
// of its own phase). A mage who would not be hidden himself (he leads armies) still casts it, then, for the king. Else he
// casts it on himself, as before. A computer realm never chooses an ally's hero. The king is read from the realm's own
// heroes as they stand now, and their plans from its own orders, which it knows (R-043).
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { theCompanionsOfAHero } from '../rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import {
  invisibilityWouldHideTheHeroNow,
  theHerosInvisibilityHidesHimNow,
} from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** An order before the cast, as this reads it: its kind only. */
interface AnOrderBeforeTheCast {
  readonly action?: unknown;
}

/** The king the mage `c` hides with Invisibility (R-481): his realm's living king standing with him, not held captive
 *  (his companion, R-268), whom it would hide now (he leads no armies, and no Invisibility hides him already this turn).
 *  None where a march comes before the cast among `theOrdersBeforeTheCast` (the mage has left the king's side by then),
 *  where the king's own written plan marches him away in a phase before the cast's (one of its own phase resolves after
 *  the cast), where another hero of the realm already hides him in the plans written so far this turn (a second cast
 *  would be wasted), where `c` is the king himself, or where there is no such king. */
export function theKingAComputerMageHidesWithInvisibility(
  input: Pick<TheInputAComputerRealmPlansFrom, 'heroes' | 'turn' | 'door'>,
  c: Character,
  theOrdersBeforeTheCast: readonly (AnOrderBeforeTheCast | null | undefined)[],
): Character | null {
  const itMarches = (o: AnOrderBeforeTheCast | null | undefined) =>
    o?.action === THE_HERO_ORDERS.move.key || o?.action === THE_HERO_ORDERS.forced_march.key;
  if (theOrdersBeforeTheCast.some(itMarches)) return null;
  const theKing = theCompanionsOfAHero(c, input.heroes(), undefined).find((h) => h.isKing && h.player === c.player);
  if (!theKing || !invisibilityWouldHideTheHeroNow(theKing)) return null;
  if (theHerosInvisibilityHidesHimNow(theKing, input.turn)) return null;
  // the cast's phase is the number of orders before it
  const theKingsOrdersBeforeIt = (input.door.theOrdersOf(theKing.id) ?? []).slice(0, theOrdersBeforeTheCast.length);
  if (theKingsOrdersBeforeIt.some(itMarches)) return null;
  const anotherHidesHim = input
    .heroes()
    .some((h) => h.id !== c.id && (input.door.theOrdersOf(h.id) ?? []).some((o) => itHidesTheKing(o, theKing)));
  if (anotherHidesHim) return null;
  return theKing;
}

/** Whether an order is a Cast Invisibility that names the king: its mark is his id (as an order a mage gives below). */
const itHidesTheKing = (o: PhaseOrder | null | undefined, theKing: Pick<Character, 'id'>) =>
  o?.action === THE_HERO_ORDERS.cast_spell.key &&
  o.target === theNameOfTheSpell('invisibility') &&
  o.extra === String(theKing.id);

/** The Cast Invisibility order a computer mage gives (R-481): on his king where theKingAComputerMageHidesWithInvisibility
 *  names one, else on himself (an empty mark), with the order's description. */
export function theCastOfInvisibilityAComputerMageGives(
  theKing: Pick<Character, 'id' | 'name'> | null,
  theSpellsName: string,
  desc: string,
): { action: string; target: string; extra: string; desc: string } {
  return {
    action: THE_HERO_ORDERS.cast_spell.key,
    target: theSpellsName,
    extra: theKing ? String(theKing.id) : '',
    desc: theKing ? `${desc}, on ${theKing.name}` : desc,
  };
}
