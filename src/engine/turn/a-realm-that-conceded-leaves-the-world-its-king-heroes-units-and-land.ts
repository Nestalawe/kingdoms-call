// ── A REALM THAT CONCEDED LEAVES THE WORLD (R-576 to R-580) ────
// At a turn's start, once every realm's orders are in and before any hero moves, each realm that has conceded leaves the
// world, once: a player's concession sent with this turn's orders, a realm the GM removed, a computer realm that concedes
// in its plan, and a realm that conceded in an earlier turn of a game begun before this rule. In this order:
//   1. its king is gone, wherever he is and whatever he awaited, with his magic items; an Undead realm's bound souls are
//      freed (R-346), and none of its fallen returns by Divine Grace;
//   2. its heroes held captive go free, wandering heroes; one an enemy's Charm holds wanders when the charm ends. The
//      captives it holds go home to their own realms, unransomed, or wander where a realm holds no land to go to; the
//      heroes it charmed serve their own lords again (R-580);
//   3. whoever is at sea comes ashore on the nearest land, but the units, and those who lead them, in a sea it holds;
//   4. in each province it holds, its units join as the province's neutral defenders, under its hero there who leads the
//      largest army, now the local chieftain; with no such hero they hold it unled, and a province with none stands
//      empty. The province is neutral: its Terror, its holy ground and its realm's Wonder's gift end with its owner;
//   5. every other hero wanders where he stands; the units he led outside its land, and any unit there with no hero, are
//      mercenary bands, but the risen dead, who crumble (R-215). A Wild Hunt's beasts return to the wild (R-440, R-545);
//   6. its gold, its alliances, its wars and its crusades end, and those against it.
// A rival's host already in one of its provinces stays there: one at war with the realm goes on fighting for it, now
// against the defenders (or takes it, if there are none); any other stands there in peace.
// Every realm that leaves in one turn leaves together, so the order they are read in changes nothing: who holds what,
// who is at war and who is captive is read before anything is written. Each line is a fact (the-facts-a-conceded-
// realms-leaving-lines-record.ts), its words written in the views. It draws no dice.
import { KC_UNIT_CLASS, THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS } from '../../content/kingdoms-call-data.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { armyTotalStr } from '../battle/best-commander.ts';
import { aCharmEndsAndTheHeroServesHisOwnLordAgain } from '../heroes/a-charm-ends-and-the-hero-serves-his-own-lord-again.ts';
import { aHeroLeavesHisRealmsServiceAndWanders } from '../heroes/a-hero-leaves-his-realms-service-and-wanders.ts';
import {
  aCaptiveGoesHome,
  aCaptiveIsReleasedWhereHeStands,
  theNearestLandTo,
  whereAFreedCaptiveGoes,
} from '../heroes/ransom-a-captive-paid-for-freed-or-released.ts';
import { isABeastOfTheWildHunt } from '../heroes/the-wild-hunts-beasts-of-a-hero-who-fell-or-was-taken-return-to-the-wild.ts';
import {
  areEnemies,
  setProvinceOwner,
  theRealmsThatDeclaredThePairsWarKeptInStep,
  theTurnThePairsAllianceBeganKeptInStep,
} from '../realms/relations-and-captures.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { relKeyOf } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import { keepOnlyTheConsecratedGroundARealmHolds } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { reconcileProvinceCharacters } from '../world/province-bookkeeping-and-rallied-garrisons.ts';
import { emit } from './events-and-their-audiences.ts';
import { newMercId } from './mercenary-ids-and-battle-records.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { Army, Character, Province, Realm } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from './context.ts';
import type { AHeroLeftBehindAsTheLineNamesHim } from './the-facts-a-conceded-realms-leaving-lines-record.ts';

/** The lines are the turn's start's: before its first phase, under no hero. */
const AT_THE_TURNS_START = { hero: null, phase: 0, system: true } as const;

/** What a realm that leaves leaves behind, gathered as it is settled, for the lines and for the bands. */
interface WhatItLeavesBehind {
  readonly theChieftains: AHeroLeftBehindAsTheLineNamesHim[];
  readonly theWanderers: AHeroLeftBehindAsTheLineNamesHim[];
  readonly provinceNames: string[];
  theBands: number;
  theDeadThatCrumbled: number;
  theBeasts: number;
}

/** Whether a realm that conceded has yet to leave the world. */
export function isARealmThatConcededYetToLeave(
  realm: Pick<Realm, 'conceded' | 'leftTheWorldOnTurn'> | null | undefined,
): boolean {
  return whetherTheRealmHasConceded(realm) && realm?.leftTheWorldOnTurn === undefined;
}

/** Every realm that has conceded and is still in the world leaves it (the file's header). */
export function everyRealmThatConcededLeavesTheWorld(turnContext: TurnContext): void {
  const { G } = turnContext;
  const leaving = G.players.flatMap((p, realm) => (isARealmThatConcededYetToLeave(p) ? [realm] : []));
  if (leaving.length === 0) return;
  // who holds what and which rivals' hosts are at war with it there, before any realm is settled
  const itsLand = new Map(leaving.map((realm) => [realm, G.world.provinces.filter((p) => p.owner === realm)]));
  const whoPressesItThere = new Map(
    [...itsLand].flatMap(([realm, land]) =>
      land.map((p) => [p.id, theStrongestRivalAtWarThere(turnContext, realm, p, leaving)] as const),
    ),
  );
  for (const realm of leaving) theHeroesOfItsHeldCaptiveWander(turnContext, realm);
  for (const realm of leaving) {
    theCaptivesItHoldsGoHomeFree(turnContext, realm);
    theHeroesItCharmedGoBack(turnContext, realm);
  }
  for (const realm of leaving) {
    const left: WhatItLeavesBehind = {
      theChieftains: [],
      theWanderers: [],
      provinceNames: [],
      theBands: 0,
      theDeadThatCrumbled: 0,
      theBeasts: 0,
    };
    const theUnled = itsKingIsGone(turnContext, realm, left);
    const land = itsLand.get(realm) ?? [];
    itsHeroesAndUnitsAreSettled(turnContext, realm, land, theUnled, left);
    for (const p of land) itsProvinceIsNeutralAgain(turnContext, realm, p, whoPressesItThere.get(p.id) ?? null);
    theBattlesItBeganElsewhereEnd(turnContext, realm);
    itsDealingsEnd(turnContext, realm);
    itsLeavingIsTold(turnContext, realm, left);
  }
  reconcileProvinceCharacters(turnContext);
}

/** The realm whose host stands in a province at war with its holder, the strongest first (ties to the lowest realm): it
 *  goes on fighting for the province. None, or only realms that leave with the holder: null. */
function theStrongestRivalAtWarThere(
  turnContext: TurnContext,
  holder: number,
  prov: Province,
  leaving: readonly number[],
): number | null {
  const hosts = turnContext.G.characters
    .filter(
      (c) =>
        (c.alive || c._leaderlessHost === true) &&
        c.location === prov.id &&
        c.player != null &&
        !leaving.includes(c.player) &&
        c.armies.length > 0 &&
        areEnemies(turnContext, c.player, holder),
    )
    .map((c) => ({ realm: c.player, strength: armyTotalStr(turnContext, c, prov) }))
    .sort((a, b) => b.strength - a.strength || (a.realm ?? 0) - (b.realm ?? 0));
  return hosts[0]?.realm ?? null;
}

/** Its heroes another realm holds captive go free where they stand (ashore, at sea), wandering heroes: there is no realm
 *  left to pay for them. Their captor is told. */
function theHeroesOfItsHeldCaptiveWander(turnContext: TurnContext, realm: number): void {
  const { G } = turnContext;
  for (const hero of G.characters) {
    if (!hero.alive || hero.isKing || hero.player !== realm || !hero.captive) continue;
    const captor = hero.captive.realm;
    aCaptiveIsReleasedWhereHeStands(turnContext, hero);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a captive wanders free as his realm concedes',
        heroName: hero.name,
        realmName: G.players[realm]?.name ?? '',
        provinceName: hero.locationName,
      },
      audience: { actor: null, realms: [captor] },
      province: hero.location,
      ...AT_THE_TURNS_START,
    });
  }
}

/** The captives it holds go home to their own realms, unransomed, whatever its alignment (R-580): to where a ransomed hero
 *  goes (R-408), or, when his realm holds no land, a wandering hero where he stands. Both realms are told. */
function theCaptivesItHoldsGoHomeFree(turnContext: TurnContext, realm: number): void {
  const { G } = turnContext;
  for (const hero of G.characters) {
    const hisRealm = hero.player;
    if (!hero.alive || hisRealm === null || hero.captive?.realm !== realm) continue;
    const home = whereAFreedCaptiveGoes(turnContext, hisRealm);
    if (home === null) aCaptiveIsReleasedWhereHeStands(turnContext, hero);
    else aCaptiveGoesHome(turnContext, hero, home);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a captive is freed as his captor's realm concedes",
        heroName: hero.name,
        realmName: G.players[realm]?.name ?? '',
        provinceName: hero.locationName,
        hisRealmHoldsLand: home !== null,
      },
      audience: { actor: null, realms: [hisRealm, realm] },
      province: hero.location,
      ...AT_THE_TURNS_START,
    });
  }
}

/** The heroes it holds by a Charm serve their own lords again at once, where they stand, and follow none of the orders it
 *  gave them; one whose own realm leaves the world too wanders. */
function theHeroesItCharmedGoBack(turnContext: TurnContext, realm: number): void {
  const { G } = turnContext;
  for (const hero of G.characters) {
    if (!hero.alive || hero.player !== realm || hero._charmTempControl !== true) continue;
    const hisOwn = aCharmEndsAndTheHeroServesHisOwnLordAgain(turnContext, hero);
    if (hisOwn === null) continue;
    G.turnOrders[String(hero.id)] = [null, null, null, null, null];
    const itsRecord = G.players[hisOwn];
    if (whetherTheRealmHasConceded(itsRecord)) {
      if (itsRecord?.leftTheWorldOnTurn !== undefined) aCharmedHeroWhoseRealmLeftTheWorldWanders(turnContext, hero);
      continue; // (his realm leaves this turn: he is settled with its own heroes)
    }
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a charmed hero serves his own lord again as his charmer concedes',
        heroName: hero.name,
        realmName: G.players[realm]?.name ?? '',
      },
      audience: { actor: null, realms: [hisOwn] },
      province: hero.location,
      ...AT_THE_TURNS_START,
    });
  }
}

/** A company with no hero to lead it, and the province it stands in. */
interface AUnledUnit {
  readonly unit: Army;
  readonly location: number;
}

/** Its king is gone (and each king of its line who fell before him): no grave, no return, no items. What he led is
 *  handed back, unled, where he stood; so is the host a fallen commander of its left on the field. Its fallen heroes
 *  stay dead: Divine Grace returns none of them. An Undead realm's bound souls go free (R-346). */
function itsKingIsGone(turnContext: TurnContext, realm: number, left: WhatItLeavesBehind): AUnledUnit[] {
  const { G } = turnContext;
  const theUnled: AUnledUnit[] = [];
  const itsRecord = G.players[realm];
  for (const c of G.characters) {
    if (c.player !== realm || (c.alive && !c.isKing)) continue;
    theUnled.push(...theUnitsThatStay(c.armies, left).map((unit) => ({ unit, location: c.location })));
    c.armies = [];
    delete c._leaderlessHost;
    if (!c.isKing) continue;
    c.alive = false;
    c.items = [];
    delete c.captive;
    delete c.vow;
    delete c._divineReturn;
    delete c._lichReturn;
    delete c._isHeir;
    delete c._pendingSkillAllocation;
    G.turnOrders[String(c.id)] = [null, null, null, null, null];
  }
  if (itsRecord) delete itsRecord._resurrectableMonarchId;
  const graves = asItsGuardReadsIt(G.heroGraveyard) ?? [];
  G.heroGraveyard = graves.filter((g) => !(g.player === realm && g._monarch === true));
  for (const g of G.heroGraveyard) if (g.player === realm) g._divineLost = true;
  const theFreed = G.heroGraveyard.filter((g) => g._soulBoundBy === realm);
  for (const g of theFreed) {
    delete g._soulBoundBy;
    g._soulFreedOnTurn = G.turn;
  }
  if (theFreed.length > 0)
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'the souls an Undead realm held bound are freed as it concedes',
        realmName: itsRecord?.name ?? '',
        heroNames: theFreed.map((g) => g.name),
      },
      audience: { actor: null, realms: [realm, ...theFreed.map((g) => g.player)] },
      ...AT_THE_TURNS_START,
    });
  return theUnled;
}

/** The units of a host or a garrison that stay in the world as the realm leaves it: all but what was summoned for a turn
 *  and the beasts of a Wild Hunt, which go back to the wild. Each is whole: the marks of a defence it was folded into go. */
function theUnitsThatStay(units: readonly ArmyInABattle[] | null | undefined, left: WhatItLeavesBehind): Army[] {
  const beasts = (units ?? []).filter(isABeastOfTheWildHunt);
  left.theBeasts += beasts.length;
  const stay = (units ?? []).filter((a) => !beasts.includes(a) && a._temporary !== true && a._phantom !== true);
  for (const a of stay) delete a._garrisonOf;
  return stay;
}

/** Its heroes and its units, each where the file's header says. */
function itsHeroesAndUnitsAreSettled(
  turnContext: TurnContext,
  realm: number,
  land: readonly Province[],
  theUnled: readonly AUnledUnit[],
  left: WhatItLeavesBehind,
): void {
  const { G } = turnContext;
  const isItsLand = (province: number) => land.some((p) => p.id === province);
  const whereTheyStand = (province: number) =>
    isItsLand(province) ? province : theNearestLandTo(turnContext, province);
  // (a hero an enemy's Charm holds serves the charmer until it ends; those it charmed have gone back)
  const heroes = G.characters.filter((c) => c.alive && c.player === realm);
  for (const hero of heroes) hero.armies = theUnitsThatStay(hero.armies, left);
  const leaders = heroes.filter((h) => h.armies.length > 0);
  for (const leader of leaders) aHeroStandsIn(turnContext, leader, whereTheyStand(leader.location));
  const unled = theUnled.map(({ unit, location }) => ({ unit, location: whereTheyStand(location) }));
  const chieftains = new Set<Character>();
  for (const p of land) {
    const here = leaders.filter((h) => h.location === p.id);
    const chieftain = theOneWithTheLargestArmy(turnContext, here, p);
    const theOthersUnits = here.filter((h) => h !== chieftain).flatMap((h) => h.armies);
    const theDefenders = [
      ...(chieftain?.armies ?? []),
      ...theUnitsThatStay(p.garrisonArmies, left),
      ...theOthersUnits,
      ...unled.filter((u) => u.location === p.id).map((u) => u.unit),
    ];
    for (const h of here) h.armies = [];
    p.garrisonArmies = [];
    p.neutralDefenders = [...theDefenders];
    p.npcArmies = theDefenders.length;
    delete p._leaderlessDefenders;
    left.provinceNames.push(p.name);
    if (chieftain) {
      chieftains.add(chieftain);
      chieftain.armies = theDefenders;
      left.theChieftains.push({ heroName: chieftain.name, provinceName: p.name });
    } else if (theDefenders.length > 0) p._leaderlessDefenders = true;
  }
  for (const hero of heroes) {
    unitsBecomeBandsWhereTheyStand(turnContext, chieftains.has(hero) ? [] : hero.armies, hero.location, left);
    if (chieftains.has(hero)) {
      aHeroLeavesHisRealmsServiceAndWanders(turnContext, hero);
      hero._isNeutralGuard = true;
    } else {
      hero.armies = [];
      aHeroOfItsWanders(turnContext, hero, left);
    }
    Reflect.deleteProperty(G.turnOrders, String(hero.id));
  }
  for (const u of unled)
    if (!isItsLand(u.location)) unitsBecomeBandsWhereTheyStand(turnContext, [u.unit], u.location, left);
}

/** A hero of it leaves its service where he stands (ashore, at sea), a wandering hero. */
function aHeroOfItsWanders(turnContext: TurnContext, hero: Character, left: WhatItLeavesBehind): void {
  aHeroStandsIn(turnContext, hero, theNearestLandTo(turnContext, hero.location));
  aHeroLeavesHisRealmsServiceAndWanders(turnContext, hero);
  left.theWanderers.push({ heroName: hero.name, provinceName: hero.locationName });
}

/** Puts a hero in a province (the provinces' own lists are made again at the end). */
function aHeroStandsIn(turnContext: TurnContext, hero: Character, province: number): void {
  const there = turnContext.G.world.provinces[province];
  if (!there) return;
  hero.location = there.id;
  hero.locationName = there.name;
}

/** The hero who leads the largest army of those in a province: the most units, then the strongest, then the first in the
 *  world's list. None: undefined. */
function theOneWithTheLargestArmy(
  turnContext: TurnContext,
  leaders: readonly Character[],
  prov: Province,
): Character | undefined {
  const strength = new Map(leaders.map((h) => [h, armyTotalStr(turnContext, h, prov)]));
  return [...leaders].sort(
    (a, b) => b.armies.length - a.armies.length || (strength.get(b) ?? 0) - (strength.get(a) ?? 0) || a.id - b.id,
  )[0];
}

/** Units with no land of their realm's to hold become mercenary bands where they stand, as disbanded companies do; the
 *  risen dead can't, and crumble (R-215). */
function unitsBecomeBandsWhereTheyStand(
  turnContext: TurnContext,
  units: readonly Army[],
  location: number,
  left: WhatItLeavesBehind,
): void {
  const { G } = turnContext;
  const there = G.world.provinces[location];
  if (!there) return;
  if (!asItsGuardReadsIt(G.mercenaries)) G.mercenaries = [];
  const theShips: ReadonlySet<string> = new Set(KC_UNIT_CLASS.sea);
  for (const unit of units) {
    if (unit._isSkeletal) {
      left.theDeadThatCrumbled++;
      continue;
    }
    left.theBands++;
    G.mercenaries.push({
      id: newMercId(turnContext),
      type: unit.type,
      quality: unit.quality,
      race: unit.race || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
      unitName: unit.unitName || unit.type,
      location: there.id,
      isSea: theShips.has(unit.type),
    });
  }
}

/** A province it held is neutral again, its defenders already set: its marks go with its owner, and a rival's host at war
 *  there goes on fighting for it. */
function itsProvinceIsNeutralAgain(
  turnContext: TurnContext,
  realm: number,
  prov: Province,
  theRival: number | null,
): void {
  const itsRecord = turnContext.G.players[realm];
  // its holy ground is lifted first: no capture broke it, so no line says one did
  if (itsRecord) keepOnlyTheConsecratedGroundARealmHolds(itsRecord, []);
  setProvinceOwner(turnContext, prov, null, null);
  // the ward its Wonder laid over it this turn goes with the Wonder's gift
  if (prov._blessWardBy === realm) {
    delete prov._blessWardTurn;
    delete prov._blessWardBy;
    delete prov._blessWardPct;
  }
  if (theRival === null) {
    delete prov._battleUnresolved;
    delete prov._battleBegunBy;
  } else {
    prov._battleUnresolved = true;
    prov._battleBegunBy = theRival;
  }
}

/** A battle it began in a province it didn't hold is over: nobody of it is left to fight on. */
function theBattlesItBeganElsewhereEnd(turnContext: TurnContext, realm: number): void {
  for (const p of turnContext.G.world.provinces) {
    if (p._battleBegunBy !== realm) continue;
    delete p._battleUnresolved;
    delete p._battleBegunBy;
  }
}

/** Its dealings end: its gold, its treaties, its wars and the crusades on either side; and it is out of the game. */
function itsDealingsEnd(turnContext: TurnContext, realm: number): void {
  const { G, ransomsToPay, reckoningCalls } = turnContext;
  G.players.forEach((other, i) => {
    if (i === realm) return;
    if (other.crusades) other.crusades = other.crusades.filter((x) => x.against !== realm);
    const thePair = relKeyOf(realm, i);
    if (G.relations[thePair] === undefined) return;
    G.relations[thePair] = THE_STATES_TWO_REALMS_STAND_IN.neutral;
    theTurnThePairsAllianceBeganKeptInStep(G, thePair);
    theRealmsThatDeclaredThePairsWarKeptInStep(G, thePair, [], false);
  });
  ransomsToPay.delete(realm);
  reckoningCalls.delete(realm);
  const itsRecord = G.players[realm];
  if (!itsRecord) return;
  itsRecord.provinces = [];
  itsRecord.gold = 0;
  delete itsRecord.crusades;
  itsRecord.leftTheWorldOnTurn = G.turn;
  if (itsRecord._eliminated !== true) {
    itsRecord._eliminated = true;
    itsRecord._eliminatedTurn = G.turn;
  }
}

/** The world is told it is gone, and the realm itself what became of its own. */
function itsLeavingIsTold(turnContext: TurnContext, realm: number, left: WhatItLeavesBehind): void {
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a realm that conceded leaves the world',
      realmName: turnContext.G.players[realm]?.name ?? '',
      itHeldLand: left.provinceNames.length > 0,
    },
    audience: { actor: null, realms: [], seen: 'world' },
    ...AT_THE_TURNS_START,
  });
  emit(turnContext, {
    type: 'system',
    fact: { kind: 'a realm that conceded is told what became of its own', ...left },
    audience: { actor: null, realms: [realm] },
    ...AT_THE_TURNS_START,
  });
}

/** A hero an enemy's Charm held as his own realm left the world: the charm over, he has no realm to go back to, so he
 *  wanders where he stands, and what he leads are bands there. */
export function aCharmedHeroWhoseRealmLeftTheWorldWanders(turnContext: TurnContext, hero: Character): void {
  const left: WhatItLeavesBehind = {
    theChieftains: [],
    theWanderers: [],
    provinceNames: [],
    theBands: 0,
    theDeadThatCrumbled: 0,
    theBeasts: 0,
  };
  const units = theUnitsThatStay(hero.armies, left);
  hero.armies = [];
  aHeroOfItsWanders(turnContext, hero, left);
  unitsBecomeBandsWhereTheyStand(turnContext, units, hero.location, left);
}
