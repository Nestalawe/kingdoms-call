// THE DEAD A COMPUTER UNDEAD REALM RAISES (R-417, the maintainer's answers of 17 December 2026). Once the march is
// planned, each of its necromancers, the king too, casts Skeletal Armies wherever he may think graves lie (R-565): on
// ground whose graves his realm's lore tells of; at a barrow his realm holds (it tops its graves up each turn, R-336);
// where a hero of the realm fought last turn; and on land he has just entered, where his own fight leaves dead, or where
// no hero of the realm has been and a people lives (a new world lays graves there, R-350). He casts in a phase to spare,
// and his host, with all who march with it, waits a phase for a cast where its plan ends in a phase to spare: no step of
// a march is given up for one. One with no companies and nothing to do walks to the dead: to a barrow first, else to a
// battlefield. Each company raised draws a wage, so the realm raises no more than it can pay, and keeps those wages back
// before its hosts raise living companies.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { theWageOfACompany } from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { skeletalRaiseCount } from '../graves.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { theBattlesItsHeroesLedIn } from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import {
  botKnowsGraves,
  botTargetDefence,
  botTheGravesTheLoreCounted,
  botTheProvinceOnTheMap,
  botTheRaceOfAProvinceAsItsMapShows,
} from './intel.ts';
import type { ABotRealmsLedger } from './intel.ts';
import { botOrderLocs } from './missions.ts';
import {
  botCanAfford,
  botPathLen,
  botSpend,
  theCastsAHeroMayMakeAfterTheseOrders,
  theHeroesHeCastsAmongIn,
  theSchoolLevelAHeroCastsAtAfterTheseOrders,
  type TheOrdersBeforeACast,
} from './strategy.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import {
  givesWayToHisRealmsOwnOrder,
  isAMove,
  leadsNoCompanies,
  theHeroesAloneWithNothingToDo,
  theHeroesItOrders,
  theirPlansAPhaseLater,
  thePlanOfAHero,
  theWayOfAHeroAlone,
  withNoStep,
  writeThePlanOfAHero,
  type APhase,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const theWageOfTheRisen = (companies: number): number => companies * theWageOfACompany({ type: '', _isSkeletal: true });
/** The companies one cast of his raises once the orders before it are done, by his Necromancy as the turn counts it then:
 *  his items' levels, his creed's and his realm's barrows with it, and the aura of a comrade among those he stands
 *  among. None where he knows none by then: his staff is gone. */
const theCompaniesHisCastRaises = (
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  theOrdersBefore: TheOrdersBeforeACast,
  beside: readonly Character[] = input.heroes(),
): number => {
  const level = theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'necromancy', theOrdersBefore, beside);
  return level >= 1 ? skeletalRaiseCount(level) : 0;
};
/** The realm's heroes who know Necromancy, by their training or by what they wear; not by a comrade's aura, which stays
 *  behind when one walks to the dead. */
const theNecromancers = (input: TheInputAComputerRealmPlansFrom): Character[] =>
  aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['blight-the-land'], input.realm()?.alignment)
    ? theHeroesItOrders(input).filter(
        (c) => theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'necromancy', [], [c]) >= 1,
      )
    : [];

const isABarrow = (input: TheInputAComputerRealmPlansFrom, id: number): boolean =>
  (input.view().provinces[id]?.features ?? []).some((f) => !!f.barrow);

/** The graves his realm may think lie in each province as the turn begins: where its lore tells of some, at each barrow
 *  it holds, and where a hero of its fought last turn; as many as its lore counted, else the most one cast raises. */
function theGravesItMayThinkOf(input: TheInputAComputerRealmPlansFrom): Map<number, number> {
  const theMostOneCastRaises = skeletalRaiseCount(Infinity);
  const theBattlefields = new Set(theBattlesItsHeroesLedIn(input.realm(), input.turn - 1).map((x) => x.p));
  const { provinces, sight } = input.view();
  return new Map(
    provinces.flatMap(({ id }) => {
      const mayThinkSo =
        botKnowsGraves(input, id) || theBattlefields.has(id) || (sight.owned.has(id) && isABarrow(input, id));
      return mayThinkSo ? [[id, botTheGravesTheLoreCounted(input, id) ?? theMostOneCastRaises] as const] : [];
    }),
  );
}

/** The graves he may think lie on land he enters this turn, beside those his realm knows of: the dead of his own fight
 *  for it, or, unfought, those a new world lays where a people lives and no hero of the realm has been. */
function theGravesOfLandHeEnters(input: TheInputAComputerRealmPlansFrom, id: number): number {
  const X = botTheProvinceOnTheMap(input, id);
  if (!X || input.view().sight.owned.has(id)) return 0;
  if (botTargetDefence(input, X) > 0) return skeletalRaiseCount(Infinity);
  const aPeopleLivesThere = !isTheRaceTheWildsOrOneOfItsSubRaces(botTheRaceOfAProvinceAsItsMapShows(input, X));
  return aPeopleLivesThere && !input.view().provinces[id]?.seen.visited ? 1 : 0;
}

/** The dead within reach of a hero alone: the nearest barrow, else the nearest battlefield, with graves left. */
function theDeadHeWalksTo(input: TheInputAComputerRealmPlansFrom, c: Character, graves: ReadonlyMap<number, number>) {
  const from = botTheProvinceOnTheMap(input, c.location);
  const theMostSteps = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theProvincesAwayANecromancerGoesToTheDead;
  const [theNearest] = [...graves]
    .flatMap(([id, left]) => {
      const isThereSome = left > 0 && input.view().sight.owned.has(id);
      const d = isThereSome ? (id === c.location ? 0 : botPathLen(input, input.seat, from, id, true)) : null;
      return d !== null && d <= theMostSteps ? [{ id, d, barrow: isABarrow(input, id) ? 1 : 0 }] : [];
    })
    .sort((a, b) => b.barrow - a.barrow || a.d - b.d || a.id - b.id);
  return theNearest?.id ?? null;
}

/** The way of a mage of an Undead realm to the dead, a barrow first, while the realm can pay a risen company's
 *  wage: no step when he stands there, null where none lies within his walk. The march writes his casts once it is planned
 *  (theNecromancersRaiseTheDead). */
export function theWayOfAMageToTheDead(input: TheInputAComputerRealmPlansFrom, c: Character, L: ABotRealmsLedger) {
  if (!theNecromancers(input).some((x) => x.id === c.id)) return null;
  if (!L.sig?.keptForTheDead && !botCanAfford(L, 0, theWageOfTheRisen(1))) return null;
  const to = theDeadHeWalksTo(input, c, theGravesItMayThinkOf(input));
  return to === null ? null : theWayOfAHeroAlone(input, c.location, to, 'To the dead');
}

/** Keeps back, before any host raises a company, the wages of the dead its necromancers could raise with one cast each:
 *  one who stands at graves, or who leads no companies and has some within his walk, and one whose host will fight. */
export function theWagesOfTheDeadAreKeptBack(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger): void {
  const graves = theGravesItMayThinkOf(input);
  const theGoldBefore = L.budget;
  let theWages = 0;
  for (const c of theNecromancers(input)) {
    const at = (graves.get(c.location) ?? 0) > 0 ? c.location : null;
    const where = at ?? (leadsNoCompanies(c) && !c.isKing ? theDeadHeWalksTo(input, c, graves) : null);
    if (where === null && leadsNoCompanies(c)) continue;
    const theDead = where === null ? Infinity : (graves.get(where) ?? 0); // a host's: the dead of its fight
    // a host marches with its comrades, a hero alone leaves them
    const beside = where === null ? input.heroes() : theHeroesHeCastsAmongIn(input, c, where);
    const rise = Math.min(theCompaniesHisCastRaises(input, c, [], beside), theDead);
    if (!botCanAfford(L, 0, theWageOfTheRisen(rise))) continue;
    botSpend(L, 0, theWageOfTheRisen(rise));
    if (where !== null) graves.set(where, theDead - rise);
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
  const graves = theGravesItMayThinkOf(input);
  const theSpell = theNameOfTheSpell('skeletal-armies');
  const aCast = () => ({
    action: THE_HERO_ORDERS.cast_spell.key,
    target: theSpell,
    extra: '',
    desc: 'Cast Skeletal Armies',
  });
  /** The casts he has left to give in phase `p` of the plan, among the heroes he stands among then. */
  const castsLeft = (c: Character, plan: readonly APhase[], p: number, beside?: readonly Character[]): number =>
    theCastsAHeroMayMakeAfterTheseOrders(input, c, 'necromancy', plan.slice(0, p), beside) -
    plan.filter((o) => o?.action === THE_HERO_ORDERS.cast_spell.key && o.target === theSpell).length;
  /** Whether a cast of his where he stands, after the orders before it, is worth its phase: some may rise, and the
   *  realm can pay their wages, which are then set aside. */
  const isACastPaidForAt = (
    c: Character,
    at: number | null,
    theOrdersBefore: readonly APhase[],
    beside?: readonly Character[],
  ): boolean => {
    const dead = at === null ? 0 : (graves.get(at) ?? 0);
    const rise = Math.min(theCompaniesHisCastRaises(input, c, theOrdersBefore, beside), dead);
    if (at === null || rise <= 0 || !botCanAfford(L, 0, theWageOfTheRisen(rise))) return false;
    botSpend(L, 0, theWageOfTheRisen(rise));
    graves.set(at, dead - rise);
    return true;
  };
  /** Casts in the phases of the plan that give way, where he stands at graves; whether he casts at all. */
  const heCasts = (
    c: Character,
    plan: APhase[],
    places: readonly (number | null)[],
    beside?: readonly Character[],
  ): boolean => {
    let casts = false;
    plan.forEach((o, p) => {
      if (!givesWayToHisRealmsOwnOrder(o) || castsLeft(c, plan, p, beside) <= 0) return;
      if (!isACastPaidForAt(c, places[p] ?? null, plan.slice(0, p), beside)) return;
      plan[p] = aCast();
      casts = true;
    });
    return casts;
  };
  /** Holds his host, and all who march with it, a phase wherever its next step would leave graves behind that a cast of
   *  his could raise, while its plan ends in a phase to spare. */
  const hisHostWaitsForHisCasts = (c: Character): void => {
    for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
      const plan = thePlanOfAHero(input, c);
      const at = botOrderLocs(input, c)[p] ?? null;
      if (at !== null && at !== c.location && !graves.has(at)) graves.set(at, theGravesOfLandHeEnters(input, at));
      if (!isAMove(plan[p]) || castsLeft(c, plan, p) <= 0 || !givesWayToHisRealmsOwnOrder(plan.at(-1))) continue;
      const theirs = theirPlansAPhaseLater(input, c, p);
      if (!theirs || !isACastPaidForAt(c, at, plan.slice(0, p))) continue;
      for (const x of theirs)
        writeThePlanOfAHero(input, x.c, x.c === c ? x.later.map((o, i) => (i === p ? aCast() : o)) : x.later);
    }
  };
  const alone = new Set(theHeroesAloneWithNothingToDo(input).map((c) => c.id));
  // the king first: the dead are for his host
  for (const c of [...theNecromancersNow].sort((a, b) => Number(b.isKing) - Number(a.isKing))) {
    if (!leadsNoCompanies(c)) hisHostWaitsForHisCasts(c);
    const plan = thePlanOfAHero(input, c);
    const places = botOrderLocs(input, c);
    const to = alone.has(c.id) ? theDeadHeWalksTo(input, c, graves) : null;
    const way = to === null ? null : theWayOfAHeroAlone(input, c.location, to, 'To the dead');
    if (to !== null && way) {
      // he walks, when they lie elsewhere, and is there in every phase after it
      plan.splice(0, plan.length, ...way, ...withNoStep(plan.slice(way.length)));
      places.splice(0, places.length, ...plan.map((_, p) => (p < way.length ? null : to)));
      if (heCasts(c, plan, places, theHeroesHeCastsAmongIn(input, c, to))) writeThePlanOfAHero(input, c, plan);
    } else if (heCasts(c, plan, places)) writeThePlanOfAHero(input, c, plan);
  }
}
