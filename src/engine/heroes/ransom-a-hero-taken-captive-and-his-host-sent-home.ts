// ── RANSOM: A HERO TAKEN CAPTIVE, AND HIS HOST SENT HOME (R-400 to R-406) ────
// A hero of a Neutral realm set to take captives (his plan's Take captives, on unless his realm turned it off: R-400)
// takes alive the hero of another realm he strikes down in a fight between two heroes (handleHeroDeath, after
// Battlefield Surgery and Fellowship of the Table: R-401, R-403), and the commander beaten in a battle his side wins
// under him, when that commander lost half or more of the companies he led into it (combatVsChar: R-402). Never a king,
// a neutral guard or a wanderer. Whether his realm's alignment takes captives is the registry's ("fate: a realm's
// alignment takes the foe its hero strikes down captive"); who may be taken, and the province nearest, are the rules on
// plain values' (rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts).
// The captive keeps 1 HP, loses one magic item to his captor at random (R-404: a Mithril relic never), keeps watch and
// chases no one, and gives no orders this turn or later; his host falls back, leaderless, to his realm's province
// nearest him over land (none in reach: it scatters as mercenary bands where he stood), and he stands with his captor.
// Taken in a battle's duel or after a battle, his host stays for the battle: the sweep at the phase's end
// (theCaptivesSettleAtThePhasesEnd) sends it home and walks him to his captor, as it does each phase he is held.
import { kcRng } from '../rng.ts';
import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { settleTheItemsAHeroGained } from '../items/equipment.ts';
import { _KC_LOOT_GAINED, applyItemMaxHp, transferableItems } from '../personal-combat/helpers.ts';
import { theNamesAsTheLineTellsThem } from '../personal-combat/the-facts-a-personal-combats-lines-record.ts';
import { theItemAHeroLosesToHisFoe } from '../rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
import {
  didABeatenCommanderLoseEnoughToBeTaken,
  doesAHerosPlanTakeCaptives,
  isAHeroHeldCaptive,
  mayAHeroTakeHisFoeCaptive,
  THE_HIT_POINTS_A_CAPTIVE_KEEPS,
  theProvinceOfARealmNearestOverLand,
} from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { doesARealmsAlignmentTakeTheFoeItsHeroStrikesDownCaptive } from '../rules/the-registry-of-alignment-abilities.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { newMercId } from '../turn/mercenary-ids-and-battle-records.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  seenThereInItsProvinceElseByTheWorld,
} from '../turn/events-and-their-audiences.ts';
import type { EventButItsWords } from '../turn/events-and-their-audiences.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { TheFactOfAHerosDeathsLine } from './the-facts-a-heros-death-lines-record.ts';
import type { Character, Item } from '../../schemas/saved-game-state.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { TurnContext } from '../turn/context.ts';
import { theWildHuntsBeastsOfAHeroReturnToTheWild } from './the-wild-hunts-beasts-of-a-hero-who-fell-or-was-taken-return-to-the-wild.ts';
import { normaliseEquipment } from '../rules-on-plain-values/the-items-a-hero-wears-each-slots-room-and-what-an-equip-items-order-puts-on.ts';

/** How a fallen hero's host is dispersed (disperseDeadCharArmies, heroes/hero-death-and-leaderless-hosts.ts, which
 *  imports this file: its callers hand it in), for a captive's host taken at sea. */
export type TheWayAFallenHerosHostIsDispersed = (turnContext: TurnContext, hero: Character) => void;

/** The line of a capture, as handleHeroDeath hands it back to a caller that tells it in its place. */
export type TheLineOfACapture = Extract<TheFactOfAHerosDeathsLine, { kind: 'a hero is taken captive' }>;

/** The real record of a hero by his id (a battle's copy read as the hero it copies), or the one handed. */
function theRealHero(turnContext: TurnContext, hero: Character): Character {
  return (asItsGuardReadsIt(turnContext.G.characters) ?? []).find((r) => r.id === hero.id) ?? hero;
}

/** Whether a hero takes his foe captive instead of slaying him: his realm's alignment takes captives (the registry), his
 *  plan does (R-400), and the rules on plain values allow it (a realm's hero, no king, no guard, none held already). */
export function doesAHeroTakeHisFoeCaptive(
  turnContext: TurnContext,
  captor: Character | null | undefined,
  foe: Character | null | undefined,
): boolean {
  if (!captor || !foe) return false;
  const captorsRealm = captor.player != null ? turnContext.G.players[captor.player] : undefined;
  return (
    captor._charmTempControl !== true &&
    doesARealmsAlignmentTakeTheFoeItsHeroStrikesDownCaptive(captorsRealm?.alignment) &&
    doesAHerosPlanTakeCaptives(captor.encounterPlan) &&
    mayAHeroTakeHisFoeCaptive(captor, foe)
  );
}

/** Takes a hero captive (the checks asked first: doesAHeroTakeHisFoeCaptive): 1 HP, alive, one magic item to his captor
 *  (R-404), no watch, no chase, no orders left this turn, and the mark of his captivity. Unless his host stays for a
 *  battle (`hisHostStays`), it falls back now and he stands with his captor. Returns the capture's line, for a caller
 *  that tells it in its place; told at once otherwise. */
export function takeAHeroCaptive(
  turnContext: TurnContext,
  foe: Character,
  captor: Character,
  how: {
    readonly hisHostStays?: boolean;
    readonly tellItInItsPlace?: boolean;
    /** How a fallen hero's host is dispersed, for his host taken at sea (needed unless his host stays). */
    readonly theWayAFallenHerosHostIsDispersed?: TheWayAFallenHerosHostIsDispersed;
  } = {},
): TheLineOfACapture {
  const { G } = turnContext;
  const realCaptor = theRealHero(turnContext, captor);
  const captorsRealm = realCaptor.player;
  // (sure: the checks found both serving a realm; for none, a TypeError)
  if (captorsRealm == null) throw new TypeError('a captor serves no realm');
  foe.hp = THE_HIT_POINTS_A_CAPTIVE_KEEPS;
  foe.alive = true;
  foe.killedThisTurn = false;
  foe.captive = { realm: captorsRealm, captor: realCaptor.id, turn: G.turn };
  delete foe._defend;
  delete foe._pursuit;
  const hisOrders = G.turnOrders[String(foe.id)];
  if (hisOrders) hisOrders.fill(null);
  // one magic item, drawn at random from those free to change hands (R-404), to the REAL captor
  const held = asItsGuardReadsIt(foe.items) ?? [];
  const lost: Item[] = [];
  if (transferableItems(held).length) {
    const it = theItemAHeroLosesToHisFoe(held, kcRng());
    if (it) {
      foe.items = held.filter((x) => x !== it);
      normaliseEquipment(foe); // his items changed: put in order
      applyItemMaxHp(foe, it, turnContext.G.players);
      delete it.equipped; // re-slotted on the new owner
      lost.push(it);
      realCaptor.items = Array.isArray(realCaptor.items) ? realCaptor.items : [];
      realCaptor.items.push(it);
      _KC_LOOT_GAINED.add(it);
      applyItemMaxHp(realCaptor, it, turnContext.G.players);
      if (captor !== realCaptor && Array.isArray(captor.items) && !captor.items.includes(it)) captor.items.push(it);
      settleTheItemsAHeroGained(realCaptor, lost);
    }
  }
  const fact: TheLineOfACapture = {
    kind: 'a hero is taken captive',
    heroName: foe.name,
    realm: foe.player ?? -1,
    captorName: realCaptor.name,
    captorRealm: captorsRealm,
    captorRealmName: G.players[captorsRealm]?.name ?? '',
    itemNames: theNamesAsTheLineTellsThem(lost),
  };
  if (!how.tellItInItsPlace) emit(turnContext, { type: 'combat', fact, ...whereACaptureIsTold(turnContext, foe) });
  if (!how.hisHostStays) {
    // (sure: every caller whose host doesn't stay hands it; for none, a TypeError)
    if (!how.theWayAFallenHerosHostIsDispersed) throw new TypeError("a captive's host with no way to disperse it");
    aCaptivesHostFallsBack(turnContext, foe, how.theWayAFallenHerosHostIsDispersed);
    foe.location = realCaptor.location;
  }
  return fact;
}

/** Where a capture's line is told: to both realms, and seen in the province (the world's, out of it). */
export function whereACaptureIsTold(turnContext: TurnContext, foe: Character): EventButItsWords {
  const captorsRealm = foe.captive?.realm ?? null;
  return {
    ...seenThereInItsProvinceElseByTheWorld(
      { actor: captorsRealm, realms: [captorsRealm, foe.player].filter((x) => x != null) },
      'battle',
      asItsGuardReadsIt(foe.location) ?? undefined,
    ),
    hero: foe.id,
    phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  };
}

/** A captive's host falls back, leaderless, to his realm's province nearest him over land, into its garrison; with none
 *  in reach, it scatters as mercenary bands where he stands; taken at sea, it is dispersed as a fallen hero's is. A summoned company's binding fails and a skeletal company
 *  crumbles (R-326), as when a commander falls; the beasts his Wild Hunt bound return to the wild (R-545). */
export function aCaptivesHostFallsBack(
  turnContext: TurnContext,
  captive: Character,
  disperseDeadCharArmies: TheWayAFallenHerosHostIsDispersed,
): void {
  const { G } = turnContext;
  theWildHuntsBeastsOfAHeroReturnToTheWild(turnContext, captive, 'taken captive');
  const here = G.world.provinces[captive.location];
  // taken at sea, his host is dispersed as a fallen hero's host at sea is (its own waters, the open sea, else a
  // neighbour of his realm's or bands): it never falls back over land from the sea
  if (here?.terrain === 'sea') {
    disperseDeadCharArmies(turnContext, captive);
    return;
  }
  const hisHost: readonly ArmyInABattle[] = asItsGuardReadsIt(captive.armies) ?? [];
  const companies = hisHost.filter((a) => !a._isSkeletal && !a._temporary);
  captive.armies = [];
  if (companies.length === 0 || !here || captive.player == null) return;
  const realm = captive.player;
  const theNearest = theProvinceOfARealmNearestOverLand(
    here.id,
    (id) => G.world.provinces[id]?.owner === realm && G.world.provinces[id].terrain !== 'sea',
    (id) => {
      const p = G.world.provinces[id];
      return p
        ? getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces)
            .filter((n) => n.terrain !== 'sea')
            .map((n) => n.id)
        : [];
    },
  );
  const there = theNearest == null ? undefined : G.world.provinces[theNearest];
  if (there) {
    there.garrisonArmies = (asItsGuardReadsIt(there.garrisonArmies) ?? []).concat(companies);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a captive's leaderless host falls back to his realm's province",
        heroName: captive.name,
        unitCount: companies.length,
        provinceName: there.name,
      },
      audience: { actor: realm, realms: [realm] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: there.id,
    });
    return;
  }
  const SEA_SET = new Set(KC_UNIT_CLASS.sea);
  if (!asItsGuardReadsIt(G.mercenaries)) G.mercenaries = [];
  companies.forEach((army) => {
    G.mercenaries.push({
      type: army.type,
      quality: army.quality,
      race: army.race || 'Unknown',
      unitName: army.unitName,
      location: here.id,
      isSea: SEA_SET.has(army.type),
      id: newMercId(turnContext),
    });
  });
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: "a captive's leaderless host scatters as mercenaries",
      heroName: captive.name,
      unitCount: companies.length,
      provinceName: here.name,
    },
    audience: { actor: realm, realms: [realm] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: here.id,
  });
}

/** After a battle between two heroes' hosts (R-402): when the winning commander's realm takes captives and he is set to,
 *  the beaten commander (no king) who lost half or more of the companies he led into it is taken. His host stays with
 *  him for the battle's end; the sweep at the phase's end sends it home. */
export function theBeatenCommanderIsTakenAfterABattle(
  turnContext: TurnContext,
  theWinner: Character,
  theBeaten: Character,
  theCompaniesHeLedIn: number,
  theCompaniesHeLost: number,
): void {
  const winner = theRealHero(turnContext, theWinner);
  const beaten = theRealHero(turnContext, theBeaten);
  if (!beaten.alive || beaten.killedThisTurn) return;
  if (!didABeatenCommanderLoseEnoughToBeTaken(theCompaniesHeLedIn, theCompaniesHeLost)) return;
  if (!doesAHeroTakeHisFoeCaptive(turnContext, winner, beaten)) return;
  takeAHeroCaptive(turnContext, beaten, winner, { hisHostStays: true });
  if (theBeaten !== beaten) {
    theBeaten.hp = beaten.hp;
    theBeaten.captive = beaten.captive;
    theBeaten.items = beaten.items;
  }
}

/** At each phase's end, once the fighting is over: each captive's host left with him (taken in a battle's duel or
 *  after a battle) falls back, and he stands where his captor stands (he travels with him). */
export function theCaptivesSettleAtThePhasesEnd(
  turnContext: TurnContext,
  disperseDeadCharArmies: TheWayAFallenHerosHostIsDispersed,
): void {
  const { G } = turnContext;
  for (const c of asItsGuardReadsIt(G.characters) ?? []) {
    if (!c.alive || !isAHeroHeldCaptive(c)) continue;
    // he keeps no watch and chases no one while held, whatever he was set to before
    delete c._defend;
    delete c._pursuit;
    if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) aCaptivesHostFallsBack(turnContext, c, disperseDeadCharArmies);
    const captor = G.characters.find((x) => x.id === c.captive?.captor);
    if (captor?.alive) c.location = captor.location;
  }
}
