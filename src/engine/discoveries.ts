import { KC_HUMANOID_RACES, KC_UNIT_CLASS, SAGE_DISCOVERIES_P } from '../content/kingdoms-call-data.ts';
import type { ADiscoverysRow } from '../content/discovery-effects-their-kinds-numbers-and-words.ts';
import { THE_WONDERS, type AWondersSlug } from '../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  DISC_BY_ID,
  theNameOfADiscoveryARealmHolds,
  aRealmsDiscoveriesLetABeastFollowWithoutItsDruid,
  theFactorARealmsDiscoveriesMultiplyExploringBy,
  theGoldADiscoveryAddsToTheRealmsTax,
  theWageARealmsDiscoveriesCeilingsLeaveAHero,
  theWageARealmsDiscoveriesCutsLeaveAHero,
  theWageARealmsDiscoveriesLeaveAUnit,
  whatARealmsDiscoveriesAddToAHerosMaximumHp,
  whatEachOfARealmsDiscoveriesAddsToAHerosMaximumHp,
  whatARealmsDiscoveriesAddToAProvincesTax,
  theUnitsPriceARealmsDiscoveriesLeave,
  whatARealmsDiscoveriesAddToARecruitsChanceOfAHigherGrade,
  theFactorARealmsDiscoveriesStrengthenAUnitBy,
  theMultiplierARealmsDiscoveriesLeaveOnABeatenUnitsDeath,
  whatARealmsDiscoveriesAddToAUnitsPromotion,
  type ARealmAsTheDiscoveriesReadIt,
} from './rules/the-registry-of-discovery-effects.ts';
import {
  DISC_CLS_SETS,
  type AUnitAsTheDiscoveriesReadIt,
} from './rules-on-plain-values/units-a-discoverys-effect-reaches-by-type-class-race-and-quality.ts';
import { aHerosWageAfterTheCutsAndTheCeilings } from './rules-on-plain-values/a-wage-after-each-cut-and-ceiling-a-realms-discoveries-make.ts';
import {
  aCompanyIsABeastADruidHalves,
  thePriceADruidPaysForABeast,
} from './rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { thePriceOfACompanyOfAType } from './rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import {
  isARealmUnderAnEmbargo,
  thePriceOfACompanyUnderAnEmbargo,
  type ARealmAsAnEmbargoReadsIt,
} from './rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-a-beast.ts';
import { theDruidMasteryTierOf } from './titles/perks.ts';
import { isAHeroHeldCaptive } from './rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { gdActiveFor, homeFounderOf } from './grand-design.ts';
import { getNeighborsP } from './world/map-helpers.ts';
import type { TurnContext } from './turn/context.ts';
import type { WhatEachCappedEffectHasPaid } from './rules/the-registry-of-content-effects.ts';
import type { Army, Character, Province } from '../schemas/saved-game-state.ts';

// Its types (plan P1-10b8): a discovery's effect has one shape, TheEffectOfADiscovery (since plan P1-19aa in
// src/content/discovery-effects-their-kinds-numbers-and-words.ts, beside the kinds the registry holds), which the
// registry's runners hand their effects. A value the body guards (`pl &&`, `|| []`, `|| 0`) is typed as wide as the
// guard, so each guard stays (plan P1-10b's Decision 3), though a state the turn hands always holds it. What each capped
// effect has paid so far this collection (WhatEachCappedEffectHasPaid, a Map, one per realm per collection) is the
// registry's type since plan P1-19ag.
/** A province's place and ground, which discProvCoastal reads. */
type AProvinceOnTheMap = Pick<Province, 'row' | 'col' | 'terrain'>;
/** The map as discProvCoastal reads it. */
interface TheMapAsTheDiscoveriesReadIt {
  readonly world?: {
    readonly cols: number;
    readonly rows: number;
    readonly provinces: readonly (AProvinceOnTheMap | null | undefined)[];
  } | null;
}
/** The state as the tax discoveries read it: the map, and the realms' homes (homeFounderOf's). */
type TheStateAsTheTaxDiscoveriesReadIt = TheMapAsTheDiscoveriesReadIt &
  NonNullable<Parameters<typeof homeFounderOf>[0]>;
/** A province as the tax discoveries read it: its garrison guarded. */
type AProvinceAsTheTaxDiscoveriesReadIt = AProvinceOnTheMap &
  Pick<Province, 'id' | 'tax' | 'race'> & { readonly garrisonArmies?: readonly unknown[] | null | undefined };

// ── RESOLVE TURN — FULL INLINE ENGINE ────
// This is a self-contained turn resolver embedded directly in the portal. It processes all 5 phases
// for all characters, resolves actions, updates the game state, generates new turn reports, and
// pushes everything to Supabase.

// fields of study a player can never choose or see listed — found only as a side result of
// researching any other field (see case 'research').
export const RESEARCH_HIDDEN_CATS = new Set(['Heroic', 'Special']);
// the odds of an unlooked-for find in a HIDDEN field (Heroic / Special), expressed against the
// character's ordinary Sage discovery chance. Divisor 5 with a 10% ceiling.
export const HIDDEN_DISCOVERY_DIVISOR = 5;
export const HIDDEN_DISCOVERY_CAP_PCT = 10;
// ── RESEARCH CHOICE (2026-09-21, Toby) ── a successful Research order no longer hands over one random
// discovery: it turns up TWO in the chosen field, held on the realm as a pending choice
// (`pl.pendingDiscoveryChoices`: {key, turn, charId, charName, category, options:[id,id]}). In the
// NEXT turn's orders the player keeps one; the other is FORGOTTEN for good (`pl.forgottenDiscoveries`,
// ids) and never comes up again from Research, a Breakthrough or the Grand Library. No choice sent
// (bots, or a player who left it blank) → one is kept at random. Options awaiting a choice are also
// withheld from every other roll, so the same discovery is never offered twice at once.
export function discBlockedIds(pl: ARealmAsTheDiscoveriesReadIt | null | undefined) {
  const s = new Set((pl?.forgottenDiscoveries ?? []).map(String));
  (pl?.pendingDiscoveryChoices ?? []).forEach((p) => {
    (p?.options ?? []).forEach((id) => s.add(String(id)));
  });
  return s;
}
// ── Discovery eligibility & generic effect readers ────
// Race/alignment discoveries carry `race` / `alignment`; a realm can only research, breakthrough,
// Grand-Library or steal (spy) a discovery it is eligible for. Their effects are data-driven
// (`effect.kind`) and found by the discoveries' registry's runners at the hooks (plan P1-19aa to P1-19ag; the readers
// discEffectsOf, discSumOf, discEff, discSum and discParam went with their last callers, P1-19ag). The table of the
// discoveries by id is the registry's, which finds a realm's effects of a kind by it.
export { DISC_BY_ID, theNameOfADiscoveryARealmHolds };
/** Whether a discovery may be offered to any realm: its row is in the table and isn't retired (R-140). The pools
 *  (through discEligible), a pair's settling, its view and the bots' pick ask it. */
export function discMayBeOffered(d: Pick<ADiscoverysRow, 'retired'> | null | undefined): boolean {
  return !!d && !d.retired;
}
export function discEligible(
  d: Pick<ADiscoverysRow, 'race' | 'alignment' | 'retired'> | null | undefined,
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
) {
  if (!d || !discMayBeOffered(d)) return false;
  if (d.race && pl?.race !== d.race) return false;
  if (d.alignment && pl?.alignment !== d.alignment) return false;
  return true;
}
// (A discovery may carry a second, smaller effect, `effect2` (2026-09-21 rebalance): the registry finds either slot.)
// sd14 Taxation Records: +pct% of province income (integer maths, rounded down), capped. (The discoveries' registry's
// since plan P1-19ag: "turnEnd: a realm's discoveries add to the realm's tax", the first discovery of the content with
// the effect; whether a realm holds one is its other runner, which the callers ask first.)
export function taxRecordsGold(income: number | null | undefined, capG: number | null | undefined) {
  return theGoldADiscoveryAddsToTheRealmsTax({ theIncome: income, theCeiling: capG });
}
// ── TAX-BONUS CEILING (Toby 2026-09-24) ─────────────────────────────────────────────────────
// No single source of extra TAX INCOME may pay more than 5% of the realm's BASE tax income — the
// bare sum of its provinces' tax, before consecration, Bless, enslavement, earthquakes, discoveries
// or anything else. It binds each province-tax discovery, Taxation Records, and the magic items
// that pay tax gold (their combined total). Always at least 1g, so a small realm still gains.
export const TAX_BONUS_CAP_PCT = 0.05;
export function realmBaseTax(
  gs:
    | {
        readonly world?: {
          readonly provinces?: readonly (Pick<Province, 'owner' | 'tax'> | null | undefined)[] | null;
        } | null;
      }
    | null
    | undefined,
  pi: number,
): number {
  const provs = gs?.world?.provinces ?? [];
  return provs.reduce((s, pv) => s + (pv?.owner === pi ? pv.tax || 0 : 0), 0);
}
export function taxBonusCap(baseTax: number | null | undefined) {
  return Math.max(1, Math.floor((Number(baseTax) || 0) * TAX_BONUS_CAP_PCT));
}
// Magic items that pay tax gold (`taxBonus` flat, `taxPerProv` per province) share ONE ceiling:
// the flat bonuses are paid first, the per-province gold fills whatever is left.
export function capItemTaxGold(
  taxBonus: number | null | undefined,
  perProvBonus: number | null | undefined,
  capG: number,
) {
  const flat = Math.min(Number(taxBonus) || 0, capG);
  const perProv = Math.min(Number(perProvBonus) || 0, Math.max(0, capG - flat));
  return {
    taxBonus: flat,
    perProvBonus: perProv,
    cut: (Number(taxBonus) || 0) + (Number(perProvBonus) || 0) - (flat + perProv),
  };
}
// Module-level coastal test for the discovery helpers (provIsCoastal itself lives inside runTurn's
// scope, so the report builder cannot call it). Same rule: a land province with a sea neighbour.
export function discProvCoastal(
  gs: TheMapAsTheDiscoveriesReadIt | null | undefined,
  pv: AProvinceOnTheMap | null | undefined,
) {
  if (!gs?.world || !pv || pv.terrain === 'sea') return false;
  return getNeighborsP(pv, gs.world.cols, gs.world.rows, gs.world.provinces).some((n) => n.terrain === 'sea');
}
// Per-province `tax` discovery gold. `acc` (a Map, one per realm per collection) tracks what each
// capped effect (`max`) has already paid this turn, so a capped discovery never pays more than its
// ceiling however large the realm grows. Shared by the collector and the report forecast.
// Every province-tax discovery is capped: at `capG` (5% of the realm's base tax income) and, if its row still carries a
// fixed `max`, at that too. Its filters: minTax / maxTax (the province's own tax), terrains, race (the province's
// folk), ownRace / foreign (folk of / not of the king's race), coastal, garrisoned, home (the realm's founding capital).
// (The discoveries' registry's since plan P1-19ag: "turnEnd: a realm's discoveries add to a province's tax", its coast
// and home asked only by an effect that needs them.)
export function discTaxAdd(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  pv: AProvinceAsTheTaxDiscoveriesReadIt,
  gs: TheStateAsTheTaxDiscoveriesReadIt | null | undefined,
  pi: number | null | undefined,
  acc: WhatEachCappedEffectHasPaid,
  capG: number | null | undefined,
) {
  return whatARealmsDiscoveriesAddToAProvincesTax(
    pl,
    {
      theTax: pv.tax || 0,
      theGround: pv.terrain,
      theFolk: pv.race,
      theRealmsRace: pl?.race,
      isItGarrisoned: (pv.garrisonArmies ?? []).length > 0,
      isItCoastal: () => discProvCoastal(gs, pv),
      isItTheRealmsHome: () => homeFounderOf(gs, pv.id) === pi,
    },
    acc,
    capG,
  );
}
// `upkeep` discoveries: the wage of one army after every matching cut (minimum 1g per unit). The
// per-turn ceiling on what a single upkeep discovery may save is now the SAME 5%-of-base-income cap
// the tax discoveries use (2026-09-26, Toby): `capG` replaces whatever fixed `max` the row carried,
// so Goblin Warrens' old flat 1g becomes 5% of the realm's base tax income and grows with the realm.
// `acc` tracks what each capped effect has already saved this turn.
// It hands back the wage `w` it is given when there is no realm, no unit or a skeleton.
export function discUpkeepWage(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  a: AUnitAsTheDiscoveriesReadIt | null | undefined,
  w: number,
  acc: WhatEachCappedEffectHasPaid,
  capG: number | null | undefined,
): number {
  if (!pl || !a || a._isSkeletal) return w;
  // (the discoveries' registry's since plan P1-19ag: "turnEnd: a realm's discoveries cut a unit's wage", each in turn)
  return theWageARealmsDiscoveriesLeaveAUnit(pl, { theUnit: a }, w, acc, capG);
}
// Hero wage after discoveries: `heroWage` cuts (optionally only for heroes of given alignments) then
// the `heroWageCap` ceiling. Minimum 1g. Both are capped per turn at `capG` (5% of base income).
export function discHeroWage(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  h: Pick<Character, 'alignment'>,
  raw: number,
  acc: WhatEachCappedEffectHasPaid,
  capG: number | null | undefined,
) {
  // (the discoveries' registry's since plan P1-19ag: "turnEnd: a realm's discoveries cut a hero's wage", then "… cap a
  // hero's wage", each in turn)
  return aHerosWageAfterTheCutsAndTheCeilings(
    (w) => theWageARealmsDiscoveriesCutsLeaveAHero(pl, { theHerosAlignment: h.alignment }, w, acc, capG),
    (w) => theWageARealmsDiscoveriesCeilingsLeaveAHero(pl, w, acc, capG),
    raw,
  );
}
/** R-232: the wage a turn a hero draws in his realm's service once its hero-wage discoveries cut it, as Early Winter
 *  charges it: the realm's heroes (its king and a captive aside) each in turn on one account, under the realm's cap;
 *  a hero not among them (none in its service yet): after them, on what is left. */
export function theWageAHeroDrawsATurnInHisRealmsService(
  G: {
    readonly players: readonly (ARealmAsTheDiscoveriesReadIt | null | undefined)[];
    readonly characters: readonly (Character | null | undefined)[];
    readonly world?: {
      readonly provinces?: readonly (Pick<Province, 'owner' | 'tax'> | null | undefined)[] | null;
    } | null;
  },
  pi: number,
  h: Pick<Character, 'alignment' | 'pay'>,
): number {
  const p = G.players[pi];
  const cap = taxBonusCap(realmBaseTax(G, pi));
  const acc: WhatEachCappedEffectHasPaid = new Map();
  let his: number | null = null;
  for (const c of G.characters) {
    if (!c || !c.alive || c.player !== pi || c.isKing || isAHeroHeldCaptive(c)) continue;
    const w = discHeroWage(p, c, c.pay || 0, acc, cap);
    if (c === h) his = w;
  }
  return his ?? discHeroWage(p, h, h.pay || 0, acc, cap);
}
// `maxHp` discoveries for one character (filters: king, heroOnly, skill — at least one trained level).
export function discMaxHpFor(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  ch:
    | {
        readonly isKing?: boolean | null;
        readonly skills?: Readonly<Partial<Record<string, number>>> | null;
      }
    | null
    | undefined,
) {
  if (!pl || !ch) return 0;
  // (the discoveries' registry's since plan P1-19ag: "aHerosStanding: a realm's discoveries add to maximum HP")
  return whatARealmsDiscoveriesAddToAHerosMaximumHp(pl, {
    isHeTheKing: !!ch.isKing,
    theLevelsOfHisSkills: ch.skills ?? {},
  });
}
// The same, discovery by discovery (R-249: the line telling a maximum HP changing names the discovery): each held
// discovery that adds to this character's maximum, its id and name, and the hit points it adds.
export function discMaxHpPartsFor(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  ch: Parameters<typeof discMaxHpFor>[1],
): { id: string; name: string; hp: number }[] {
  if (!pl || !ch) return [];
  return whatEachOfARealmsDiscoveriesAddsToAHerosMaximumHp(pl, {
    isHeTheKing: !!ch.isKing,
    theLevelsOfHisSkills: ch.skills ?? {},
  }).map(({ theDiscovery, theHp }) => {
    const id = theDiscovery ?? '';
    return { id, name: DISC_BY_ID[id]?.name ?? id, hp: theHp };
  });
}
// Chance (0..1) that a newly raised unit of this type starts one tier higher (`recruitQ`).
export function discRecruitQChance(pl: ARealmAsTheDiscoveriesReadIt | null | undefined, armyType: string) {
  // (the discoveries' registry's since plan P1-19ae: "orderOutcome: a realm's discoveries raise a recruit's quality")
  return Math.min(1, whatARealmsDiscoveriesAddToARecruitsChanceOfAHigherGrade(pl, { theUnitsType: armyType }));
}
// Per-terrain explore multiplier from `explore` discoveries (shipped in the report so the player
// portal's preview no longer parses description text).
export function discExploreMult(pl: ARealmAsTheDiscoveriesReadIt | null | undefined, terrain: string) {
  // (the discoveries' registry's since plan P1-19ad: "orderOutcome: a realm's discoveries add to exploring", the rule
  // the Explore order reads)
  return theFactorARealmsDiscoveriesMultiplyExploringBy(pl, { theGround: terrain });
}
// Garrison units always muster into the province garrison when recruited (2026-09-23c, Toby).
export function isGarrisonUnitType(t: string) {
  return DISC_CLS_SETS.garrison.has(t);
}
// Realm-level recruit cost of one unit: sd16 Shipbuilding (fleets half, rounded up) then the race /
// alignment `recruitCost` discoveries (delta, then factor; minimum 1g). Per-character reductions
// (Druid L6 half-price beasts) are applied by the engine on top. Used by the engine AND the report
// builders so the player portal's recruit preview shows the realm's real price.
export const _FLEET_TYPES_DISC = new Set(KC_UNIT_CLASS.carrier);
export function realmRecruitCost(
  pl: ARealmAsTheDiscoveriesReadIt | null | undefined,
  armyType: string,
  baseCost: number | null | undefined,
) {
  // sd16 Shipbuilding is now an ordinary `recruitCost` factor effect (cls fleet); each effect in turn (the discoveries'
  // registry's since plan P1-19ae: "orderOutcome: a realm's discoveries cut a unit's price")
  const c = theUnitsPriceARealmsDiscoveriesLeave(pl, { theUnitsType: armyType }, Number(baseCost) || 2);
  return Math.max(1, c);
}
/** The price the Recruit Armies order charges for one company of a type: the type's price, cut by the realm's
 *  discoveries (realmRecruitCost), then halved (rounded down) for a beast when the hero who gives the order holds
 *  Druid 6 as a mastery reads it (a Druidic realm's creed level counts: R-356), then doubled for a Creature or a
 *  Monster while an Embargo holds the realm in `theTurn` (B-09k item 9, R-392). The order charges it, and the bots plan
 *  their recruits with it. */
export function thePriceTheRecruitOrderChargesForACompany(
  theRealm: (ARealmAsTheDiscoveriesReadIt & ARealmAsAnEmbargoReadsIt) | null | undefined,
  theRecruiter: Parameters<typeof theDruidMasteryTierOf>[0],
  theType: string,
  theTurn: number,
): number {
  const thePrice = realmRecruitCost(theRealm, theType, thePriceOfACompanyOfAType(theType));
  const thePriceAfterTheDruid =
    theDruidMasteryTierOf(theRecruiter, theRealm?.alignment) > 0 && aCompanyIsABeastADruidHalves(theType)
      ? thePriceADruidPaysForABeast(thePrice)
      : thePrice;
  // an Embargo on the realm this turn (B-09k item 9): a Creature's or a Monster's price doubled, last; not its wage
  return isARealmUnderAnEmbargo(theRealm, theTurn)
    ? thePriceOfACompanyUnderAnEmbargo(thePriceAfterTheDruid, theType)
    : thePriceAfterTheDruid;
}

// Spells available in encounters as CA tactic (subset of above)

// opts.auto — called by the auto-turn watcher: no confirm dialog, status goes to the watcher banner
// opts.game — the game row to run (defaults to currentGame); the watcher may run a game the GM
// isn't viewing
// ── PENDING SYNTHETIC ENCOUNTER PLANS (2026-09-21) ────
// A pre-order card for a hero a realm only INTENDS to take into service (hired_/resurrect_/charm_)
// carries an encounter plan as well as orders. The plan used to be written onto the real character
// at ingestion, so a player who lost the race — or never landed the cast at all — still set that
// hero's combat stance, and an encounter plan PERSISTS from turn to turn. Plans on synthetic cards
// are now held here and applied only inside the branch where the hero actually enters service.
export function applyPendingSynthPlan(
  G: { readonly _pendingSynthPlans?: unknown } | null | undefined,
  hero: { readonly id?: unknown; encounterPlan?: unknown } | null | undefined,
  pi: number | null | undefined,
) {
  // the plans held (the turn's own: made at the merge, thrown away at the turn's end), each as the merge kept it
  const isAListOfHeldPlans = (
    l: unknown,
  ): l is readonly ({ readonly heroId?: unknown; readonly player?: unknown; readonly plan?: unknown } | null)[] =>
    Array.isArray(l);
  if (!G || !hero || !isAListOfHeldPlans(G._pendingSynthPlans)) return false;
  const p = G._pendingSynthPlans.find((x) => x && x.heroId === hero.id && x.player === pi && x.plan);
  if (!p) return false;
  hero.encounterPlan = p.plan;
  return true;
}

// ── LIFTED OUT OF resolveTurn (plan P1-08a) ── the discovery helpers, and _isHumanoidRace (the Plague's victims). Each
// takes the turn's context first (src/engine/turn/context.ts), but _isHumanoidRace, which reads none
// (discFanaticApplies, and discoveryArmyBonus's body, are the discoveries' registry's since plan P1-19aa; discDuelVs's
// rule, since P1-19ac).
// ── DISCOVERY EFFECT HELPERS ────
// (hasDisc, which asked whether a realm held a discovery by its id, went with its last caller in plan P1-19ah: every
// discovery's effect is found by its kind, through the discoveries' registry.)
export function gdActive(turnContext: Pick<TurnContext, 'G'>, playerIdx: number, align: string | null | undefined) {
  const { G } = turnContext;
  return gdActiveFor(G, playerIdx, align);
}
/** Whether a Wonder serves a realm (P1-19bb3), asked by the Wonder's row (its slug in THE_WONDERS): the realm is of the
 *  row's alignment, has raised its Grand Design, and still holds the Wonder's province (gdActive's rule, by that
 *  alignment). */
export function theWonderServesTheRealm(
  turnContext: Pick<TurnContext, 'G'>,
  playerIdx: number,
  theWonder: AWondersSlug,
) {
  return gdActive(turnContext, playerIdx, THE_WONDERS[theWonder].alignment);
}
// sd40 Dragon Taming: true when this commander's realm leads this winged beast without Druid
// penalty.
export function dragonTamed(
  turnContext: Pick<TurnContext, 'G'>,
  heroChar: Pick<Character, 'player'> | null | undefined,
  army: Pick<Army, 'type'> | null | undefined,
) {
  // (the discoveries' registry's since plan P1-19aa: "strength: a realm's discoveries let a beast follow without its
  // Druid")
  const { G } = turnContext;
  return !!(
    heroChar?.player != null &&
    army &&
    aRealmsDiscoveriesLetABeastFollowWithoutItsDruid(G.players[heroChar.player], { theUnitsType: army.type })
  );
}
// Multiplier on ONE army's strength from `unitStr` discoveries (race / types / cls / terrain /
// side).
export function discUnitMult(
  turnContext: Pick<TurnContext, 'G'>,
  pi: number | null | undefined,
  army: AUnitAsTheDiscoveriesReadIt | null | undefined,
  terrain: string | null | undefined,
  ctx: { readonly isAttacker?: boolean | null } | null | undefined,
  heroChar: Pick<Character, 'isKing'> | null | undefined,
) {
  if (pi == null || !army) return 1;
  // the discoveries' registry's since plan P1-19aa: "strength: a realm's discoveries strengthen a unit", the product
  // capped at the kind's ceiling (Toby 2026-09-21)
  const { G } = turnContext;
  return theFactorARealmsDiscoveriesStrengthenAUnitBy(G.players[pi], {
    theUnit: army,
    theGround: terrain,
    isItsSideTheAttacker: ctx?.isAttacker,
    isItLedByTheKing: !!heroChar?.isKing,
    hasItACommander: !!heroChar,
  });
}
// Per-unit promotion bonus from `promo` discoveries (unit filters).
export function discPromo(
  turnContext: Pick<TurnContext, 'G'>,
  pi: number | null | undefined,
  army: AUnitAsTheDiscoveriesReadIt | null | undefined,
) {
  if (pi == null || !army) return 0;
  // (the discoveries' registry's since plan P1-19ab: "fate: a realm's discoveries promote a unit")
  const { G } = turnContext;
  return whatARealmsDiscoveriesAddToAUnitsPromotion(G.players[pi], { theUnit: army });
}
// 1 - (summed death-chance reduction) for one army.
export function discDeathMult(
  turnContext: Pick<TurnContext, 'G'>,
  pi: number | null | undefined,
  army: AUnitAsTheDiscoveriesReadIt | null | undefined,
  side: string | null | undefined,
) {
  if (pi == null || !army) return 1;
  // (the discoveries' registry's since plan P1-19ab: "fate: a realm's discoveries spare a beaten unit", never below the
  // kind's floor, a quarter)
  const { G } = turnContext;
  return theMultiplierARealmsDiscoveriesLeaveOnABeatenUnitsDeath(G.players[pi], { theUnit: army, theSide: side });
}
/** What a side's realm's discoveries do to its own companies' fates after a battle, read alike in both battles (R-160):
 *  the factor left on a company's chance of death (discDeathMult: Steel Armour's kind) and the factor on its chance of
 *  promotion, won or beaten (1 + discPromo: Military Discipline's kind). They speak of the realm's own companies only:
 *  each battle asks them for each side of a realm. The battle against a province's defenders asks them for the
 *  attacker alone: its guards hold none, and a realm's garrison with no hero doesn't read its realm's there yet (R-164,
 *  not built). */
export function theFactorsASidesRealmsDiscoveriesPutOnItsOwnCompaniesFates(
  turnContext: Pick<TurnContext, 'G'>,
  theSidesRealm: number | null | undefined,
  theSide: 'atk' | 'def',
) {
  return {
    onItsChanceOfDeath: (a: AUnitAsTheDiscoveriesReadIt) => discDeathMult(turnContext, theSidesRealm, a, theSide),
    onItsChanceOfPromotion: (a: AUnitAsTheDiscoveriesReadIt) => 1 + discPromo(turnContext, theSidesRealm, a),
  };
}
// Only discoveries the realm is eligible for (race / alignment) can be researched, found or
// stolen.
export function discAvailableFor(turnContext: Pick<TurnContext, 'G'>, pi: number, known: ReadonlySet<string>) {
  const { G } = turnContext;
  const pl = G.players[pi];
  const _blk = discBlockedIds(pl);
  return SAGE_DISCOVERIES_P.filter((d) => !known.has(d.id) && !_blk.has(d.id) && discEligible(d, pl));
} // forgotten + awaiting-choice ids excluded (research choice)

// The four humanoid races, content's (B-06ag), as the Plague asks of a company's race.
const theHumanoidRaces: ReadonlySet<string | null | undefined> = new Set(KC_HUMANOID_RACES);
export function _isHumanoidRace(r: string | null | undefined) {
  return theHumanoidRaces.has(r);
}
