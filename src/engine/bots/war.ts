import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { alignDistP } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { doesAnAlignmentDeclareWarWithoutWarning } from '../rules-on-plain-values/the-creeds-that-war-without-warning-break-an-alliance-into-war-and-conquer-by-a-doctrine.ts';
import {
  BOT_AERIAL_TYPES,
  BOT_CARRIER_TYPES,
  BOT_SEA_ALL,
  botAlignOf,
  botBattleForce,
  botBelief,
  botBelievedOwner,
  botForceStrength,
  botKnownFeatures,
  botKnows,
  botMarginFor,
  botNeighbourProv,
  botRelationRaw,
  botSees,
  botSeesChar,
  botStallTurns,
  botTargetDefence,
  botTuning,
  botVisibleCharsIn,
  botMapAsKnown,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheCapitalOfAsItsMapShows,
  botTheHolderAsItsMapShows,
  botTheWealthItKnowsOf,
} from './intel.ts';
import { botCanBeatGuardian, botFillOrders, botPathLenAny } from './spellcraft.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { botDefenceNeed, botEnemyIntel, botIsValuable } from './strategy.ts';
import {
  theViewAComputerRealmPlansFrom,
  whetherTheRealmHoldsTheProvinceAsItsViewShows as itHolds,
} from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, BotIntelHero, Character, GameState, Province } from '../../schemas/saved-game-state.ts';

// Its types (plan P1-10b44): each parameter typed as wide as the body's guards, so each guard stays.
/** A battle between two realms as the war's news holds it: its province is none where the battle's merit is counted
 *  with no province. */
interface ABattlesNews {
  readonly t: number;
  readonly p: number | null;
  readonly a: number;
  readonly d: number;
  readonly w: number;
  readonly al: number;
  readonly dl: number;
}
/** The world, where the war's news is read and written (a battle's province may be none). */
function theNewsHolder(G: GameState): { _battleNews?: (ABattlesNews | null | undefined)[] | undefined } {
  return G;
}
/** The world's characters, where the code tests the list for a gap. */
function theCharactersOf(G: GameState): readonly (Character | null | undefined)[] {
  return asItsGuardReadsIt(G.characters) ?? [];
}
/** The world's provinces, where the code tests the list for a gap. */
function theProvincesOf(G: GameState): readonly (Province | null | undefined)[] {
  return asItsGuardReadsIt(G.world.provinces) ?? [];
}
/** Realm `pi`'s own heroes alive, from its view where the turn kept the world aside (B-17bl), in the world's order. */
function itsOwnHeroesAlive(G: GameState, pi: number): readonly Character[] {
  const view = theViewAComputerRealmPlansFrom(G, pi);
  if (view) return view.ownHeroes.filter((c) => c.alive);
  return theCharactersOf(G).filter((c): c is Character => c != null && c.alive && c.player === pi);
}
/** The realms, where the code tests the list for a gap. */
function theRealmsOf(G: GameState): readonly (GameState['players'][number] | null | undefined)[] {
  return asItsGuardReadsIt(G.players) ?? [];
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
/** The turn's orders, read where the code read `G.turnOrders` (the assaults write them through this type). */
function theTurnsOrders(G: GameState): Partial<Record<string, readonly (PhaseOrder | null | undefined)[]>> {
  return G.turnOrders;
}
/** The province an assault's target names, which the code has just found next to a hero: for none, the TypeError its
 *  read would throw. */
function theTargetedProvince(G: GameState, id: number): Province {
  const X = G.world.provinces[id];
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
// Battles between two realms, kept a few turns so bots can read recent fortunes (GM creditBattle).
/** The world keeps the news of a battle between two realms this many turns: the rule (#956), which the bots read, not a
 *  weight of theirs. */
export const THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS = 4;
export function noteRealmBattle(
  G: GameState,
  provId: number | null,
  atk: number,
  def: number,
  won: boolean,
  atkLost: number | undefined,
  defLost: number | undefined,
) {
  const t = G.turn || 0;
  const H = theNewsHolder(G);
  const kept = (H._battleNews ?? []).filter(
    (x) => x && t - x.t <= THE_TURNS_THE_WORLD_KEEPS_THE_NEWS_OF_A_BATTLE_BETWEEN_TWO_REALMS,
  );
  H._battleNews = kept;
  kept.push({ t, p: provId, a: atk, d: def, w: won ? 1 : 0, al: Number(atkLost) || 0, dl: Number(defLost) || 0 });
}
// News of a battle reaches realm pi only if it fought in it, attacking or defending (B-17cc, R-043). Its report tells
// a battle's lines to those who fought it; a realm that only watched one reads it through a line alone (a spy's
// lingering sight, its Clairvoyance), and R-043 counts what a line alone showed as unseen. Whether the realm sees the
// field now says nothing of what it read then: an ally's battle, or one between two rivals beside its land, is not its
// news. The bots' own battle notes (B-17bk) keep a battle it fought for the turns the world keeps the news.
export function botHeardBattle(pi: number, x: ABattlesNews) {
  return x.a === pi || x.d === pi;
}
export function botOwnPower(G: GameState, pi: number) {
  let field = 0,
    gar = 0,
    heroes = 0,
    inc = 0;
  itsOwnHeroesAlive(G, pi).forEach((c) => {
    heroes++;
    if ((asItsGuardReadsIt(c.armies) ?? []).length) field += botBattleForce(G, c, null, 'plain', { viewerPi: pi });
  });
  theProvincesOf(G).forEach((p) => {
    if (!itHolds(G, pi, p)) return;
    inc += p.tax || 0;
    gar += botForceStrength(p.garrisonArmies);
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
export function botRivalPower(G: GameState, pi: number, j: number) {
  const I = botEnemyIntel(G, pi),
    turn = G.turn || 0,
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
  theCharactersOf(G).forEach((e) => {
    if (!(e?.alive && e.player === j) || seen.has(String(e.id)) || !botSeesChar(G, pi, e)) return;
    seen.add(String(e.id));
    const itsCompanies = theCompaniesOfAHostAsTheRealmSeesThem(G, pi, e);
    if (itsCompanies.length) field += botBattleForce(G, e, itsCompanies, 'plain', { viewerPi: pi });
  });
  let inc = 0,
    land = 0;
  theProvincesOf(G).forEach((p) => {
    if (!p || !botKnows(G, pi, p.id)) return;
    const b = botBelief(G, pi, p);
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
  G: GameState,
  pi: number,
  j: number,
): { since?: number | undefined; peaceAt?: number | undefined } {
  const p = theRealmsOf(G)[pi];
  if (!p) return {};
  const books = p._botWar ?? {};
  p._botWar = books;
  const b = books[j] ?? {};
  books[j] = b;
  if (botRelationRaw(G, pi, j) === THE_STATES_TWO_REALMS_STAND_IN.atWar) {
    b.since ??= G.turn || 0;
  } else if (b.since != null) {
    b.peaceAt = G.turn || 0;
    delete b.since;
  }
  return b;
}
// Is there a province of j's on our border that one of our hosts could take?
export function botWarPrize(G: GameState, pi: number, j: number) {
  const hosts = itsOwnHeroesAlive(G, pi).filter((c) => (asItsGuardReadsIt(c.armies) ?? []).length);
  if (!hosts.length) return false;
  const T = botTuning(G, pi);
  const margin = Math.min(
    T.kingAttackMargin || theBarAndPrize.theMarginUsedWhenARealmsAttackMarginIsNotSet,
    T.heroAttackMargin || theBarAndPrize.theMarginUsedWhenARealmsAttackMarginIsNotSet,
  );
  // each province's land and holder as the realm's own map gives them (R-043)
  const theMap = botMapAsKnown(G, pi);
  return theProvincesOf(G).some((X) => {
    if (!X || !botKnows(G, pi, X.id) || botBelievedOwner(G, pi, X) !== j) return false;
    const theLand = theMap[X.id]?.terrain;
    if (theLand == null || theLand === 'sea') return false;
    // on our border — or, with a long enough prize reach, one province beyond it
    let border = false;
    for (let i = 0; i < 6 && !border; i++) {
      const N = botNeighbourProv(G, X, i);
      if (!N) continue;
      const itsLand = theMap[N.id]?.terrain;
      if (itsLand == null || itsLand === 'sea') continue;
      if (itHolds(G, pi, N)) {
        border = true;
        break;
      }
      if (BOT_WAR.prizeHops >= theBarAndPrize.theLeastPrizeHopsFromWhichAProvinceTwoAwayFromTheBorderCounts)
        for (let k = 0; k < 6; k++) {
          const M = botNeighbourProv(G, N, k);
          if (itHolds(G, pi, M) && theMap[M.id]?.terrain !== 'sea') {
            border = true;
            break;
          }
        }
    }
    if (!border) return false;
    const def = botTargetDefence(G, pi, X);
    return hosts.some((c) => botBattleForce(G, c, null, theLand, { viewerPi: pi }) >= def * margin);
  });
}
// Free neutral land still on our border (and we are not stalled against it)?
export function botStillExpanding(G: GameState, pi: number) {
  if (botStallTurns(G, pi) >= BOT_WAR.stallFree) return false;
  return theProvincesOf(G).some((P) => {
    if (!itHolds(G, pi, P) || P.terrain === 'sea') return false;
    for (let i = 0; i < 6; i++) {
      const N = botNeighbourProv(G, P, i);
      if (!N || N.terrain === 'sea' || !botKnows(G, pi, N.id)) continue;
      if (botBelievedOwner(G, pi, N) === null) return true;
    }
    return false;
  });
}
export function botWarAssess(
  G: GameState,
  pi: number,
  j: number,
  opts: { readonly offeredPeace?: boolean | undefined } | null | undefined,
) {
  opts = opts ?? {};
  const turn = G.turn || 0,
    pls = theRealmsOf(G);
  const book = botWarBook(G, pi, j),
    rel = botRelationRaw(G, pi, j);
  // 1 + 6: the two sides
  const theirs = botRivalPower(G, pi, j);
  let mine = botOwnPower(G, pi),
    losingElsewhere = false;
  // a third realm's concession as its Diplomacy card shows it (B-17bv, R-043): one ordered this turn is in force on the
  // world before the bots' diplomacy, on its card only once the turn ends
  const view = theViewAComputerRealmPlansFrom(G, pi);
  for (const [k, q] of pls.entries()) {
    if (!q || k === pi || k === j || (view ? view.realms[k]?.conceded : q.conceded) || q._eliminated) continue;
    // R-043 (B-17k2): only the bot's own relations count; the rival's alliances and wars with other realms are not
    // on its realm's Diplomacy card, so the rival is weighed by his own strength
    const rpk = botRelationRaw(G, pi, k);
    if (rpk === THE_STATES_TWO_REALMS_STAND_IN.allied) mine += BOT_WAR.allyWeight * botRivalPower(G, pi, k);
    if (rpk === THE_STATES_TWO_REALMS_STAND_IN.atWar) {
      const pk = botRivalPower(G, pi, k);
      mine -= BOT_WAR.burden * pk;
      if (botOwnPower(G, pi) < pk * BOT_WAR.losingRatio) losingElsewhere = true;
    }
  }
  const ratio = Math.max(0, mine) / Math.max(1, theirs);
  // 3: opportunities
  const opp: string[] = [];
  const news = (theNewsHolder(G)._battleNews ?? []).filter(
    (x): x is ABattlesNews =>
      !!x &&
      turn - x.t <= theBarAndPrize.theMostTurnsAgoABattleLostByARivalCountsAsAnOpportunity &&
      botHeardBattle(pi, x),
  );
  if (news.some((x) => (x.a === j && !x.w) || (x.d === j && x.w))) opp.push('lost a battle');
  // the rival's capital as the realm's map shows its crown, seen now or as last seen (B-17cb, R-043)
  const home = botTheCapitalOfAsItsMapShows(G, pi, j),
    H = home != null ? G.world.provinces[home] : null;
  if (H && botKnows(G, pi, H.id)) {
    const I = botEnemyIntel(G, pi);
    if (
      Object.entries(theSightingsIn(I.generals)).some(([, r]) => {
        if (!(
          r?.player === j &&
          turn - r.turn <= theBarAndPrize.theMostTurnsAgoAHostOfARivalWasPlacedFarFromHomeForItToCountAsAnOpportunity &&
          r.provId != null &&
          r.provId !== H.id
        ))
          return false;
        const P = G.world.provinces[r.provId];
        if (!P) return false;
        const d = botPathLenAny(G, pi, P, H.id, BOT_WAR.farFromHome);
        return d == null || d >= BOT_WAR.farFromHome;
      })
    )
      opp.push('host far from home');
    if (
      botSees(G, pi, H.id) &&
      H.owner === j &&
      !(asItsGuardReadsIt(H.garrisonArmies) ?? []).length &&
      !botVisibleCharsIn(G, pi, H).some((e) => e.player === j && (asItsGuardReadsIt(e.armies) ?? []).length)
    )
      opp.push('capital unguarded');
  }
  // 5 + 8 + alignment: the bar
  const king = theCharactersOf(G).find((c) => c?.alive && c.isKing && c.player === pi);
  const lean =
    (((pi * theBarAndPrize.theMixOfARealmsPlaceInItsFixedLeanTowardsWar +
      (pls[pi]?.name ?? '').length * theBarAndPrize.theMixOfTheLengthOfARealmsNameInItsFixedLeanTowardsWar) %
      theBarAndPrize.theNumberOfStepsInARealmsFixedLeanTowardsWar) -
      theBarAndPrize.theStepOfARealmsFixedLeanThatLeansNeitherWay) /
    theBarAndPrize.theStepsInOneUnitOfARealmsFixedLeanTowardsWar; // fixed per realm
  // the tempers' table read by any temper's name, as JavaScript read it (a king of none: the key 'undefined')
  const tempers: Readonly<Partial<Record<string, number>>> = BOT_WAR.temper;
  const dist = alignDistP(botAlignOf(G, pi), botAlignOf(G, j));
  const expanding = botStillExpanding(G, pi);
  // the dark creeds' lower bar: a realm whose alignment declares war without warning (its rows, P1-19bb9)
  let thr =
    BOT_WAR.base +
    (tempers[String(king?.temper)] ?? 0) +
    lean -
    (doesAnAlignmentDeclareWarWithoutWarning(botAlignOf(G, pi)) ? BOT_WAR.dark : 0) -
    Math.max(0, dist - theBarAndPrize.theAlignmentDistanceBeyondWhichEachStepTakesOffTheBar) * BOT_WAR.farStep +
    (expanding ? BOT_WAR.expand : 0) -
    Math.min(BOT_WAR.oppCap, opp.length * BOT_WAR.oppStep);
  thr = Math.max(BOT_WAR.floor, thr);
  const prize = botWarPrize(G, pi, j);
  // 7: our record against them lately
  let wins = 0,
    losses = 0;
  (theNewsHolder(G)._battleNews ?? []).forEach((x) => {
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
    if (!cooling && !losingElsewhere && (prize || ratio >= thr * BOT_WAR.noPrizeMult) && ratio >= thr) {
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
export function botPlanAssaults(G: GameState, pi: number, chars: readonly Character[], assigned: Set<number>) {
  const T = botTuning(G, pi);
  const ASSAULT_MARGIN = T.assaultMargin; // combined edge needed (buffers the unify roll)
  const isPinnedOrNeeded = (c: Character, P: Province) => {
    // its own land from its view where the turn kept the world (B-17bo); a garrison's companies stay on the saved game;
    // a seen rival host as the report shows it (B-17bv)
    if (!(itHolds(G, pi, P) && botIsValuable(G, P, pi))) {
      /* not on valuable ground */
    } else {
      // would P fall if c left?
      let remaining = 0;
      (asItsGuardReadsIt(P.characters) ?? []).forEach((id) => {
        if (id === c.id) return;
        const f = theCharactersOf(G).find((x) => x?.id === id);
        if (f?.alive && f.player === pi) remaining += botForceStrength(f.armies);
      });
      (asItsGuardReadsIt(P.garrisonArmies) ?? []).forEach((a) => {
        remaining += unitBaseStrength(a);
      });
      let maxAdj = 0;
      // the host next door counts only if the realm can see it standing there.
      for (let i = 0; i < 6; i++) {
        const N = botNeighbourProv(G, P, i);
        if (!N) continue;
        let s = 0;
        botVisibleCharsIn(G, pi, N).forEach((e) => {
          if (
            e.player != null &&
            e.player !== pi &&
            botRelationRaw(G, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
          )
            s += botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(G, pi, e));
        });
        if (s > maxAdj) maxAdj = s;
      }
      if (maxAdj >= remaining) return true; // pinned to hold this province
    }
    // needed to reinforce a threatened valuable neighbour?
    for (let i = 0; i < 6; i++) {
      const N = botNeighbourProv(G, P, i);
      if (itHolds(G, pi, N) && botIsValuable(G, N, pi) && botDefenceNeed(G, N, pi) > 0) return true;
    }
    return false;
  };
  // enemy province id → [{c, dirIdx}] of our FREE characters adjacent to it
  const byTarget: Record<number, { c: Character; dirIdx: number }[]> = {};
  chars.forEach((c) => {
    if (assigned.has(c.id)) return;
    const P = G.world.provinces[c.location];
    if (!P) return;
    if (isPinnedOrNeeded(c, P)) return; // defence first
    for (let i = 0; i < 6; i++) {
      const N = botNeighbourProv(G, P, i);
      if (!N || N.terrain === 'sea') continue;
      // the neighbour's holder as the realm's map shows it: seen now, else as last seen (B-17cb, R-043)
      const holder = botTheHolderAsItsMapShows(G, pi, N);
      if (holder == null || holder === pi) continue;
      if (botRelationRaw(G, pi, holder) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
      const here = byTarget[N.id] ?? [];
      byTarget[N.id] = here;
      here.push({ c, dirIdx: i });
    }
  });
  // Rank candidate targets (richest / weakest first) and commit greedily.
  const cands = Object.entries(byTarget)
    .map(([tid, list]) => {
      const X = theTargetedProvince(G, +tid),
        def = botTargetDefence(G, pi, X);
      return {
        X,
        list,
        def,
        // its wealth as the realm's picture of it holds it, seen now or as last seen (B-17cb)
        score:
          botTheWealthItKnowsOf(G, pi, X) * theAssaults.theWorthOfAPointOfTaxInRankingATargetForACombinedAssault - def,
      };
    })
    .filter((o) => o.list.length >= theAssaults.theFewestCharactersWhoCombineOnOneAssault)
    .sort((a, b) => b.score - a.score);
  cands.forEach(({ X, list, def }) => {
    const free = list.filter(({ c }) => !assigned.has(c.id));
    if (free.length < theAssaults.theFewestCharactersWhoCombineOnOneAssault) return;
    const soloWinner = free.some(
      ({ c }) => botBattleForce(G, c, null, X.terrain, undefined) >= def * botMarginFor(G, pi, c, T),
    );
    if (soloWinner) return; // a single character can take it — let the solo pass do it
    const combined = free.reduce((s, { c }) => s + botBattleForce(G, c, null, X.terrain, undefined), 0);
    if (combined < def * ASSAULT_MARGIN) return; // not worth throwing armies at
    free.forEach(({ c }) => {
      theTurnsOrders(G)[c.id] = botFillOrders(
        G,
        pi,
        c,
        [],
        [{ action: 'move', target: String(X.id), extra: '', desc: 'Assault' }],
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
export const BOT_LIGHT_ARMIES = new Set(KC_UNIT_CLASS.lightFoot); // the light foot (seaLiftShortfall reads it, until KD-580)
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
export function botLairDir(G: GameState, P: Province, c: Character, pi: number) {
  // botKnownFeatures — an UNDISCOVERED lair is not on this realm's map. A player must Explore or
  // Search to find one; bots were reading every hoard in their territory the moment the world was
  // generated.
  for (let i = 0; i < 6; i++) {
    const N = botNeighbourProv(G, P, i);
    if (!N || N.terrain === 'sea' || !itHolds(G, pi, N)) continue; // its own land, from its view (B-17bo)
    if (
      botKnownFeatures(G, pi, N).some((f) => !f.cleared && !f.ritualSite && botCanBeatGuardian(c, f.monster, G, pi, f))
    )
      return i;
  }
  return -1;
}
