// RELEASE AS A VERY LAST RESORT (B-50s, R-409 and the maintainer's answers of 17 December 2026). A hero is worth more to a
// realm than the gold he costs, so a computer realm releases one only when all of these hold: it has no company left, on
// the field or in a garrison; this winter's wages fall short all the same; last winter's fell short too; and the release
// covers the whole shortfall. Unpaid, its heroes leave by lot, the best paid first, and what is still owed after the last
// is forgiven, so a release that left a gap would lose a hero for nothing. A realm whose alignment keeps its unpaid heroes
// releases none. As few go as cover the gap and, among those choices, the least skilled; never the king, an heir, a
// captive (he draws no wage) or a hero held by a charm (the order would be refused).
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import { doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting } from '../rules/the-registry-of-alignment-abilities.ts';
import { isCharmedNow } from '../heroes/charms-and-neutrals.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botLedger } from './strategy.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const howSkilledHeIs = (c: Character): number =>
  Object.values(asItsGuardReadsIt(c.skills) ?? {}).reduce<number>((sum, level) => sum + (Number(level) || 0), 0);

/** As few of the heroes as together draw at least `theShortfall` in wages, and of such sets the least skilled; none when
 *  all of them together draw less. */
function theFewestWhoCoverTheShortfall(theHeroes: readonly Character[], theShortfall: number): Character[] {
  const theBestPaidFirst = [...theHeroes].sort((a, b) => b.pay - a.pay);
  let drawn = 0;
  const howMany = theBestPaidFirst.findIndex((c) => (drawn += c.pay) >= theShortfall) + 1;
  if (howMany === 0) return [];
  const inAll = (who: readonly Character[], of: (c: Character) => number) => who.reduce((sum, c) => sum + of(c), 0);
  const [best] = theSetsOf(theHeroes, howMany)
    .filter((who) => inAll(who, (c) => c.pay) >= theShortfall)
    .map((who) => ({ who, skill: inAll(who, howSkilledHeIs) }))
    .sort((a, b) => a.skill - b.skill);
  return best?.who ?? [];
}

/** Every set of `howMany` of the heroes, in their order. */
function theSetsOf(theHeroes: readonly Character[], howMany: number): Character[][] {
  if (howMany === 0) return [[]];
  return theHeroes.flatMap((c, i) => theSetsOf(theHeroes.slice(i + 1), howMany - 1).map((rest) => [c, ...rest]));
}

/** The heroes the realm releases this turn, most turns none. */
function theHeroesItReleases(input: TheInputAComputerRealmPlansFrom): Character[] {
  const theShortfall = -(botLedger(input).theGoldTheWagesLeave ?? 0);
  if (theShortfall <= 0 || !input.view().me._lastWages?.fellShort) return [];
  if (doesARealmsAlignmentKeepItsUnpaidHeroesFromDeserting(input.realm()?.alignment)) return [];
  const itsHeroes = input.heroes().filter((c) => c.alive && c.player === input.seat);
  const itHasACompany =
    itsHeroes.some((c) => (asItsGuardReadsIt(c.armies) ?? []).length > 0) ||
    input.view().books.unitsGarrisonedInTheProvincesItHolds.length > 0;
  if (itHasACompany) return [];
  return theFewestWhoCoverTheShortfall(
    itsHeroes.filter((c) => !c.isKing && !c._isHeir && c.pay > 0 && !isAHeroHeldCaptive(c) && !isCharmedNow(input, c)),
    theShortfall,
  );
}

/** Writes each release in the last phase of the hero's plan: he serves the year out first. */
export function theHeroesItCannotPayAreReleased(theInputs: TheInputsOfTheComputerRealmsBySeat): void {
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    if (whetherTheRealmHasConceded(input.realm())) return;
    for (const c of theHeroesItReleases(input)) {
      const plan = input.door.theOrdersOf(c.id) ?? [];
      input.door.writeTheOrdersOf(c.id, [
        ...Array.from({ length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 }, (_, p) => plan[p] ?? null),
        {
          action: THE_HERO_ORDERS.release.key,
          target: '',
          extra: '',
          desc: "Leave the realm's service (it cannot pay his wage)",
        },
      ]);
    }
  });
}
