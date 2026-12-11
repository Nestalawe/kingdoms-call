import { THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS } from '../../content/kingdoms-call-data.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import {
  relKeyOf,
  theStateThePairsEntryHolds,
} from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { theCompanionsOfAHero } from '../rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import type { AHeroAsACompanionIsSought } from '../rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { aNeutralRealmsHostStandsInTheWay } from '../rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
import {
  doesAHostJoinTheDefenceOfItsAllyBetweenTheseAlignments,
  doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand,
} from '../rules-on-plain-values/a-good-realm-and-its-ally-defend-each-others-land.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { kcRng } from '../rng.ts';
import { QUALITY_TIERS } from '../army-tables.ts';
import { consecCaptureXpPct } from '../heroes/fame-and-consecration.ts';
import {
  consecratedIds,
  enslaveAProvinceUntil,
  layConsecratedGround,
  liftConsecratedGround,
} from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { armyUnitName } from '../dice-and-army-names.ts';
import { whatARealmsDiscoveriesAddToAConquestsPlunder } from '../rules/the-registry-of-discovery-effects.ts';
import { theConquestDoctrineOfARealmsAlignment } from '../rules/the-registry-of-alignment-abilities.ts';
import {
  emit,
  recordForTheStatistics,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import type { TurnContext } from '../turn/context.ts';
import type { AUnitThatRoseAsTheLineNamesIt } from './the-facts-relations-and-captures-lines-record.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { Army, Character, Province } from '../../schemas/saved-game-state.ts';

// Its types (plan P1-10b9): each parameter typed as wide as the body's guards (plan P1-10b's Decision 3), so each guard
// stays. Ids are plain numbers (the schema brands them). A unit's type is any string, as the schema holds it
// (armyUnitName takes any; plan P1-10b26).
/** A unit of a conquering column: its battle marks guarded, its quality raised in place. */
type AUnitOfTheColumn = Pick<
  ArmyInABattle,
  'type' | 'quality' | 'unitName' | '_isSkeletal' | '_died' | '_disbanded' | '_phantom'
>;
/** The hero who took a province: his name, and his column guarded. */
interface TheConqueror {
  readonly id: number;
  readonly name: string;
  readonly armies?: readonly (AUnitOfTheColumn | null | undefined)[] | null | undefined;
}
/** A province as a capture reads it (its ground and tax only for the turn's telemetry). */
interface AProvinceTaken {
  readonly id: number;
  readonly name: string;
  owner: number | null;
  readonly terrain?: string | undefined;
  readonly tax?: number | null | undefined;
}
/** A province an Evil hero conquers: its folk and garrison guarded, its marks written. */
type AProvinceConquered = Pick<Province, 'name' | 'terrain' | '_evilConqTurn' | '_enslavedUntil'> & {
  readonly id: number;
  readonly tax?: number | null | undefined;
  readonly race?: string | null | undefined;
  readonly armyTypes?: readonly string[] | null | undefined;
  // a unit pressed into the garrison takes armyUnitName's name, which may be undefined (its pool never is empty)
  garrisonArmies?:
    (Pick<Army, 'type' | 'quality' | 'race'> & { readonly unitName: string | undefined })[] | null | undefined;
};
/** A hero who conquers: his realm and his conquest doctrine. */
type AnEvilConqueror = Pick<Character, 'name' | 'encounterPlan'> & { readonly player: number };

// ── RELATIONS AND CAPTURES (plan P1-08a: lifted out of resolveTurn) ────
// Who is at war or allied with whom (G.relations, keyed "minIdx-maxIdx": see "DIPLOMACY" in resolveTurn), and what
// happens when a province changes hands: its consecration breaks, its old owner is told, and an Evil conqueror loots
// or enslaves. Each takes the turn's context first (src/engine/turn/context.ts).
// ── PROVINCE CAPTURE ────
// Every path that hands a province to a new realm goes through here. When the ground was another
// player's, that player gets a line in their REALM EVENTS for the phase — who took it (hero and
// realm) and how many units the conqueror was leading. A capture from neutral/unowned ground
// notifies nobody. Filed with no hero (hero: null, as notifyProvinceOwner does) so the line is never the
// conqueror's and never lands in a character section.
export function breakConsecrationOnCapture(
  turnContext: TurnContext,
  prov: Pick<AProvinceTaken, 'id' | 'name'>,
  prev: number,
  newOwner: number | null | undefined,
  byChar: TheConqueror | null | undefined,
  _ph: number | null | undefined,
) {
  const { G } = turnContext;
  const pl = G.players[prev];
  if (!pl) return;
  if (!liftConsecratedGround(pl, prov.id)) return; // wiped at capture, by the marks' module (plan P1-19ay2)
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a consecration is broken as its province is captured',
      provinceName: prov.name,
      realmName: pl.name,
    },
    audience: { actor: null, realms: [prev] },
    province: prov.id,
    hero: null,
    phase: _ph ?? 'none',
    form: 'bare',
  });
  if (!byChar || newOwner == null) return;
  const units = (byChar.armies ?? []).filter(
    (a): a is AUnitOfTheColumn => !!a && !a._died && !a._disbanded && !a._phantom,
  );
  if (!units.length) return;
  const _pct = consecCaptureXpPct(G.players[newOwner]); // Undead 100 · Evil 50 · others 0
  const rose: AUnitThatRoseAsTheLineNamesIt[] = [];
  units.forEach((a) => {
    const qi = QUALITY_TIERS.indexOf(a.quality);
    if (a._isSkeletal) return; // skeletons never change quality by any means
    if (qi < 0 || qi >= QUALITY_TIERS.length - 1) return; // Elite (or unknown) cannot rise
    if (_pct > 0 && kcRng() * 100 < _pct) {
      a.quality = QUALITY_TIERS[qi + 1] ?? a.quality; // qi + 1 is a tier: Elite returned above
      rose.push({ unitName: String(a.unitName || armyUnitName(a.type)), quality: a.quality });
    }
  });
  emit(turnContext, {
    type: 'combat',
    fact: {
      kind: "a conquering column casts down a province's altars",
      heroName: byChar.name,
      provinceName: prov.name,
      unitsThatRose: rose,
      theTroopsMayRise: _pct > 0,
    },
    audience: { actor: newOwner, realms: [newOwner] },
    province: prov.id,
    hero: byChar.id,
    phase: _ph ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
}
/** B-09d item 9: a crusade's conquest is consecrated at once, free, chain or not. A province a Divine realm's hero
 *  takes from the realm it crusades against (doesTheRealmCrusadeAgainst: its record, and the two at war) joins the
 *  realm's holy ground as it changes hands, though it borders neither its capital nor its holy ground; the realm is
 *  told. A province that changes hands with no hero taking it is no conquest. */
function aCrusadeConsecratesItsConquest(
  turnContext: TurnContext,
  prov: AProvinceTaken,
  prev: number,
  newOwner: number,
  byChar: TheConqueror | null | undefined,
  ph: number | null | undefined,
) {
  const theRealm = turnContext.G.players[newOwner];
  if (!byChar || theRealm?.alignment !== THE_ALIGNMENT_ORDERS['proclaim-crusade'].alignment) return;
  if (!doesTheRealmCrusadeAgainst(turnContext, newOwner, prev)) return;
  const theHolyGround = consecratedIds(theRealm);
  if (theHolyGround.includes(prov.id)) return;
  layConsecratedGround(theHolyGround, prov.id);
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: "a crusade's conquest is consecrated as it is won",
      provinceName: prov.name,
      heroName: byChar.name,
    },
    audience: { actor: null, realms: [newOwner] },
    province: prov.id,
    hero: null,
    phase: ph ?? 'none',
    form: 'bare',
  });
}
export function setProvinceOwner(
  turnContext: TurnContext,
  prov: AProvinceTaken | null | undefined,
  newOwner: number | null,
  byChar: TheConqueror | null | undefined,
  ph?: number | null,
) {
  const { G } = turnContext;
  if (!prov) return;
  const prev = prov.owner;
  prov.owner = newOwner;
  if (prev !== newOwner) {
    try {
      recordForTheStatistics(turnContext, {
        kind: 'a province changing hands, for the statistics',
        record: {
          ph: ph ?? turnContext._logCtx.phase ?? turnContext._currentPhase,
          prov: prov.id,
          terrain: prov.terrain,
          tax: Number(prov.tax) || 0,
          from: prev,
          to: newOwner,
          charId: byChar ? byChar.id : null,
        },
      });
    } catch (_te) {}
  }
  // HOLY GROUND FALLS. A consecrated province that changes hands loses its consecration at once
  // (not at the end-of-turn sweep, which remains as the safety net), and every real unit of the
  // conquering column has a consecCaptureXpPct() chance (Undead 100 · Evil 50 · else 0) to gain an experience level.
  if (prev != null && prev !== newOwner)
    breakConsecrationOnCapture(
      turnContext,
      prov,
      prev,
      newOwner,
      byChar,
      ph ?? turnContext._logCtx.phase ?? turnContext._currentPhase,
    );
  if (prev == null || prev === newOwner || newOwner == null) return;
  const _ph = ph ?? turnContext._logCtx.phase ?? turnContext._currentPhase;
  aCrusadeConsecratesItsConquest(turnContext, prov, prev, newOwner, byChar, _ph);
  const n = byChar ? (byChar.armies ?? []).filter((a) => a && !a._died && !a._disbanded && !a._phantom).length : 0;
  // type 'system', NOT 'combat': the report re-files combat lines under the viewer's commander
  // who fought in that province that phase (battleCommanders), which would pull this out of Realm
  // Events.
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a realm is told a province has been captured from it',
      provinceName: prov.name,
      conquerorName: byChar ? byChar.name : null,
      realmName: G.players[newOwner] ? G.players[newOwner].name : null, // newOwner is set: returned above
      unitsLed: byChar ? n : null,
    },
    audience: { actor: null, realms: [prev] },
    province: prov.id,
    hero: null,
    phase: _ph ?? 'none',
    form: 'bare',
  });
}

// How two realms stand: a realm missing reads Neutral, a realm with itself 'self', and a pair the state its entry in
// the relations holds (the key and the entry's one reader, src/engine/rules-on-plain-values/how-two-realms-stand-…).
export function relationBetween(
  turnContext: Pick<TurnContext, 'G'>,
  a: number | null | undefined,
  b: number | null | undefined,
) {
  const { G } = turnContext;
  if (a == null || b == null) return THE_STATES_TWO_REALMS_STAND_IN.neutral;
  if (a === b) return 'self';
  return theStateThePairsEntryHolds(G.relations, a, b);
}
export function areEnemies(
  turnContext: Pick<TurnContext, 'G'>,
  a: number | null | undefined,
  b: number | null | undefined,
) {
  return relationBetween(turnContext, a, b) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
}
/** B-09d (Proclaim Crusade, R-286): whether realm `theRealm` crusades against realm `theFoe`: its record holds a crusade
 *  against it, and the two are at war now. */
export function doesTheRealmCrusadeAgainst(
  turnContext: Pick<TurnContext, 'G'>,
  theRealm: number | null | undefined,
  theFoe: number | null | undefined,
): boolean {
  if (theRealm == null || theFoe == null || theRealm === theFoe) return false;
  const theCrusades = turnContext.G.players[theRealm]?.crusades ?? [];
  return theCrusades.some((x) => x.against === theFoe) && areEnemies(turnContext, theRealm, theFoe);
}
export function areAllied(
  turnContext: Pick<TurnContext, 'G'>,
  a: number | null | undefined,
  b: number | null | undefined,
) {
  return relationBetween(turnContext, a, b) === THE_STATES_TWO_REALMS_STAND_IN.allied;
}
/** R-278: keeps the record of the turn each alliance began in step with how the pair `thePair` (its key) stands now,
 *  once its relation has changed: a pair allied now and with no record is given the next turn, its first allied turn
 *  (the relations change at a turn's end, or as it begins for the turn after); a pair not allied keeps no record. */
export function theTurnThePairsAllianceBeganKeptInStep(
  G: {
    readonly relations: Readonly<Record<string, string>>;
    readonly turn: number;
    theTurnEachAllianceBegan: Record<string, number>;
  },
  thePair: string,
): void {
  if (!asItsGuardReadsIt(G.theTurnEachAllianceBegan)) G.theTurnEachAllianceBegan = {};
  const theRecord = G.theTurnEachAllianceBegan;
  if (G.relations[thePair] !== THE_STATES_TWO_REALMS_STAND_IN.allied) Reflect.deleteProperty(theRecord, thePair);
  else theRecord[thePair] ??= G.turn + 1;
}
/** R-279: keeps the record of the realms that declared the war of the pair `thePair` (its key) in step with how it
 *  stands now, once a realm declared war on the other (`theDeclarers`, those that declared this turn): a pair at war
 *  whose war began this turn (`theWarBeganNow`) and has no record is given the declarers and the turn; one whose record
 *  is of this turn adds them (both declared in one turn: both count); a war of an earlier turn keeps its record, or
 *  none; a pair not at war keeps no record. */
export function theRealmsThatDeclaredThePairsWarKeptInStep(
  G: {
    readonly relations: Readonly<Record<string, string>>;
    readonly turn: number;
    theRealmsThatDeclaredEachWar: Record<string, { by: number[]; inTheTurn: number }>;
  },
  thePair: string,
  theDeclarers: readonly number[],
  theWarBeganNow: boolean,
): void {
  if (!asItsGuardReadsIt(G.theRealmsThatDeclaredEachWar)) G.theRealmsThatDeclaredEachWar = {};
  const theRecord = G.theRealmsThatDeclaredEachWar;
  if (G.relations[thePair] !== THE_STATES_TWO_REALMS_STAND_IN.atWar) {
    Reflect.deleteProperty(theRecord, thePair);
    return;
  }
  const theWar: { by: number[]; inTheTurn: number } | undefined = theRecord[thePair];
  const inOrder = (realms: readonly number[]) => [...new Set(realms)].sort((x, y) => x - y);
  if (theWar === undefined) {
    if (theWarBeganNow && theDeclarers.length > 0)
      theRecord[thePair] = { by: inOrder(theDeclarers), inTheTurn: G.turn };
  } else if (theWar.inTheTurn === G.turn) theWar.by = inOrder([...theWar.by, ...theDeclarers]);
}
/** R-279: whether realm `theFoe` declared a war it fights now on realm `theRealm` or on one of its allies: a pair of
 *  the two at war whose record names `theFoe` among its declarers. */
export function didTheFoeDeclareAWarOnTheRealmOrItsAlly(
  turnContext: TurnContext,
  theRealm: number | null | undefined,
  theFoe: number | null | undefined,
): boolean {
  if (theRealm == null || theFoe == null || theRealm === theFoe) return false;
  const { G } = turnContext;
  const theRecord: Readonly<Partial<Record<string, { readonly by: readonly number[] }>>> =
    asItsGuardReadsIt(G.theRealmsThatDeclaredEachWar) ?? {};
  return G.players.some(
    (_, v) =>
      v !== theFoe &&
      (v === theRealm || areAllied(turnContext, theRealm, v)) &&
      areEnemies(turnContext, theFoe, v) &&
      (theRecord[relKeyOf(theFoe, v)]?.by.includes(theFoe) ?? false),
  );
}
/** Whether a host of realm `host` on the Defend order rides out to a province of realm `owner` against a column of
 *  realm `invader` (R-264, R-277): its own realm's; or, for a realm whose alignment rides out to its ally's land, an
 *  ally's, against a realm at war with both. */
export function doesAHostOnDefendRideOutToTheLandOf(
  turnContext: Pick<TurnContext, 'G'>,
  host: number | null | undefined,
  owner: number | null | undefined,
  invader: number | null | undefined,
): boolean {
  if (host == null || owner == null) return false;
  if (owner === host) return true;
  return (
    areAllied(turnContext, host, owner) &&
    areEnemies(turnContext, host, invader) &&
    areEnemies(turnContext, owner, invader) &&
    doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand(turnContext.G.players[host]?.alignment)
  );
}
/** Whether a host of realm `host` standing in a province of realm `owner` that realm `attacker` attacks fights in its
 *  defence (R-277): the owner's own; or an ally's, where one of the two is of the alignment that defends its ally's
 *  land, against a realm at war with both. */
export function doesAHostJoinTheDefenceOfTheProvince(
  turnContext: Pick<TurnContext, 'G'>,
  host: number | null | undefined,
  owner: number | null | undefined,
  attacker: number | null | undefined,
): boolean {
  if (host == null || owner == null) return false;
  if (owner === host) return true;
  return (
    areAllied(turnContext, host, owner) &&
    areEnemies(turnContext, host, attacker) &&
    areEnemies(turnContext, owner, attacker) &&
    doesAHostJoinTheDefenceOfItsAllyBetweenTheseAlignments(
      turnContext.G.players[host]?.alignment,
      turnContext.G.players[owner]?.alignment,
    )
  );
}
/** A hero's companions as the turn stands (R-268): theCompanionsOfAHero on the turn's heroes and relations, the other
 *  living heroes of his realm and of its allies (areAllied's) in his province. Fellowship of the Table's readers that
 *  hold the turn ask this; a reader of plain values (skillBonusBreakdown, the report) asks theCompanionsOfAHero. */
export function theCompanionsOfAHeroAsTheTurnStands<THero extends AHeroAsACompanionIsSought>(
  turnContext: {
    readonly G: {
      readonly characters?: readonly (THero | null | undefined)[] | null | undefined;
      readonly relations?: Readonly<Partial<Record<string, string>>> | null | undefined;
    };
  },
  hero: AHeroAsACompanionIsSought | null | undefined,
): THero[] {
  const { G } = turnContext;
  return theCompanionsOfAHero(hero, G.characters, G.relations);
}
/** The realms other than `realm` whose companies stand in a province (R-250): each hero of a realm there who leads any
 *  company, living or a fallen one's leaderless host; in the order the heroes stand in the state, once each. A guard or
 *  a wanderer serves no realm and is none of them. */
export function theOtherRealmsWhoseCompaniesStandInAProvince(
  turnContext: Pick<TurnContext, 'G'>,
  realm: number | null | undefined,
  provId: number,
): number[] {
  const realms: number[] = [];
  turnContext.G.characters.forEach((h) => {
    if (!(h.alive || h._leaderlessHost) || h.location !== provId || h.player == null || h.player === realm) return;
    if (h.armies.length === 0 || realms.includes(h.player)) return;
    realms.push(h.player);
  });
  return realms;
}
/** The realm whose host stands in a hero's way in a province (R-250: aNeutralRealmsHostStandsInTheWay, on the turn's
 *  relations), the first such in the state's order, or null where none does: a realm his own is merely neutral with
 *  holds companies there, and the province is neither his realm's ground nor an ally's. */
export function theNeutralRealmWhoseHostStandsInTheWay(
  turnContext: Pick<TurnContext, 'G'>,
  realm: number | null | undefined,
  prov: Pick<Province, 'id' | 'owner'>,
): number | null {
  const others = theOtherRealmsWhoseCompaniesStandInAProvince(turnContext, realm, prov.id);
  const relations = others.map((o) => relationBetween(turnContext, realm, o));
  const inTheWay = aNeutralRealmsHostStandsInTheWay(
    realm,
    prov.owner,
    relationBetween(turnContext, realm, prov.owner),
    relations,
  );
  if (!inTheWay) return null;
  return others[relations.indexOf(THE_STATES_TWO_REALMS_STAND_IN.neutral)] ?? null;
}
// A realm may declare a Treat or war only on a realm it has met (its record of meetings): diplomacy's resolution reads
// no other declaration, and the bots' grudge is recorded only from a war it would read.
export function realmHasMet(
  turnContext: {
    readonly G: {
      readonly players?:
        | readonly ({ readonly _encountered?: readonly number[] | null | undefined } | null | undefined)[]
        | null
        | undefined;
    };
  },
  from: number,
  to: number,
) {
  return ((turnContext.G.players ?? [])[from]?._encountered ?? []).includes(to);
}
// a valid RETREAT destination is a FRIENDLY province — one the player owns, or one held by an
// ally. Never a neutral or enemy province (a beaten force cannot fall back onto ground it does
// not hold).
export function isFriendlyProvFor(
  turnContext: Pick<TurnContext, 'G'>,
  prov: Pick<AProvinceTaken, 'owner'> | null | undefined,
  pi: number | null | undefined,
) {
  return !!prov && pi != null && (prov.owner === pi || (prov.owner != null && areAllied(turnContext, pi, prov.owner)));
}

// ── EVIL conquest doctrine (loot OR enslave) ── applied whenever an Evil character CONQUERS a
// province by force. Now every conquest site calls this. Runs once per province per turn.
export function applyEvilConquest(
  turnContext: TurnContext,
  cc: AnEvilConqueror | null | undefined,
  prov: AProvinceConquered | null | undefined,
  pl: { gold: number } | null | undefined,
) {
  const { G } = turnContext;
  if (!cc || !prov || !pl) return;
  // the conquest doctrine (the alignment abilities' registry's since P1-19ax1: "fate: a realm's alignment conquers by a
  // doctrine"), its numbers from its row
  const theDoctrine = theConquestDoctrineOfARealmsAlignment(G.players[cc.player]?.alignment);
  if (theDoctrine === null) return;
  if (prov._evilConqTurn === G.turn) return;
  prov._evilConqTurn = G.turn;
  const mode = (cc.encounterPlan?.evilMode ?? '') || 'terror';
  const humanoid = prov.terrain !== 'sea' && !isTheRaceTheWildsOrOneOfItsSubRaces(prov.race);
  if (mode === 'enslave' && humanoid) {
    const enType = (prov.armyTypes?.[0] ?? '') || 'Shieldwall Levies';
    prov.garrisonArmies ??= [];
    prov.garrisonArmies.push({
      type: enType,
      quality: theDoctrine.theGradeOfTheEnslavedGarrison,
      race: (prov.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
      unitName: armyUnitName(enType),
    });
    enslaveAProvinceUntil(prov, G.turn + theDoctrine.theTurnsTheEnslavedProvincePaysLess); // the marks' module lays it
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'an Evil conqueror presses the beaten folk into the garrison in chains',
        heroName: cc.name,
        provinceName: prov.name,
        unitType: enType,
      },
      audience: { actor: cc.player, realms: [cc.player], seen: 'battle' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  } else {
    if (mode === 'enslave' && !humanoid)
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: 'an Evil conqueror finds no humanoid folk to enslave',
          heroName: cc.name,
          provinceName: prov.name,
        },
        audience: { actor: cc.player, realms: [cc.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    const loot = Math.floor(
      (Number(prov.tax) || 0) *
        (theDoctrine.theShareOfTheTaxPlundered +
          whatARealmsDiscoveriesAddToAConquestsPlunder(G.players[cc.player], { theGround: prov.terrain })),
    ); // + plunder discoveries (the discoveries' registry's since plan P1-19af: "fate: a realm's discoveries add to a
    // conquest's plunder")
    if (loot > 0) {
      pl.gold = (pl.gold || 0) + loot;
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: "an Evil conqueror's forces plunder a province",
          heroName: cc.name,
          provinceName: prov.name,
          loot,
        },
        audience: { actor: cc.player, realms: [cc.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    }
  }
}
