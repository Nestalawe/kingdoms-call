import { theTaxOfAProvinceOnBlightedLand } from '../rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { hexDistP } from '../world/map-helpers.ts';
import { getFlyCapability } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { alignDistP } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { doesAnAlignmentDeclareWarWithoutWarning } from '../rules-on-plain-values/the-creeds-that-war-without-warning-and-the-creeds-that-may-not-ally.ts';
import {
  BOT_AERIAL_TYPES,
  BOT_CARRIER_TYPES,
  BOT_SEA_ALL,
  botAlignOf,
  botBattleForce,
  botBelief,
  botBelievedOwner,
  botTheCompaniesGarrisonedAsItsViewListsThem,
  botForceStrength,
  botKnownFeatures,
  botKnows,
  botMarginFor,
  botSees,
  botTheHeroesItSeesAsItsViewShowsThem,
  botStallTurns,
  botTargetDefence,
  botTuning,
  botVisibleCharsIn,
  botMapAsKnown,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheCapitalOfAsItsMapShows,
  botTheHolderAsItsMapShows,
  botTheWealthItKnowsOf,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
  botTheProvincesOnTheMap,
  botTheGarrisonAsItsViewListsIt,
  theMapsColumnsAndRows,
  theProvinceAsTheRealmSeesItNow,
  doesItWaitForWordOfTheKingIn,
} from './intel.ts';
import type { AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import { botCanBeatGuardian, botFillOrders, botPathLenAny } from './spellcraft.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import {
  botDefenceNeed,
  botEnemyIntel,
  botFleetOnly,
  botIsValuable,
  botLandReach,
  botSeaReach,
  theWagesARealmOwesThisYear,
} from './strategy.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS,
  theBattlesTheRealmFought,
} from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import type { ABattlesNews } from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import type { Army, BotIntelHero, Character } from '../../schemas/saved-game-state.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { botRelationRaw, whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';

// Its types (plan P1-10b44): each parameter typed as wide as the body's guards, so each guard stays.
/** Realm `pi`'s own heroes alive, from its view (B-17bl), in the world's order. */
function itsOwnHeroesAlive(input: TheInputAComputerRealmPlansFrom): readonly Character[] {
  return input.view().ownHeroes.filter((c) => c.alive);
}
/** A hero a realm's intel has sighted, where the code tests his place for none. */
type ASighting = Omit<BotIntelHero, 'provId'> & { readonly provId?: number | null | undefined };
/** The heroes a realm's intel has sighted, by id, where the code tests the record for none and each for a gap. */
function theSightingsIn(
  record: Readonly<Record<string, ASighting | null | undefined>> | null | undefined,
): Readonly<Record<string, ASighting | null | undefined>> {
  return record ?? {};
}
/** A host's units, where the code tests the list for a gap or none. */
type TheUnitsAsTheNavalChecksReadThem = readonly (Army | null | undefined)[] | null | undefined;
/** The province an assault's target names, which the code has just found next to a hero: for none, the TypeError its
 *  read would throw. */
function theTargetedProvince(input: TheInputAComputerRealmPlansFrom, id: number): AProvinceTheBotsNameByItsIdAndPlace {
  const X = botTheProvinceOnTheMap(input, id);
  if (X === undefined) throw new TypeError("Cannot read properties of undefined (reading 'tax')");
  return X;
}

// ══ WAR ASSESSMENT (2026-09-29, Toby) ══════════════════════════════════════════════════════════════
// A bot no longer declares war the moment it meets a crown two or more steps away on the alignment
// wheel. It declares only when it judges the war winnable, from what it KNOWS (hosts seen in the last
// few turns, the land and wealth it has seen the rival hold, the heroes it has met) — never the true
// state of an unseen realm:
//   1 STRENGTH — our side (plus allies, minus half of any other war we are fighting) against theirs
//     alone (their alliances with other realms are not on our Diplomacy card, R-043), needing a margin
//     (BOT_WAR.base) that alignment, temper and opportunity move. Numbers: see BOT_WAR below.
//   2 A PRIZE — one of their land provinces on (or one beyond) our border that one of our hosts can
//     take; without one, war only on a markedly bigger margin.
//   3 OPPORTUNITY — each lowers the bar (capped): they lost a battle we know of lately, their field
//     host was seen far from home, their capital stands empty in our sight. (Not their crown passing
//     to an heir: only the realm itself is told, R-043.)
//   5 EXPAND FIRST — while free neutral land still borders ours (and we are not stalled on it), the
//     bar rises: conquest of a rival waits until the easy land is gone.
//   6 NO DOGPILE — no new war while an existing one is going badly (we are weaker than that foe).
//   THE MEANS (B-50b) — a turn's wages in the chest, a host in reach of the rival's land, and no other war
//     it or its foe can march to (whetherItHasTheMeansForAWarOn).
//   7 SUE FOR PEACE — at war for minWarTurns+ and badly outmatched, or losing the battles against
//     them, the bot offers peace; it accepts a peace the rival offered last turn (an overture its
//     realm's report lists) only when it is not winning.
//   8 PERSONALITY — the king's Temper moves the bar (each temper's own amount: the bots' weights' `temper`),
//     with a small fixed per-realm lean; a new war is kept minWarTurns before peace is weighed, and a new peace
//     peaceCooldown turns before war is weighed again.
// The Aggressive bot-diplomacy setting, a Reckoning claim, the grudge (with its survival exception)
// and alignment alliances (one step or less; never with a realm allied to one of our enemies) are
// decided before this is consulted (botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim).
// Tuning 2026-09-29b (Toby: "I still want bloody games") — chosen over 32 fuzz games of 6 bots × 20 turns
// against the old war-on-contact rule: realm battles ≈ the same (38 vs 38 a game), realms eliminated
// 17 vs 12, ~7 standing wars a game at mid-game. Each number is a weight of the seat in play, by name: `war`, `warPowers`, `warBarAndPrize` and `warAssaults`.
const thePowers = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.warPowers;
const theBarAndPrize = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.warBarAndPrize;
const theAssaults = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.warAssaults;

export const BOT_WAR = {
  get base() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theBarTheRealmsStrengthAgainstARivalsMustClearForWar;
  },
  get floor() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theLowestTheBarForWarFalls;
  },
  get farStep() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.whatEachStepOfAlignmentBeyondTheSecondTakesOffTheBar;
  },
  get dark() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.whatARealmWhoseAlignmentDeclaresWarWithoutWarningTakesOffTheBar;
  },
  get expand() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.whatARealmStillExpandingIntoFreeLandAddsToTheBar;
  },
  get stallFree() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTurnsGainingNoLandAfterWhichARealmNoLongerExpandsFirst;
  },
  get oppStep() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.whatEachOpportunityTakesOffTheBar;
  },
  get oppCap() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theMostTheOpportunitiesTakeOffTheBar;
  },
  get peaceRatio() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theShareOfTheRivalsStrengthBelowWhichARealmAtWarSuesForPeace;
  },
  get peaceLosses() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theBattlesLostLatelyAtWhichARealmAtWarSuesForPeace;
  },
  get minWarTurns() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTurnsAWarIsKeptBeforePeaceIsWeighed;
  },
  get peaceCooldown() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTurnsAPeaceIsKeptBeforeWarIsWeighedAgain;
  },
  get allyWeight() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theShareOfAnAllysStrengthCountedOnItsSide;
  },
  get burden() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theShareOfEachOtherFoesStrengthTakenOffTheRealmsOwn;
  },
  get knowTurns() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTurnsARivalsHostCountsInItsStrength;
  },
  get landUnit() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theStrengthARivalsHostsCountAtLeastForEachOfItsLandProvinces;
  },
  get farFromHome() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theProvincesFromItsCapitalAtWhichARivalsHostIsFarFromHome;
  },
  // what the king's temper adds to the bar, by the temper's name: the weights of the seat in play, `temper`
  temper: {
    get Berserk() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.whatABerserkKingAddsToTheBarForWar;
    },
    get Brave() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.whatABraveKingAddsToTheBarForWar;
    },
    get Cautious() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.whatACautiousKingAddsToTheBarForWar;
    },
    get Cowardly() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.temper.whatACowardlyKingAddsToTheBarForWar;
    },
  },
  get grudgeYield() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTimesTheRealmsStrengthAtWhichAGrudgeYields;
  },
  get grudgeRecall() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTimesTheRealmsStrengthAtWhichAGrudgeComesBack;
  }, // a grudge yields when the human is far stronger than we are, and returns when it is less so
  get prizeHops() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theProvincesFromTheRealmAPrizeMayLie;
  }, // a prize may lie on our border or one province beyond it
  get losingRatio() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theShareOfAFoesStrengthBelowWhichTheRealmStartsNoNewWar;
  }, // no new war while any foe is much stronger than our own
  get noPrizeMult() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theTimesTheBarAWarWithNoPrizeInReachMustClear;
  }, // with no prize in reach, war still if the ratio clears the bar by a wider margin
  get acceptRatio() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theShareOfTheRivalsStrengthBelowWhichARealmAcceptsItsPeace;
  },
  get acceptNoPrize() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war
      .theShareOfTheRivalsStrengthBelowWhichARealmWithNoPrizeInReachAcceptsItsPeace;
  },
}; // accept a rival's peace below these ratios (and below the bar)
// News of a battle reaches realm pi only if it fought in it, attacking or defending (B-17cc, R-043). Its report tells
// a battle's lines to those who fought it; a realm that only watched one reads it through a line alone (a spy's
// lingering sight, its Clairvoyance), and R-043 counts what a line alone showed as unseen. Whether the realm sees the
// field now says nothing of what it read then: an ally's battle, or one between two rivals beside its land, is not its
// news. The bots' own battle notes (B-17bk) keep a battle it fought for the turns the world keeps the news.
export function botHeardBattle(pi: number, x: ABattlesNews) {
  return x.a === pi || x.d === pi;
}
export function botOwnPower(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  let field = 0,
    gar = 0,
    heroes = 0,
    inc = 0;
  itsOwnHeroesAlive(input).forEach((c) => {
    heroes++;
    if ((asItsGuardReadsIt(c.armies) ?? []).length) field += botBattleForce(input, c, null, 'plain', { viewerPi: pi });
  });
  // its own land's wealth and garrisons as its view lists them (B-17cg)
  botTheProvincesOnTheMap(input).forEach((p) => {
    if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, p)) return;
    // (blighted land pays the row's tax, as the turn: B-09h, R-339)
    inc += theTaxOfAProvinceOnBlightedLand({
      theTax: theProvinceAsTheRealmSeesItNow(input, pi, p).tax || 0,
      isItBlighted: !!input.view().provinces[p.id]?.blighted,
    });
    gar += botForceStrength(botTheGarrisonAsItsViewListsIt(input, p));
  });
  return (
    field +
    thePowers.theWorthOfAPointOfGarrisonStrengthInARealmsOwnPower * gar +
    thePowers.theWorthOfAPointOfIncomeInARealmsPower * inc +
    thePowers.theWorthOfEachHeroInARealmsOwnPower * heroes
  );
}
// What realm pi BELIEVES realm j can put in the field. Hosts seen lately (their plain-ground
// strength), or — where the realm has seen little — about one unit for each province it has seen
// them hold; their wealth from the land it has seen; the characters it has met.
export function botRivalPower(input: TheInputAComputerRealmPlansFrom, j: number) {
  const pi = input.seat;
  const I = botEnemyIntel(input),
    turn = input.turn || 0,
    seen = new Set<string>();
  let field = 0;
  Object.entries(theSightingsIn(I.generals)).forEach(([k, r]) => {
    if (r?.player === j && turn - r.turn <= BOT_WAR.knowTurns) {
      field += r.strength || 0;
      seen.add(k);
    }
  });
  Object.entries(theSightingsIn(I.heroes)).forEach(([k, r]) => {
    if (r?.player === j && turn - r.turn <= thePowers.theMostTurnsAgoARivalsHeroCountsTowardsItsPower) seen.add(k);
  });
  // a rival host in sight, as the report shows it (B-17bv, R-043): the band's reckoning where it names only a band
  botTheHeroesItSeesAsItsViewShowsThem(input, pi).forEach((e) => {
    if (e.player !== j || seen.has(String(e.id))) return;
    seen.add(String(e.id));
    const itsCompanies = theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e);
    if (itsCompanies.length) field += botBattleForce(input, e, itsCompanies, 'plain', { viewerPi: pi });
  });
  let inc = 0,
    land = 0;
  botTheProvincesOnTheMap(input).forEach((p) => {
    if (!botKnows(input, p.id)) return;
    const b = botBelief(input, pi, p);
    if (b?.owner !== j) return;
    inc += b.tax || 0;
    if (b.terrain !== 'sea') land++;
  });
  field = Math.max(field, land * BOT_WAR.landUnit);
  // the capital's garrison, assumed
  return (
    field +
    thePowers.theGarrisonAssumedInARivalsCapital +
    thePowers.theWorthOfAPointOfIncomeInARealmsPower * inc +
    thePowers.theWorthOfEachHostOrHeroCountedInARivalsPower *
      Math.max(thePowers.theLeastHostsOrHeroesCountedInARivalsPower, seen.size)
  );
}
// The realm's standing with j: {since, peaceAt} kept on the player record.
export function botWarBook(
  input: TheInputAComputerRealmPlansFrom,
  j: number,
): { since?: number | undefined; peaceAt?: number | undefined } {
  const pi = input.seat;
  const p = input.realm();
  if (!p) return {};
  const books = p._botWar ?? {};
  p._botWar = books;
  const b = books[j] ?? {};
  books[j] = b;
  if (botRelationRaw(input, pi, j) === THE_STATES_TWO_REALMS_STAND_IN.atWar) {
    b.since ??= input.turn || 0;
  } else if (b.since != null) {
    b.peaceAt = input.turn || 0;
    delete b.since;
  }
  return b;
}
// Is there a province of j's on our border that one of our hosts could take?
export function botWarPrize(input: TheInputAComputerRealmPlansFrom, j: number) {
  const pi = input.seat;
  const hosts = itsOwnHeroesAlive(input).filter((c) => (asItsGuardReadsIt(c.armies) ?? []).length);
  if (!hosts.length) return false;
  const T = botTuning(input, pi);
  const margin = Math.min(
    T.kingAttackMargin || theBarAndPrize.theMarginUsedWhenARealmsAttackMarginIsNotSet,
    T.heroAttackMargin || theBarAndPrize.theMarginUsedWhenARealmsAttackMarginIsNotSet,
  );
  // each province's land and holder as the realm's own map gives them (R-043)
  const theMap = botMapAsKnown(input, pi);
  return botTheProvincesOnTheMap(input).some((X) => {
    if (!botKnows(input, X.id) || botBelievedOwner(input, X) !== j) return false;
    const theLand = theMap[X.id]?.terrain;
    if (theLand == null || theLand === 'sea') return false;
    // on our border — or, with a long enough prize reach, one province beyond it
    let border = false;
    for (let i = 0; i < 6 && !border; i++) {
      const N = botTheNeighbourOnTheMap(input, X, i);
      if (!N) continue;
      const itsLand = theMap[N.id]?.terrain;
      if (itsLand == null || itsLand === 'sea') continue;
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, N)) {
        border = true;
        break;
      }
      if (BOT_WAR.prizeHops >= theBarAndPrize.theLeastPrizeHopsFromWhichAProvinceTwoAwayFromTheBorderCounts)
        for (let k = 0; k < 6; k++) {
          const M = botTheNeighbourOnTheMap(input, N, k);
          if (whetherTheProvinceIsItsOwnAsItsViewShows(input, M) && theMap[M.id]?.terrain !== 'sea') {
            border = true;
            break;
          }
        }
    }
    if (!border) return false;
    const def = botTargetDefence(input, X);
    return hosts.some((c) => botBattleForce(input, c, null, theLand, { viewerPi: pi }) >= def * margin);
  });
}
// Free neutral land still on our border (and we are not stalled against it)?
export function botStillExpanding(input: TheInputAComputerRealmPlansFrom) {
  if (botStallTurns(input) >= BOT_WAR.stallFree) return false;
  // its own land and its neighbours' land or sea as the realm's map shows them (B-17cg)
  const theMap = botMapAsKnown(input, input.seat);
  return botTheProvincesOnTheMap(input).some((P) => {
    if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, P) || theMap[P.id]?.terrain === 'sea') return false;
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, P, i);
      if (!N || theMap[N.id]?.terrain === 'sea' || !botKnows(input, N.id)) continue;
      if (botBelievedOwner(input, N) === null) return true;
    }
    return false;
  });
}
/** B-50b: the land provinces realm `holder` holds, as the computer realm's map shows them, seen now or as last seen. */
function theLandOfARealmAsItsMapShows(input: TheInputAComputerRealmPlansFrom, holder: number) {
  const theMap = botMapAsKnown(input, input.seat);
  return botTheProvincesOnTheMap(input).filter((X) => {
    const theLand = theMap[X.id]?.terrain;
    if (theLand == null || theLand === 'sea') return false;
    return holder === input.seat
      ? whetherTheProvinceIsItsOwnAsItsViewShows(input, X)
      : botKnows(input, X.id) && botBelievedOwner(input, X) === holder;
  });
}
/** B-50b: whether a host at `from` comes to one of `lands` within the turns of march that count as in reach: over land
 *  `land` provinces a turn, and, where it flies or sails, `over` a turn as the crow flies. */
function whetherAHostReachesOneOf(
  input: TheInputAComputerRealmPlansFrom,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  lands: readonly AProvinceTheBotsNameByItsIdAndPlace[],
  pace: { readonly land: number; readonly over: number },
) {
  if (!from) return false;
  const turns = theBarAndPrize.theTurnsOfMarchWithinWhichAHostReachesARealm;
  const { cols } = theMapsColumnsAndRows(input);
  return lands.some((X) => {
    const d = hexDistP(from, X, cols);
    if (d <= pace.over * turns) return true;
    return d <= pace.land * turns && botPathLenAny(input, from, X.id, pace.land * turns) != null;
  });
}
/** B-50b (a maintainer's answer of 16 December 2026): NO WAR WITHOUT THE MEANS. Whether the realm may declare war on
 *  realm `j`: a turn's wages in its chest, a host of its own that reaches j's land, and no other war standing in which
 *  its hosts reach that foe's land, or that foe's hosts its own. A foe's hosts are those its own notes place (R-043),
 *  taken to march as fast as its own fastest, for no report tells a rival's pace. The aggressive setting and a Reckoning
 *  claim declare their wars before this is asked. */
function whetherItHasTheMeansForAWarOn(input: TheInputAComputerRealmPlansFrom, j: number) {
  const pi = input.seat;
  const view = input.view();
  if (view.me.gold < theWagesARealmOwesThisYear(input) * theBarAndPrize.theTurnsOfWagesInTheChestARealmDeclaresWarWith)
    return false;
  const hosts = itsOwnHeroesAlive(input)
    .filter((c) => (asItsGuardReadsIt(c.armies) ?? []).length)
    .map((c) => {
      const land = botLandReach(input, c);
      const itSails = c.armies.some((a) => BOT_CARRIER_TYPES.has(a.type)) && !botFleetOnly(c.armies);
      return {
        from: botTheProvinceOnTheMap(input, c.location),
        pace: { land, over: Math.max(getFlyCapability(c.armies) ? land : 0, itSails ? botSeaReach(input, c) : 0) },
      };
    });
  const ourHostsReach = (k: number) => {
    const theirs = theLandOfARealmAsItsMapShows(input, k);
    return hosts.some((h) => whetherAHostReachesOneOf(input, h.from, theirs, h.pace));
  };
  if (!ourHostsReach(j)) return false;
  const ours = theLandOfARealmAsItsMapShows(input, pi);
  const pace = { land: Math.max(0, ...hosts.map((h) => h.pace.land)), over: 0 };
  const theirHostsReach = (k: number) =>
    Object.values(theSightingsIn(botEnemyIntel(input).generals)).some(
      (r) =>
        r?.player === k &&
        r.provId != null &&
        whetherAHostReachesOneOf(input, botTheProvinceOnTheMap(input, r.provId), ours, pace),
    );
  for (const k of view.realms.keys()) {
    if (k === pi || k === j || view.realms[k]?.conceded || view.realms[k]?.eliminated) continue;
    if (botRelationRaw(input, pi, k) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
    if (ourHostsReach(k) || theirHostsReach(k)) return false;
  }
  return true;
}
export function botWarAssess(
  input: TheInputAComputerRealmPlansFrom,
  j: number,
  opts: { readonly offeredPeace?: boolean | undefined } | null | undefined,
) {
  const pi = input.seat;
  opts = opts ?? {};
  const turn = input.turn || 0;
  const book = botWarBook(input, j),
    rel = botRelationRaw(input, pi, j);
  // 1 + 6: the two sides
  const theirs = botRivalPower(input, j);
  let mine = botOwnPower(input),
    losingElsewhere = false;
  // a third realm's concession as its Diplomacy card shows it (B-17bv, R-043): one ordered this turn is in force on the
  // world before the bots' diplomacy, on its card only once the turn ends
  const view = input.view();
  // the realms as its Diplomacy cards list them (B-17cg)
  for (const k of view.realms.keys()) {
    // and its fall as its card shows it (R-043): a realm beaten this turn falls on its card once the turn ends
    if (k === pi || k === j || view.realms[k]?.conceded || view.realms[k]?.eliminated) continue;
    // R-043 (B-17k2): only the bot's own relations count; the rival's alliances and wars with other realms are not
    // on its realm's Diplomacy card, so the rival is weighed by his own strength
    const rpk = botRelationRaw(input, pi, k);
    if (rpk === THE_STATES_TWO_REALMS_STAND_IN.allied) mine += BOT_WAR.allyWeight * botRivalPower(input, k);
    if (rpk === THE_STATES_TWO_REALMS_STAND_IN.atWar) {
      const pk = botRivalPower(input, k);
      mine -= BOT_WAR.burden * pk;
      if (botOwnPower(input) < pk * BOT_WAR.losingRatio) losingElsewhere = true;
    }
  }
  const ratio = Math.max(0, mine) / Math.max(1, theirs);
  // 3: opportunities
  const opp: string[] = [];
  // the battles it fought, as its reports told them and its record keeps them (R-242)
  const news = theBattlesTheRealmFought(input.realm()).filter(
    (x): x is ABattlesNews =>
      !!x &&
      turn - x.t <= theBarAndPrize.theMostTurnsAgoABattleLostByARivalCountsAsAnOpportunity &&
      botHeardBattle(pi, x),
  );
  if (news.some((x) => (x.a === j && !x.w) || (x.d === j && x.w))) opp.push('lost a battle');
  // the rival's capital as the realm's map shows its crown, seen now or as last seen (B-17cb, R-043)
  const home = botTheCapitalOfAsItsMapShows(input, j),
    H = botTheProvinceOnTheMap(input, home);
  if (H && botKnows(input, H.id)) {
    const I = botEnemyIntel(input);
    if (
      Object.entries(theSightingsIn(I.generals)).some(([, r]) => {
        if (!(
          r?.player === j &&
          turn - r.turn <= theBarAndPrize.theMostTurnsAgoAHostOfARivalWasPlacedFarFromHomeForItToCountAsAnOpportunity &&
          r.provId != null &&
          r.provId !== H.id
        ))
          return false;
        const P = botTheProvinceOnTheMap(input, r.provId);
        if (!P) return false;
        const d = botPathLenAny(input, P, H.id, BOT_WAR.farFromHome);
        return d == null || d >= BOT_WAR.farFromHome;
      })
    )
      opp.push('host far from home');
    if (
      botSees(input, pi, H.id) &&
      // its holder and its garrison as the realm's view shows them (R-043)
      botBelievedOwner(input, H) === j &&
      !botTheCompaniesGarrisonedAsItsViewListsThem(input, H) &&
      !botVisibleCharsIn(input, pi, H).some((e) => e.player === j && (asItsGuardReadsIt(e.armies) ?? []).length)
    )
      opp.push('capital unguarded');
  }
  // 5 + 8 + alignment: the bar
  const king = input.heroes().find((c) => c.alive && c.isKing && c.player === pi);
  const lean =
    (((pi * theBarAndPrize.theMixOfARealmsPlaceInItsFixedLeanTowardsWar +
      (input.realm()?.name ?? '').length * theBarAndPrize.theMixOfTheLengthOfARealmsNameInItsFixedLeanTowardsWar) %
      theBarAndPrize.theNumberOfStepsInARealmsFixedLeanTowardsWar) -
      theBarAndPrize.theStepOfARealmsFixedLeanThatLeansNeitherWay) /
    theBarAndPrize.theStepsInOneUnitOfARealmsFixedLeanTowardsWar; // fixed per realm
  // the tempers' table read by any temper's name, as JavaScript read it (a king of none: the key 'undefined')
  const tempers: Readonly<Partial<Record<string, number>>> = BOT_WAR.temper;
  const dist = alignDistP(botAlignOf(input, pi), botAlignOf(input, j));
  const expanding = botStillExpanding(input);
  // the dark creeds' lower bar: a realm whose alignment declares war without warning (its rows, P1-19bb9)
  let thr =
    BOT_WAR.base +
    (tempers[String(king?.temper)] ?? 0) +
    lean -
    (doesAnAlignmentDeclareWarWithoutWarning(botAlignOf(input, pi)) ? BOT_WAR.dark : 0) -
    Math.max(0, dist - theBarAndPrize.theAlignmentDistanceBeyondWhichEachStepTakesOffTheBar) * BOT_WAR.farStep +
    (expanding ? BOT_WAR.expand : 0) -
    Math.min(BOT_WAR.oppCap, opp.length * BOT_WAR.oppStep);
  thr = Math.max(BOT_WAR.floor, thr);
  const prize = botWarPrize(input, j);
  // 7: our record against them lately
  let wins = 0,
    losses = 0;
  theBattlesTheRealmFought(input.realm()).forEach((x) => {
    if (!x || turn - x.t > THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS) return;
    if (x.a === pi && x.d === j) {
      if (x.w) wins++;
      else losses++;
    } else if (x.a === j && x.d === pi) {
      if (x.w) losses++;
      else wins++;
    }
  });
  let decision: 'peace' | 'war' | null = null,
    why = '';
  if (rel === THE_STATES_TWO_REALMS_STAND_IN.atWar) {
    const age = book.since != null ? turn - book.since : 99;
    if (age >= BOT_WAR.minWarTurns) {
      if (ratio < BOT_WAR.peaceRatio) {
        decision = 'peace';
        why = 'outmatched';
      } else if (losses >= BOT_WAR.peaceLosses && losses > wins) {
        decision = 'peace';
        why = 'losing the battles';
      } else if (
        opts.offeredPeace &&
        (ratio < Math.min(thr, BOT_WAR.acceptRatio) || (!prize && ratio < BOT_WAR.acceptNoPrize))
      ) {
        decision = 'peace';
        why = 'accepts their offer';
      }
    }
  } else if (rel === THE_STATES_TWO_REALMS_STAND_IN.neutral) {
    const cooling = book.peaceAt != null && turn - book.peaceAt < BOT_WAR.peaceCooldown;
    if (
      !cooling &&
      !losingElsewhere &&
      (prize || ratio >= thr * BOT_WAR.noPrizeMult) &&
      ratio >= thr &&
      whetherItHasTheMeansForAWarOn(input, j)
    ) {
      decision = 'war';
      why = opp.length ? opp.join(', ') : 'stronger';
    }
  }
  return { decision, why, ratio, thr, prize, expanding, opp, losingElsewhere, wins, losses };
}
// Phase 4b — CONCENTRATED ASSAULT planning. A strong enemy province no single character can crack
// is left alone by the solo attack logic. Here we gang up: if several of a bot's FREE characters are
// each adjacent to the same at-war enemy province, none can win alone, but their COMBINED force
// clears it with a comfortable margin, we order them all to march on it THIS phase. Orders use the
// numeric province id (not a dir: string) because the engine only unifies co-attackers whose move
// target equals the province id (contingent-unify roll, driven by the lead's March skill). "Free"
// excludes characters pinned to hold their own threatened capital or needed to reinforce a
// threatened valuable neighbour — defence outranks a gang-up. Assigned character ids are added to
// `assigned` so the per-character pass skips them.
export function botPlanAssaults(
  input: TheInputAComputerRealmPlansFrom,
  chars: readonly Character[],
  assigned: Set<number>,
) {
  const pi = input.seat;
  const T = botTuning(input, pi);
  const ASSAULT_MARGIN = T.assaultMargin; // combined edge needed (buffers the unify roll)
  const isPinnedOrNeeded = (c: Character, P: AProvinceTheBotsNameByItsIdAndPlace) => {
    // its own land from its view where the turn kept the world (B-17bo); a garrison's companies stay on the saved game;
    // a seen rival host as the report shows it (B-17bv)
    if (!(whetherTheProvinceIsItsOwnAsItsViewShows(input, P) && botIsValuable(input, P))) {
      /* not on valuable ground */
    } else {
      // would P fall if c left?
      // its own heroes there and its garrison as its view lists it (B-17cg)
      let remaining = 0;
      input.heroes().forEach((f) => {
        if (f.id !== c.id && f.alive && f.player === pi && f.location === P.id) remaining += botForceStrength(f.armies);
      });
      botTheGarrisonAsItsViewListsIt(input, P).forEach((a) => {
        remaining += unitBaseStrength(a);
      });
      let maxAdj = 0;
      // the host next door counts only if the realm can see it standing there.
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, P, i);
        if (!N) continue;
        let s = 0;
        botVisibleCharsIn(input, pi, N).forEach((e) => {
          if (
            e.player != null &&
            e.player !== pi &&
            botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
          )
            s += botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e));
        });
        if (s > maxAdj) maxAdj = s;
      }
      if (maxAdj >= remaining) return true; // pinned to hold this province
    }
    // needed to reinforce a threatened valuable neighbour?
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, P, i);
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, N) && botIsValuable(input, N) && botDefenceNeed(input, N) > 0)
        return true;
    }
    return false;
  };
  // enemy province id → [{c, dirIdx}] of our FREE characters adjacent to it
  const byTarget: Record<number, { c: Character; dirIdx: number }[]> = {};
  chars.forEach((c) => {
    if (assigned.has(c.id)) return;
    const P = botTheProvinceOnTheMap(input, c.location);
    if (!P) return;
    if (isPinnedOrNeeded(c, P)) return; // defence first
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, P, i);
      // its land or sea as the realm's map shows it (B-17cg)
      if (!N || botMapAsKnown(input, pi)[N.id]?.terrain === 'sea') continue;
      if (doesItWaitForWordOfTheKingIn(input, N.id)) continue; // a rival king, and no word of his host yet (B-50k)
      // the neighbour's holder as the realm's map shows it: seen now, else as last seen (B-17cb, R-043)
      const holder = botTheHolderAsItsMapShows(input, N);
      if (holder == null || holder === pi) continue;
      if (botRelationRaw(input, pi, holder) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
      const here = byTarget[N.id] ?? [];
      byTarget[N.id] = here;
      here.push({ c, dirIdx: i });
    }
  });
  // Rank candidate targets (richest / weakest first) and commit greedily.
  const cands = Object.entries(byTarget)
    .map(([tid, list]) => {
      const X = theTargetedProvince(input, +tid),
        def = botTargetDefence(input, X);
      return {
        X,
        list,
        def,
        // its wealth as the realm's picture of it holds it, seen now or as last seen (B-17cb)
        score:
          botTheWealthItKnowsOf(input, X) * theAssaults.theWorthOfAPointOfTaxInRankingATargetForACombinedAssault - def,
      };
    })
    .filter((o) => o.list.length >= theAssaults.theFewestCharactersWhoCombineOnOneAssault)
    .sort((a, b) => b.score - a.score);
  // a target's land as the realm's view gives it (B-17cg)
  const theLandOf = (X: AProvinceTheBotsNameByItsIdAndPlace) =>
    theProvinceAsTheRealmSeesItNow(input, pi, X).terrain ?? '';
  cands.forEach(({ X, list, def }) => {
    const free = list.filter(({ c }) => !assigned.has(c.id));
    if (free.length < theAssaults.theFewestCharactersWhoCombineOnOneAssault) return;
    // its holder, as its map shows it: the realm the assault fights (a just war, R-279)
    const theHolder = theProvinceAsTheRealmSeesItNow(input, pi, X).owner;
    const theForceOf = (c: Parameters<typeof botBattleForce>[1]) =>
      botBattleForce(input, c, null, theLandOf(X), { theRealmItFights: theHolder });
    const soloWinner = free.some(({ c }) => theForceOf(c) >= def * botMarginFor(input, c, T));
    if (soloWinner) return; // a single character can take it — let the solo pass do it
    const combined = free.reduce((s, { c }) => s + theForceOf(c), 0);
    if (combined < def * ASSAULT_MARGIN) return; // not worth throwing armies at
    free.forEach(({ c }) => {
      input.door.writeTheOrdersOf(
        c.id,
        botFillOrders(input, c, [], [{ action: 'move', target: String(X.id), extra: '', desc: 'Assault' }]),
      ); // numeric id → engine can unify
      assigned.add(c.id);
    });
  });
}
// HUNT ENEMY LEADERS. At-war enemy player-characters standing in a province: their pooled force
// (folded into winnability) and a hunt-score bonus so bots chase down heroes and especially KINGS
// (a king's death triggers succession and can swing the game). hasKing also earns a slimmer attack
// margin — bots take a little more risk to land an assassination.
// ── NAVAL ────
// A force carrying land troops it can ferry (has fleets AND land armies) — the invasion package.
export function botIsLoadedFleet(armies: TheUnitsAsTheNavalChecksReadThem) {
  armies = armies ?? [];
  return (
    armies.some((a) => a && BOT_CARRIER_TYPES.has(a.type)) &&
    armies.some((a) => a && !BOT_AERIAL_TYPES.has(a.type) && !BOT_SEA_ALL.has(a.type))
  );
}
// seek out a beatable, uncleared lair in our OWN adjacent land (safe to enter) so heroes actively
// go clear hoards rather than only searching lairs they happen to stand on.
export function botLairDir(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  c: Character,
) {
  const pi = input.seat;
  // botKnownFeatures — an UNDISCOVERED lair is not on this realm's map. A player must Explore or
  // Search to find one; bots were reading every hoard in their territory the moment the world was
  // generated.
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, P, i);
    // its own land, from its view (B-17bo); its land or sea as its map shows it (B-17cg)
    if (!N || botMapAsKnown(input, pi)[N.id]?.terrain === 'sea' || !whetherTheProvinceIsItsOwnAsItsViewShows(input, N))
      continue;
    if (
      botKnownFeatures(input, N).some(
        (f) => !f.cleared && !f.ritualSite && !f.barrow && botCanBeatGuardian(c, f.monster, input, pi, f),
      )
    )
      return i;
  }
  return -1;
}
