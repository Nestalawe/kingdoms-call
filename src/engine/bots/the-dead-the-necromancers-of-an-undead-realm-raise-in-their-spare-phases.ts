// THE DEAD A COMPUTER UNDEAD REALM RAISES (B-50m, R-417, the maintainer's answers of 17 December 2026). Once the march is
// planned, each of its necromancers, the king too, casts Skeletal Armies in every phase to spare in which he stands at
// graves his realm knows of on its own land; a barrow his realm holds always counts (it tops its graves up each turn,
// R-336). One with no companies and nothing to do walks to the dead: to a barrow first, else to a battlefield. Each
// company raised draws a wage, so the realm raises no more than it can pay, and keeps those wages back before its
// hosts raise living companies.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { theWageOfACompany } from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { skeletalRaiseCount } from '../graves.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botKnowsGraves, botTheGravesTheLoreCounted, botTheProvinceOnTheMap } from './intel.ts';
import type { ABotRealmsLedger } from './intel.ts';
import { botOrderLocs } from './missions.ts';
import { botCanAfford, botCastLimit, botPathLen, botSpend } from './strategy.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import {
  givesWayToHisRealmsOwnOrder,
  leadsNoCompanies,
  theHeroesAloneWithNothingToDo,
  theHeroesItOrders,
  thePlanOfAHero,
  theWayOfAHeroAlone,
  withNoStep,
  writeThePlanOfAHero,
  type APhase,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const theWageOfTheRisen = (companies: number): number => companies * theWageOfACompany({ type: '', _isSkeletal: true });
const hisNecromancy = (c: Character): number => Number(asItsGuardReadsIt(c.skills)?.necromancy) || 0;
const theNecromancers = (input: TheInputAComputerRealmPlansFrom): Character[] =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['blight-the-land'], input.realm()?.alignment)
    ? theHeroesItOrders(input).filter((c) => hisNecromancy(c) >= 1)
    : [];

const isABarrow = (input: TheInputAComputerRealmPlansFrom, id: number): boolean =>
  (input.view().provinces[id]?.features ?? []).some((f) => !!f.barrow);

/** The graves his realm knows of in each province it holds: as many as its lore counted, else one cast's worth. */
function theGravesOnItsLand(input: TheInputAComputerRealmPlansFrom): Map<number, number> {
  const theMostOneCastRaises = skeletalRaiseCount(Infinity);
  return new Map(
    [...input.view().sight.owned].flatMap((id) => {
      const counted = botTheGravesTheLoreCounted(input, id);
      const known = botKnowsGraves(input, id) || isABarrow(input, id);
      return known ? [[id, counted ?? theMostOneCastRaises] as const] : [];
    }),
  );
}

/** The dead within reach of a hero alone: the nearest barrow, else the nearest battlefield, with graves left. */
function theDeadHeWalksTo(input: TheInputAComputerRealmPlansFrom, c: Character, graves: ReadonlyMap<number, number>) {
  const from = botTheProvinceOnTheMap(input, c.location);
  const theMostSteps = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theProvincesAwayANecromancerGoesToTheDead;
  const [theNearest] = [...graves]
    .flatMap(([id, left]) => {
      const d = left > 0 ? (id === c.location ? 0 : botPathLen(input, input.seat, from, id, true)) : null;
      return d !== null && d <= theMostSteps ? [{ id, d, barrow: isABarrow(input, id) ? 1 : 0 }] : [];
    })
    .sort((a, b) => b.barrow - a.barrow || a.d - b.d || a.id - b.id);
  return theNearest?.id ?? null;
}

/** The way of a mage of an Undead realm to the dead, a barrow first (B-50m), while the realm can pay a risen company's
 *  wage: no step when he stands there, null where none lies within his walk. The march writes his casts once it is planned
 *  (theNecromancersRaiseTheDead). */
export function theWayOfAMageToTheDead(input: TheInputAComputerRealmPlansFrom, c: Character, L: ABotRealmsLedger) {
  if (!theNecromancers(input).some((x) => x.id === c.id)) return null;
  if (!L.sig?.keptForTheDead && !botCanAfford(L, 0, theWageOfTheRisen(1))) return null;
  const to = theDeadHeWalksTo(input, c, theGravesOnItsLand(input));
  return to === null ? null : theWayOfAHeroAlone(input, c.location, to, 'To the dead');
}

/** Keeps back, before any host raises a company, the wages of the dead its necromancers could raise with one cast each:
 *  one who stands at graves, or who leads no companies and has some within his walk. */
export function theWagesOfTheDeadAreKeptBack(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  const graves = theGravesOnItsLand(input);
  const theGoldBefore = L.budget;
  let theWages = 0;
  for (const c of graves.size ? theNecromancers(input) : []) {
    const at = (graves.get(c.location) ?? 0) > 0 ? c.location : null;
    const where = at ?? (leadsNoCompanies(c) && !c.isKing ? theDeadHeWalksTo(input, c, graves) : null);
    if (where === null) continue;
    const rise = Math.min(skeletalRaiseCount(hisNecromancy(c)), graves.get(where) ?? 0);
    if (!botCanAfford(L, 0, theWageOfTheRisen(rise))) continue;
    botSpend(L, 0, theWageOfTheRisen(rise));
    graves.set(where, (graves.get(where) ?? 0) - rise);
    theWages += theWageOfTheRisen(rise);
  }
  (L.sig ??= {}).keptForTheDead = theWages ? { theWages, theGold: theGoldBefore - L.budget } : undefined;
}

/** Writes the necromancers' casts once the march is planned, and gives back the wages kept for dead nobody raises. */
export function theNecromancersRaiseTheDead(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  const theNecromancersNow = theNecromancers(input);
  if (!theNecromancersNow.length) return;
  const kept = L.sig?.keptForTheDead;
  if (kept) {
    L.budget += kept.theGold; // botSpend holds it to what the wages leave
    botSpend(L, 0, -kept.theWages);
  }
  (L.sig ??= {}).keptForTheDead = undefined;
  const graves = theGravesOnItsLand(input);
  const theSpell = theNameOfTheSpell('skeletal-armies');
  /** Casts in the phases of the plan that give way, where he stands at graves; whether he casts at all. */
  const heCasts = (c: Character, plan: APhase[], places: readonly (number | null)[]): boolean => {
    let left =
      botCastLimit(input, c, 'necromancy') -
      plan.filter((o) => o?.action === THE_HERO_ORDERS.cast_spell.key && o.target === theSpell).length;
    let casts = false;
    plan.forEach((o, p) => {
      const at = places[p] ?? null;
      const dead = at === null ? 0 : (graves.get(at) ?? 0);
      const rise = Math.min(skeletalRaiseCount(hisNecromancy(c)), dead);
      if (left <= 0 || at === null || rise <= 0 || !givesWayToHisRealmsOwnOrder(o)) return;
      if (!botCanAfford(L, 0, theWageOfTheRisen(rise))) return;
      botSpend(L, 0, theWageOfTheRisen(rise));
      graves.set(at, dead - rise);
      plan[p] = { action: THE_HERO_ORDERS.cast_spell.key, target: theSpell, extra: '', desc: 'Cast Skeletal Armies' };
      left--;
      casts = true;
    });
    return casts;
  };
  const alone = new Set(theHeroesAloneWithNothingToDo(input).map((c) => c.id));
  for (const c of theNecromancersNow) {
    const plan = thePlanOfAHero(input, c);
    const places = botOrderLocs(input, c);
    const to = alone.has(c.id) ? theDeadHeWalksTo(input, c, graves) : null;
    const way = to === null ? null : theWayOfAHeroAlone(input, c.location, to, 'To the dead');
    if (to !== null && way) {
      // he walks, when they lie elsewhere, and is there in every phase after it
      plan.splice(0, plan.length, ...way, ...withNoStep(plan.slice(way.length)));
      places.splice(0, places.length, ...plan.map((_, p) => (p < way.length ? null : to)));
      if (heCasts(c, plan, places)) writeThePlanOfAHero(input, c, plan);
    } else if (heCasts(c, plan, places)) writeThePlanOfAHero(input, c, plan);
  }
}
